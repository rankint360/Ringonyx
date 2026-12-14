import {randomUUID} from 'node:crypto';
const tokens=['call_id','event','campaign','number','revenue','revenue_cents','duration','status','timestamp','publisher_payout','publisher_payout_cents','caller_region','tag:gclid','tag:gbraid','tag:wbraid','tag:fbclid','tag:medium','tag:term','tag:content'];
export function trackingPixels(db,{query,run,transaction,required,fail,now,deliveries}){
  db.exec(`CREATE TABLE IF NOT EXISTS tracking_pixels (id TEXT PRIMARY KEY,account TEXT NOT NULL REFERENCES accounts(id),name TEXT NOT NULL,event TEXT NOT NULL,method TEXT NOT NULL,url TEXT NOT NULL,body TEXT NOT NULL,enabled INTEGER NOT NULL,updated TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS pixel_sites (pixel TEXT NOT NULL REFERENCES tracking_pixels(id),site TEXT NOT NULL REFERENCES sites(id),PRIMARY KEY(pixel,site));
    CREATE TABLE IF NOT EXISTS pixel_delivery_errors(pixel TEXT NOT NULL REFERENCES tracking_pixels(id),call TEXT NOT NULL REFERENCES calls(id),event TEXT NOT NULL,error TEXT NOT NULL,created TEXT NOT NULL,PRIMARY KEY(pixel,call,event));`);
  db.exec(`CREATE TABLE IF NOT EXISTS custom_pixel_keys(account TEXT NOT NULL REFERENCES accounts(id),key TEXT NOT NULL,PRIMARY KEY(account,key));CREATE TABLE IF NOT EXISTS call_custom_pixel_tags(call TEXT PRIMARY KEY REFERENCES calls(id),tags TEXT NOT NULL);`);
  const allowed=account=>[...tokens,...query('SELECT key FROM custom_pixel_keys WHERE account=? ORDER BY key',account).map(r=>'tag:'+r.key)];
  function template(value,account){
    for(const match of value.matchAll(/\{([^{}]+)\}/g))if(!allowed(account).includes(match[1]))fail('Unsupported pixel token: '+match[1]);
  }
  return {
    read(account){return {tokens:allowed(account),pixels:query('SELECT * FROM tracking_pixels WHERE account=? ORDER BY name',account).map(row=>({...row,sites:query('SELECT site FROM pixel_sites WHERE pixel=?',row.id).map(x=>x.site)})),errors:query('SELECT e.pixel,e.call,e.event,e.error,e.created,p.name FROM pixel_delivery_errors e JOIN tracking_pixels p ON p.id=e.pixel WHERE p.account=? ORDER BY e.created DESC LIMIT 100',account)};},
    registerTag(user,data){if(user.role!=='owner')fail('Settings access required.',403);if(typeof data.key!=='string'||! /^[a-z][a-z0-9_-]{0,39}$/.test(data.key)||/caller|phone|email|address|name|token|secret|password/.test(data.key))fail('Use a non-identifying lowercase business tag key.');if(query('SELECT key FROM custom_pixel_keys WHERE account=?',user.account).length>=100)fail('At most 100 custom pixel keys.');run('INSERT OR IGNORE INTO custom_pixel_keys VALUES (?,?)',user.account,data.key);return {saved:true};},
    snapshot(account,call,input={}){const keys=query('SELECT key FROM custom_pixel_keys WHERE account=?',account).map(r=>r.key),tags={};for(const key of keys)if(typeof input[key]==='string'&&input[key].length<=200)tags[key]=input[key];run('INSERT OR IGNORE INTO call_custom_pixel_tags VALUES (?,?)',call,JSON.stringify(tags));},
    save(user,data){
      if(user.role!=='owner')fail('Workspace owner access required.',403);
      return transaction(()=>{
        const id=data.id||randomUUID();
        if(data.id&&!query('SELECT id FROM tracking_pixels WHERE id=? AND account=?',id,user.account).length)fail('Unknown tracking pixel.',404);
        if(!['incoming','connected','converted'].includes(data.event)||!['GET','POST'].includes(data.method)||typeof data.enabled!=='boolean')fail('Choose a pixel event, method and enabled state.');
        const raw=required(data.url,'pixel URL');if(raw.length>2000)fail('Pixel URL is too long.');template(raw,user.account);
        let url;try{url=new URL(raw.replace(/\{[^{}]+\}/g,'value'));}catch{fail('Enter a valid pixel URL.');}
        const rawAuthority=/^https:\/\/([^/\?#]+)/.exec(raw)?.[1];
        if(!rawAuthority||/[{}]/.test(rawAuthority)||url.protocol!=='https:'||url.username||url.password||url.hash||url.port)fail('Use a fixed HTTPS host without credentials or fragments.');
        const body=typeof data.body==='string'?data.body:'';if(body.length>6000)fail('Pixel body is too large.');
        // POST bodies are JSON objects whose string values can contain tokens.
        if(data.method==='POST'){let parsed;try{parsed=JSON.parse(body);}catch{fail('Enter valid JSON for the POST body.');}if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))fail('POST body must be a JSON object.');
          const walk=v=>{if(typeof v==='string')template(v,user.account);else if(v&&typeof v==='object')for(const x of Object.values(v))walk(x);};walk(parsed);}
        const sites=Array.isArray(data.sites)?[...new Set(data.sites)]:[];if(sites.length>1000)fail('Too many pixel attachments.');
        for(const site of sites)if(!query('SELECT id FROM sites WHERE id=? AND account=?',site,user.account).length)fail('Unknown tracking site.',404);
        run('INSERT INTO tracking_pixels VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,event=excluded.event,method=excluded.method,url=excluded.url,body=excluded.body,enabled=excluded.enabled,updated=excluded.updated',id,user.account,required(data.name,'pixel name'),data.event,data.method,raw,body,Number(data.enabled),now());
        run('DELETE FROM pixel_sites WHERE pixel=?',id);for(const site of sites)run('INSERT INTO pixel_sites VALUES (?,?)',id,site);
        return {id,saved:true};
      });
    },
    emit(account,call,event){
      const hasDirect=query("SELECT name FROM sqlite_master WHERE type='table' AND name='local_network_calls'").length;
      const directRevenue=hasDirect?'COALESCE((SELECT n.revenue FROM local_network_calls l JOIN network_calls n ON n.id=l.network_call WHERE l.call=c.id),0)':'0';
      const row=query(`SELECT c.*,s.name AS campaign,s.number,COALESCE(ch.cents,0)+${directRevenue} AS revenue FROM calls c JOIN sites s ON s.id=c.site LEFT JOIN charges ch ON ch.call=c.id WHERE c.id=? AND s.account=?`,call,account)[0];
      if(!row)return;
      const context=query('SELECT context FROM call_marketing_context WHERE call=?',call)[0];
      const tags=context?JSON.parse(context.context):{};
      const custom=JSON.parse(query('SELECT tags FROM call_custom_pixel_tags WHERE call=?',call)[0]?.tags||'{}');const hasTable=name=>query("SELECT name FROM sqlite_master WHERE type='table' AND name=?",name).length;
      const payout=hasDirect?query('SELECT n.payout FROM local_network_calls l JOIN network_calls n ON n.id=l.network_call WHERE l.call=?',call)[0]?.payout||0:0;
      const region=hasTable('call_report_context')?query('SELECT state FROM call_report_context WHERE call=?',call)[0]?.state||'':'';

      const values={call_id:call,event,campaign:row.campaign,number:row.number,revenue:(row.revenue/100).toFixed(2),revenue_cents:String(row.revenue),duration:String(row.duration||0),status:row.outcome,timestamp:String(Math.floor(Date.parse(now())/1000)),publisher_payout:(payout/100).toFixed(2),publisher_payout_cents:String(payout),caller_region:region};
      for(const key of ['gclid','gbraid','wbraid','fbclid','medium','term','content'])values['tag:'+key]=tags[key]||'';
      for(const r of query('SELECT key FROM custom_pixel_keys WHERE account=?',account))values['tag:'+r.key]=custom[r.key]|| (typeof tags.tags?.[r.key]==='string'?tags.tags[r.key]:'');
      const fill=(text,encode=false)=>text.replace(/\{([^{}]+)\}/g,(_,key)=>encode?encodeURIComponent(values[key]||''):(values[key]||''));
      for(const pixel of query('SELECT p.* FROM tracking_pixels p JOIN pixel_sites a ON a.pixel=p.id WHERE p.account=? AND a.site=? AND p.event=? AND p.enabled=1',account,row.site,event)){
        const ref='pixel:'+pixel.id+':'+call+':'+event;
        if(query("SELECT id FROM delivery_jobs WHERE account=? AND provider='pixels' AND reference=?",account,ref).length)continue;
        const walk=v=>typeof v==='string'?fill(v):Array.isArray(v)?v.map(walk):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,walk(x)])):v;
        try{
          transaction(()=>{
            deliveries.enqueue(account,'pixels',ref,{type:'tracking.pixel',url:fill(pixel.url,true),method:pixel.method,body:pixel.method==='POST'?JSON.stringify(walk(JSON.parse(pixel.body))):''});
            run('DELETE FROM pixel_delivery_errors WHERE pixel=? AND call=? AND event=?',pixel.id,call,event);
          });
        }catch{
          // Notification template failures must not prevent call completion or financial accounting.
          run('INSERT INTO pixel_delivery_errors VALUES (?,?,?,?,?) ON CONFLICT(pixel,call,event) DO UPDATE SET error=excluded.error,created=excluded.created',pixel.id,call,event,'Pixel template could not be queued. Review template size and values.',now());
        }
      }
    }
  };
}
