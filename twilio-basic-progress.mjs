import {randomUUID,createHash} from 'node:crypto';

export function twilioBasicProgress(db,{query,run,transaction,fail,now,enabled=()=>false,childConflict=()=>false}) {
 db.exec(`CREATE TABLE IF NOT EXISTS twilio_basic_dials(token TEXT PRIMARY KEY,parent TEXT UNIQUE NOT NULL,call TEXT UNIQUE NOT NULL REFERENCES calls(id),account TEXT NOT NULL REFERENCES accounts(id),destination TEXT NOT NULL,child TEXT UNIQUE,created TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS twilio_basic_events(token TEXT NOT NULL REFERENCES twilio_basic_dials(token),sequence INTEGER NOT NULL,status TEXT NOT NULL,occurred TEXT NOT NULL,duration INTEGER,fingerprint TEXT NOT NULL,received TEXT NOT NULL,PRIMARY KEY(token,sequence));`);
 function rows(account,call=null) {
  return query(`SELECT d.destination,d.call,c.created AS call_created,c.outcome AS call_outcome,COUNT(e.sequence) AS events,
   MIN(CASE WHEN e.status='initiated' THEN e.occurred END) AS initiated,
   MIN(CASE WHEN e.status='ringing' THEN e.occurred END) AS ringing,
   MIN(CASE WHEN e.status='in-progress' THEN e.occurred END) AS answered,
   MIN(CASE WHEN e.status IN ('completed','busy','failed','no-answer','canceled') THEN e.occurred END) AS ended,
   (SELECT status FROM twilio_basic_events x WHERE x.token=d.token ORDER BY x.sequence DESC LIMIT 1) AS status
   FROM twilio_basic_dials d JOIN calls c ON c.id=d.call LEFT JOIN twilio_basic_events e ON e.token=d.token
   WHERE d.account=? AND (? IS NULL OR d.call=?) GROUP BY d.token ORDER BY c.created DESC,d.token LIMIT 5000`,account,call,call).map(row=>{
    const timingConflict=Boolean(row.initiated&&row.ringing&&row.initiated>row.ringing||row.initiated&&row.answered&&row.initiated>row.answered||row.initiated&&row.ended&&row.initiated>row.ended||row.ringing&&row.answered&&row.ringing>row.answered||row.answered&&row.ended&&row.answered>row.ended||row.ringing&&row.ended&&row.ringing>row.ended);
    const interval=(a,b)=>!timingConflict&&a&&b?Date.parse(b)-Date.parse(a):null;
    return {...row,kind:'basic',status:row.status||'planned',timingConflict,setupMs:interval(row.initiated,row.ringing),ringMs:interval(row.ringing,row.answered||row.ended),bridgedAccepted:false};
   });
 }
 return {
  start(parent,site,call){if(!enabled())return null;const token=randomUUID();run('INSERT INTO twilio_basic_dials VALUES (?,?,?,?,?,NULL,?)',token,parent,call.id,site.account,call.destination,now());return token;},
  ownsChild:child=>Boolean(query('SELECT token FROM twilio_basic_dials WHERE child=?',child).length),
  receive(token,p){
   const dial=query('SELECT * FROM twilio_basic_dials WHERE token=?',token)[0];if(!dial)fail('Unknown basic carrier progress request.',404);
   const child=p.get('CallSid'),parent=p.get('ParentCallSid'),status=p.get('CallStatus'),sequence=p.get('SequenceNumber'),stamp=p.get('Timestamp'),duration=p.get('CallDuration');
   if(!/^CA[0-9a-f]{32}$/i.test(child||'')||child===parent||parent!==dial.parent||p.get('To')!==dial.destination||p.get('CallbackSource')!=='call-progress-events')fail('Basic carrier progress identity mismatch.',403);
   if(!['initiated','ringing','in-progress','completed','busy','failed','no-answer','canceled'].includes(status)||!/^\d{1,2}$/.test(sequence||'')||Number(sequence)>15||typeof stamp!=='string'||stamp.length>80||!/(?:GMT|\+0000)$/.test(stamp)||!Number.isFinite(Date.parse(stamp)))fail('Invalid basic carrier progress evidence.');
   const occurred=new Date(stamp).toISOString();if(Date.parse(occurred)<Date.parse(dial.created)-60000||Date.parse(occurred)>Date.parse(now())+60000||Date.parse(occurred)>Date.parse(dial.created)+21600000)fail('Carrier progress timestamp is outside this basic call.',409);
   if(duration!==null&&(!/^\d{1,5}$/.test(duration)||Number(duration)>86400))fail('Invalid basic carrier progress duration.');
   const fingerprint=createHash('sha256').update(JSON.stringify([token,Number(sequence),child,parent,status,occurred,duration])).digest('hex');
   return transaction(()=>{
    if(childConflict(child)||dial.child&&dial.child!==child||query('SELECT token FROM twilio_basic_dials WHERE token<>? AND child=?',token,child).length||query('SELECT token FROM twilio_route_attempts WHERE child=? OR accept_child=? OR observed_child=?',child,child,child).length)fail('Basic carrier progress child identity conflict.',409);
    const prior=query('SELECT fingerprint FROM twilio_basic_events WHERE token=? AND sequence=?',token,Number(sequence))[0];if(prior){if(prior.fingerprint!==fingerprint)fail('Basic carrier progress replay conflict.',409);return {duplicate:true};}
    run('UPDATE twilio_basic_dials SET child=? WHERE token=?',child,token);run('INSERT INTO twilio_basic_events VALUES (?,?,?,?,?,?,?)',token,Number(sequence),status,occurred,duration===null?null:Number(duration),fingerprint,now());return {received:true};
   });
  },
  read(account,call){if(!query('SELECT c.id FROM calls c JOIN sites s ON s.id=c.site WHERE c.id=? AND s.account=?',call,account).length)fail('Unknown call.',404);return rows(account,call);},
  report:account=>rows(account)
 };
}
