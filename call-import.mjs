import {randomUUID,createHash} from 'node:crypto';
const digest=value=>createHash('sha256').update(value).digest('hex');
export function readCSV(raw,fail=message=>{throw Error(message);}){
  if(typeof raw!=='string'||Buffer.byteLength(raw)>2000000)fail('CSV must be at most 2 MB.');
  raw=raw.replace(/^\uFEFF/,'');
  const rows=[];let row=[],value='',quoted=false;
  for(let i=0;i<raw.length;i++){
    const char=raw[i];
    if(char==='"'){if(quoted&&raw[i+1]==='"'){value+='"';i++;}else quoted=!quoted;}
    else if(!quoted&&(char===','||char==='\r'||char==='\n')){
      row.push(value);value='';
      if(char!==','){if(row.some(v=>v.trim()))rows.push(row);row=[];if(char==='\r'&&raw[i+1]==='\n')i++;}
    }else value+=char;
    if(rows.length>5001||row.length>100||value.length>20000)fail('Use at most 5,000 calls, 100 columns and 20,000 characters per field.');
  }
  if(quoted)fail('CSV has an unfinished quoted field.');
  row.push(value);if(row.some(v=>v.trim()))rows.push(row);
  const headers=rows.shift()?.map(v=>v.trim());
  if(!headers?.length||headers.length>100||headers.some(v=>!v||v.length>200)||new Set(headers).size!==headers.length)fail('CSV requires distinct named columns.');
  if(rows.length>5000||rows.some(r=>r.length!==headers.length))fail('Each row must match the header column count; at most 5,000 calls per import.');
  return {headers,rows};
}
export function callImport(db,{query,run,transaction,required,fail,now}){
  db.exec(`CREATE TABLE IF NOT EXISTS call_import_stages(id TEXT PRIMARY KEY,account TEXT NOT NULL REFERENCES accounts(id),provider TEXT NOT NULL,site TEXT NOT NULL REFERENCES sites(id),rows TEXT NOT NULL,state TEXT NOT NULL,created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS call_import_entries(call TEXT PRIMARY KEY REFERENCES calls(id),account TEXT NOT NULL REFERENCES accounts(id),stage TEXT NOT NULL REFERENCES call_import_stages(id),source TEXT NOT NULL,external_id TEXT NOT NULL,fingerprint TEXT NOT NULL,revenue INTEGER NOT NULL,recording_url TEXT NOT NULL,UNIQUE(account,source,external_id));`);
  function owner(user){if(user.role!=='owner')fail('Workspace owner access required.',403);}
  function normalize(data){
    const {headers,rows}=readCSV(data.csv,fail),mapping=data.mapping;
    if(!mapping||typeof mapping!=='object'||Array.isArray(mapping))fail('Map the date and outcome columns.');
    for(const field of ['date','outcome'])if(!headers.includes(mapping[field]))fail('Map '+field+' to a CSV column.');
    for(const field of ['caller','duration','externalId','revenue','recording','source'])if(mapping[field]&&!headers.includes(mapping[field]))fail('Unknown '+field+' column.');
    const output=rows.map((row,index)=>{
      const get=field=>mapping[field]?row[headers.indexOf(mapping[field])].trim():'';
      const rawDate=get('date');
      if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(rawDate)||!Number.isFinite(Date.parse(rawDate)))fail('Row '+(index+2)+': use an ISO date with an explicit time zone.');
      const day=rawDate.slice(0,10);if(new Date(day+'T00:00:00Z').toISOString().slice(0,10)!==day)fail('Invalid calendar date on row '+(index+2)+'.');
      const created=new Date(rawDate).toISOString();if(created>now())fail('Historical calls cannot have future dates.');
      const outcome=({answered:'answered',completed:'answered',connected:'answered',missed:'missed','no-answer':'missed',busy:'missed',failed:'missed',canceled:'missed'})[get('outcome').toLowerCase()];
      if(!outcome)fail('Unknown call outcome on row '+(index+2)+'.');
      const caller=get('caller');if(caller&&!/^\+[1-9]\d{7,14}$/.test(caller))fail('Row '+(index+2)+': caller must be an international phone number.');
      const duration=Number(get('duration')||0);if(!Number.isSafeInteger(duration)||duration<0||duration>86400)fail('Invalid talk duration on row '+(index+2)+'.');
      const money=get('revenue')||'0';if(!/^\d{1,6}(?:\.\d{1,2})?$/.test(money))fail('Revenue must be non-negative dollars with at most two decimals.');
      const [dollars,cents='']=money.split('.'),revenue=Number(dollars)*100+Number(cents.padEnd(2,'0'));
      const recording=get('recording');if(recording){let url;try{url=new URL(recording);}catch{fail('Invalid recording link.');}if(url.protocol!=='https:'||url.username||url.password||recording.length>2000)fail('Recording links must use HTTPS without embedded credentials.');}
      const source=get('source')||data.provider;if(source.length>200)fail('Source label is too long.');
      const normalized={created,outcome,caller,duration,revenue,recording,source};
      const fingerprint=digest(JSON.stringify(normalized)),externalId=get('externalId')||fingerprint;
      if(externalId.length>200)fail('External call ID is too long.');
      return {...normalized,externalId,fingerprint};
    });
    if(!output.length)fail('CSV contains no calls.');
    return output;
  }
  return {
    expire(account){const cutoff=new Date(Date.parse(now())-86400000).toISOString();return account?run("UPDATE call_import_stages SET rows='[]',state='expired' WHERE account=? AND state='preview' AND created<?",account,cutoff).changes:run("UPDATE call_import_stages SET rows='[]',state='expired' WHERE state='preview' AND created<?",cutoff).changes;},
    read(account){return query(`SELECT s.id,s.provider,s.site,s.state,s.created,COUNT(e.call) AS imported FROM call_import_stages s LEFT JOIN call_import_entries e ON e.stage=s.id WHERE s.account=? GROUP BY s.id ORDER BY s.created DESC LIMIT 100`,account);},
    write(user,action,data){
      owner(user);
      if(action==='inspect'){const csv=readCSV(data.csv,fail);return {headers:csv.headers,count:csv.rows.length,sample:csv.rows.slice(0,5)};}
      if(action==='preview'){
        const provider=required(data.provider,'import source').slice(0,100);
        if(!query('SELECT id FROM sites WHERE id=? AND account=?',data.site,user.account).length)fail('Unknown tracking site.',404);
        const rows=normalize({...data,provider}),id=randomUUID();
        run('INSERT INTO call_import_stages VALUES (?,?,?,?,?,?,?)',id,user.account,provider,data.site,JSON.stringify(rows),'preview',now());
        return {id,count:rows.length,sample:rows.slice(0,10),historicalRevenue:rows.reduce((n,r)=>n+r.revenue,0)};
      }
      if(action==='commit')return transaction(()=>{
        const stage=query('SELECT * FROM call_import_stages WHERE id=? AND account=?',data.id,user.account)[0];
        if(!stage)fail('Unknown import preview.',404);
        if(stage.state==='committed')return {committed:true,imported:query('SELECT COUNT(*) AS n FROM call_import_entries WHERE stage=?',stage.id)[0].n};
        if(Date.parse(stage.created)+86400000<Date.parse(now()))fail('Preview expired. Upload the file again.',409);
        let imported=0,duplicates=0;
        for(const row of JSON.parse(stage.rows)){
          const prior=query('SELECT fingerprint FROM call_import_entries WHERE account=? AND source=? AND external_id=?',user.account,stage.provider,row.externalId)[0];
          if(prior){if(prior.fingerprint!==row.fingerprint)fail('External call ID conflicts with previously imported history.',409);duplicates++;continue;}
          const id=randomUUID();
          run('INSERT INTO calls VALUES (?,?,NULL,?,?,?,?)',id,stage.site,row.source,row.created,row.duration,row.outcome);
          run('INSERT INTO call_context VALUES (?,?,?)',id,row.caller,'');
          run('INSERT INTO call_import_entries VALUES (?,?,?,?,?,?,?,?)',id,user.account,stage.id,stage.provider,row.externalId,row.fingerprint,row.revenue,row.recording);
          imported++;
        }
        run("UPDATE call_import_stages SET state='committed',rows='[]' WHERE id=?",stage.id);
        return {committed:true,imported,duplicates};
      });
      fail('Unknown import operation.',404);
    }
  };
}
