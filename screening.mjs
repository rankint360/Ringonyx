import {randomUUID} from 'node:crypto';
export function screening(db,{query,run,transaction,fail,required,now}){
 db.exec(`CREATE TABLE IF NOT EXISTS screening_settings(account TEXT PRIMARY KEY REFERENCES accounts(id),enabled INTEGER NOT NULL,level INTEGER NOT NULL,cache_days INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS screening_overrides(site TEXT PRIMARY KEY REFERENCES sites(id),enabled INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS screening_list(account TEXT NOT NULL REFERENCES accounts(id),phone TEXT NOT NULL,note TEXT NOT NULL,created TEXT NOT NULL,active INTEGER NOT NULL,PRIMARY KEY(account,phone));
 CREATE TABLE IF NOT EXISTS screening_batches(id TEXT PRIMARY KEY,account TEXT NOT NULL REFERENCES accounts(id),name TEXT NOT NULL,created TEXT NOT NULL,count INTEGER NOT NULL,flagged INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS screening_results(id TEXT PRIMARY KEY,account TEXT NOT NULL REFERENCES accounts(id),batch TEXT REFERENCES screening_batches(id),phone TEXT NOT NULL,blocked INTEGER NOT NULL,source TEXT NOT NULL,reason TEXT NOT NULL,created TEXT NOT NULL);`);
 db.exec(`CREATE TABLE IF NOT EXISTS screening_retention(account TEXT PRIMARY KEY REFERENCES accounts(id),days INTEGER NOT NULL); CREATE INDEX IF NOT EXISTS screening_result_age ON screening_results(account,created);`);
 const policy=account=>query('SELECT days FROM screening_retention WHERE account=?',account)[0]?.days||0;
 function expire(account=null){return transaction(()=>{let results=0,batches=0;for(const row of query('SELECT account,days FROM screening_retention WHERE days>0 AND (? IS NULL OR account=?)',account,account)){const cutoff=new Date(Date.parse(now())-row.days*86400000).toISOString();results+=Number(run('DELETE FROM screening_results WHERE account=? AND created<?',row.account,cutoff).changes);batches+=Number(run('DELETE FROM screening_batches WHERE account=? AND created<? AND NOT EXISTS(SELECT 1 FROM screening_results r WHERE r.batch=screening_batches.id)',row.account,cutoff).changes);}return {results,batches};});}
 const normalize=value=>{const digits=String(value||'').replace(/\D/g,'');return /^[2-9]\d{2}[2-9]\d{6}$/.test(digits)?'+1'+digits:/^1[2-9]\d{2}[2-9]\d{6}$/.test(digits)?'+'+digits:null;};
 const settings=account=>query('SELECT * FROM screening_settings WHERE account=?',account)[0]||{enabled:0,level:1,cache_days:30};
 function numbers(input,limit=50000){
  if(Array.isArray(input)){if(input.length>limit)fail('Too many numbers.');return [...new Set(input.map(v=>{const phone=normalize(v);if(!phone)fail('Use valid US or Canada numbers.');return phone;}))];}
  if(typeof input!=='string'||input.length>5*1024*1024)fail('Use a CSV/text list up to 5 MB.');
  // Match one formatted NANP number per CSV cell, with optional quotes/header columns.
  const matches=input.match(/(?<!\d)(?:\+?1[ .-]?)?(?:\([2-9]\d{2}\)|[2-9]\d{2})[ .-]?[2-9]\d{2}[ .-]?\d{4}(?!\d)/g)||[];
  if(matches.length>limit)fail('Use at most '+limit+' numbers.');const values=[...new Set(matches.map(normalize).filter(Boolean))];if(!values.length)fail('No valid US or Canada phone numbers found.');return values;
 }
 const ownBatch=(account,id)=>{const row=query('SELECT * FROM screening_batches WHERE id=? AND account=?',id,account)[0];if(!row)fail('Unknown screening batch.',404);return row;};
 function check(account,phone){
  const listed=query('SELECT note FROM screening_list WHERE account=? AND phone=? AND active=1',account,phone)[0];
  const blocked=query('SELECT list FROM caller_lists WHERE account=? AND value=? AND blocked=1',account,phone)[0];
  return {phone,blocked:Boolean(listed||blocked),result:listed||blocked?'flagged':'no-local-match',source:listed?'workspace-risk-list':blocked?'blocked-callers':'local-lists-only',reason:listed?.note|| (blocked?'Blocked caller list: '+blocked.list:'No local match. External risk data has not been checked.'),providerChecked:false};
 }
 function record(account,phone,batch=null,source){const result=check(account,phone),id=randomUUID();run('INSERT INTO screening_results VALUES (?,?,?,?,?,?,?,?)',id,account,batch,phone,Number(result.blocked),source||result.source,result.reason,now());return {id,...result};}
 return {
  expire,
  read(account){return {retentionDays:policy(account),settings:settings(account),providerConnected:false,list:query('SELECT * FROM screening_list WHERE account=? ORDER BY created DESC LIMIT 1000',account),batches:query('SELECT * FROM screening_batches WHERE account=? ORDER BY created DESC LIMIT 100',account),recent:query('SELECT * FROM screening_results WHERE account=? ORDER BY created DESC LIMIT 100',account),overrides:query('SELECT o.* FROM screening_overrides o JOIN sites s ON s.id=o.site WHERE s.account=?',account),stats:query("SELECT COUNT(*) AS screened,COALESCE(SUM(blocked),0) AS flagged FROM screening_results WHERE account=? AND created>=?",account,new Date(Date.now()-30*86400000).toISOString())[0]};},
  batch(account,id){return {batch:ownBatch(account,id),results:query('SELECT phone,blocked,source,reason,created FROM screening_results WHERE account=? AND batch=? ORDER BY phone',account,id)};},
  route(account,site,caller){const override=query('SELECT enabled FROM screening_overrides WHERE site=?',site)[0];if(!(override?override.enabled:settings(account).enabled))return null;const phone=normalize(caller);if(!phone)return null;return record(account,phone,null,'routing-local');},
  api(account,input){return transaction(()=>numbers(input,100).map(phone=>record(account,phone,null,'developer-local')));},
  write(user,action,data){const account=user.account;if(!['owner','operator'].includes(user.role))fail('Operator access required.',403);
   if(action==='retention'){if(user.role!=='owner')fail('Settings access required.',403);if(!Number.isInteger(data.days)||data.days!==0&&(data.days<30||data.days>7300))fail('Choose no expiry or 30–7300 days.');run('INSERT INTO screening_retention VALUES (?,?) ON CONFLICT(account) DO UPDATE SET days=excluded.days',account,data.days);return {saved:true};}
   if(action==='settings'){if(typeof data.enabled!=='boolean'||!Number.isInteger(data.level)||data.level<1||data.level>6||!Number.isInteger(data.cacheDays)||data.cacheDays<1||data.cacheDays>365)fail('Choose valid screening settings.');run('INSERT INTO screening_settings VALUES (?,?,?,?) ON CONFLICT(account) DO UPDATE SET enabled=excluded.enabled,level=excluded.level,cache_days=excluded.cache_days',account,Number(data.enabled),data.level,data.cacheDays);return {saved:true};}
   if(action==='override'){if(!query('SELECT id FROM sites WHERE id=? AND account=?',data.site,account).length)fail('Unknown tracking site.',404);if(data.enabled===null)run('DELETE FROM screening_overrides WHERE site=?',data.site);else{if(typeof data.enabled!=='boolean')fail('Choose a screening state.');run('INSERT INTO screening_overrides VALUES (?,?) ON CONFLICT(site) DO UPDATE SET enabled=excluded.enabled',data.site,Number(data.enabled));}return {saved:true};}
   if(action==='list'){if(!['add','archive','restore'].includes(data.operation))fail('Choose a list operation.');const values=numbers(data.phones);return transaction(()=>{for(const phone of values){if(data.operation==='add')run('INSERT INTO screening_list VALUES (?,?,?,?,1) ON CONFLICT(account,phone) DO UPDATE SET note=excluded.note,active=1',account,phone,String(data.note||'Workspace risk list').slice(0,500),now());else run('UPDATE screening_list SET active=? WHERE account=? AND phone=?',Number(data.operation==='restore'),account,phone);}return {updated:values.length};});}
   if(action==='check'){const phone=normalize(data.phone);if(!phone)fail('Enter a valid US or Canada phone number.');return record(account,phone);}
   if(action==='batch'){const values=numbers(data.phones),id=randomUUID(),created=now();return transaction(()=>{run('INSERT INTO screening_batches VALUES (?,?,?,?,?,0)',id,account,required(data.name,'list name').slice(0,200),created,values.length);let flagged=0;for(const phone of values)flagged+=Number(record(account,phone,id).blocked);run('UPDATE screening_batches SET flagged=? WHERE id=?',flagged,id);return {id,count:values.length,flagged};});}
   fail('Unknown screening operation.',404);
  }
 };
}

