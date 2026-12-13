export function emailAlerts(db,{query,run,transaction,fail,now,deliveries}){
 db.exec(`CREATE TABLE IF NOT EXISTS email_preferences(user TEXT PRIMARY KEY REFERENCES users(id),digest TEXT NOT NULL,calls TEXT NOT NULL,warnings INTEGER NOT NULL,money INTEGER NOT NULL,leads INTEGER NOT NULL,updated TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS email_digest_runs(user TEXT NOT NULL REFERENCES users(id),period TEXT NOT NULL,created TEXT NOT NULL,PRIMARY KEY(user,period));`);
 const defaults={digest:'off',calls:'off',warnings:false,money:false,leads:false};
 const local=(date,timezone)=>Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23',weekday:'short'}).formatToParts(date).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
 const dateKey=p=>p.year+'-'+p.month+'-'+p.day;
 const members=account=>query(`SELECT p.*,u.email,u.account,a.name AS workspace,COALESCE(b.timezone,'America/Los_Angeles') AS timezone FROM email_preferences p JOIN users u ON u.id=p.user JOIN accounts a ON a.id=u.account LEFT JOIN business_settings b ON b.account=u.account LEFT JOIN renter_users r ON r.user=u.id LEFT JOIN platform_disabled_users d ON d.user=u.id WHERE u.account=? AND r.user IS NULL AND d.user IS NULL`,account);
 function identity(user){if(!user.id||user.renter)fail('Sign in as a workspace teammate to manage your email preferences.',403);const row=query('SELECT id,email FROM users WHERE id=? AND account=?',user.id,user.account)[0];if(!row)fail('Unknown teammate.',404);return row;}
 return {
  read(user){const member=identity(user),row=query('SELECT * FROM email_preferences WHERE user=?',user.id)[0];return {recipient:member.email,...defaults,...row,timezone:query('SELECT timezone FROM business_settings WHERE account=?',user.account)[0]?.timezone||'America/Los_Angeles'};},
  save(user,data){identity(user);if(!['off','daily','weekly'].includes(data.digest)||!['off','missed','paid','both','all'].includes(data.calls))fail('Choose supported email frequencies.');for(const key of ['warnings','money','leads'])if(typeof data[key]!=='boolean')fail('Choose an on/off preference.');run('INSERT INTO email_preferences VALUES (?,?,?,?,?,?,?) ON CONFLICT(user) DO UPDATE SET digest=excluded.digest,calls=excluded.calls,warnings=excluded.warnings,money=excluded.money,leads=excluded.leads,updated=excluded.updated',user.id,data.digest,data.calls,Number(data.warnings),Number(data.money),Number(data.leads),now());return {saved:true};},
  event(account,event){
   for(const p of members(account)){
    const call=event.type==='call.completed'&&event.call,missed=call?.outcome==='missed',paid=(call?.cents||0)+(call?.buyerCents||0)>0;
    const selected=call&&(p.calls==='all'||p.calls==='missed'&&missed||p.calls==='paid'&&paid||p.calls==='both'&&(missed||paid))||p.leads&&event.type==='lead.captured'||p.warnings&&event.type==='workspace.warning'||p.money&&event.type==='money.changed';
    if(!selected)continue;
    deliveries.enqueue(account,'email','personal:'+p.user+':'+event.id,{type:'workspace-alert',recipient:p.email,workspace:p.workspace,event:{type:event.type,...(call?{outcome:call.outcome,duration:call.duration,cents:(call.cents||0)+(call.buyerCents||0)}:{}),reference:event.call?.id||event.id}});
   }
  },
  schedule(at=now()){
   const date=new Date(at);if(Number.isNaN(date.getTime()))fail('Invalid digest time.');let queued=0;
   for(const a of query('SELECT DISTINCT u.account FROM email_preferences p JOIN users u ON u.id=p.user WHERE p.digest<>\'off\''))for(const p of members(a.account)){
    if(p.digest==='off')continue;const here=local(date,p.timezone);if(Number(here.hour)<8||p.digest==='weekly'&&here.weekday!=='Mon')continue;
    const period=p.digest+':'+dateKey(here);if(query('SELECT user FROM email_digest_runs WHERE user=? AND period=?',p.user,period).length)continue;
    // Completed local calendar days only; account time zone controls DST boundaries.
    const today=dateKey(here),days=p.digest==='weekly'?7:1,lower=dateKey(local(new Date(Date.UTC(Number(here.year),Number(here.month)-1,Number(here.day)-days,12)), 'UTC'));
    const recent=query(`SELECT c.created,c.outcome,COALESCE(ch.cents,0) AS cents FROM calls c JOIN sites s ON s.id=c.site LEFT JOIN charges ch ON ch.call=c.id WHERE s.account=? AND c.created>=? AND c.created<?`,a.account,new Date(date.getTime()-9*86400000).toISOString(),date.toISOString()).filter(c=>{const key=dateKey(local(new Date(c.created),p.timezone));return key>=lower&&key<today;});
    const leads=query('SELECT l.created FROM web_leads l JOIN sites s ON s.id=l.site WHERE s.account=? AND l.created>=? AND l.created<?',a.account,new Date(date.getTime()-9*86400000).toISOString(),date.toISOString()).filter(c=>{const key=dateKey(local(new Date(c.created),p.timezone));return key>=lower&&key<today;}).length;
    transaction(()=>{if(query('SELECT user FROM email_digest_runs WHERE user=? AND period=?',p.user,period).length)return;deliveries.enqueue(a.account,'email','digest:'+p.user+':'+period,{type:'workspace-digest',recipient:p.email,workspace:p.workspace,period:{from:lower,to:today,timezone:p.timezone},summary:{calls:recent.length,answered:recent.filter(c=>c.outcome==='answered').length,missed:recent.filter(c=>c.outcome==='missed').length,billable:recent.filter(c=>c.cents>0).length,revenueCents:recent.reduce((sum,c)=>sum+c.cents,0),leads}});run('INSERT INTO email_digest_runs VALUES (?,?,?)',p.user,period,at);});queued++;
   }
   return {queued};
  }
 };
}
