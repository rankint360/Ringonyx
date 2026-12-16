// Called only inside the signed voice intake transaction, never directly from an API.
export function telnyxLegEvents(db,{query,run,fail,now}){
 db.exec(`CREATE TABLE IF NOT EXISTS telnyx_destination_legs(control TEXT PRIMARY KEY,call TEXT UNIQUE NOT NULL REFERENCES calls(id),account TEXT NOT NULL REFERENCES accounts(id),destination TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS telnyx_leg_progress(event TEXT PRIMARY KEY,control TEXT NOT NULL REFERENCES telnyx_destination_legs(control),kind TEXT NOT NULL,occurred TEXT NOT NULL,cause TEXT);`);
 function rows(account,call=null){return query(`SELECT l.call,l.destination,c.created AS call_created,COUNT(p.event) AS events,MIN(CASE WHEN p.kind='call.initiated' THEN p.occurred END) AS initiated,MIN(CASE WHEN p.kind='call.answered' THEN p.occurred END) AS answered,MIN(CASE WHEN p.kind='call.bridged' THEN p.occurred END) AS bridged,MIN(CASE WHEN p.kind='call.hangup' THEN p.occurred END) AS ended,v.bridged AS parent_bridge,v.settled FROM telnyx_destination_legs l JOIN calls c ON c.id=l.call JOIN telnyx_voice_calls v ON v.call=l.call AND v.account=l.account LEFT JOIN telnyx_leg_progress p ON p.control=l.control WHERE l.account=? AND (? IS NULL OR l.call=?) GROUP BY l.control ORDER BY c.created DESC,l.call LIMIT 5000`,account,call,call).map(row=>{
  const timingConflict=Boolean(row.initiated&&row.answered&&row.initiated>row.answered||row.answered&&row.ended&&row.answered>row.ended||row.initiated&&row.ended&&row.initiated>row.ended||row.initiated&&row.bridged&&row.initiated>row.bridged||row.answered&&row.bridged&&row.answered>row.bridged||row.bridged&&row.ended&&row.bridged>row.ended);
  return {...row,timingConflict,pickupMs:!timingConflict&&row.initiated&&row.answered?Date.parse(row.answered)-Date.parse(row.initiated):null,bridgeObserved:Boolean(row.parent_bridge),ringMs:null};
 });}
 return {
  receive(record,data,related){
   if(!related||!['call.initiated','call.answered','call.bridged','call.hangup'].includes(data.event_type))return;
   const p=data.payload;if(p.to!==record.destination||p.call_control_id===record.control)fail('Destination progress identity mismatch.',403);
   const stamp=Date.parse(data.occurred_at);if(stamp<Date.parse(record.initiated)||stamp>Date.parse(now())+60000||stamp>Date.parse(record.initiated)+86400000)fail('Destination progress timestamp is outside this call.',409);
   const old=query('SELECT * FROM telnyx_destination_legs WHERE control=? OR call=?',p.call_control_id,record.call);
   if(old.some(row=>row.control!==p.call_control_id||row.call!==record.call||row.account!==record.account||row.destination!==p.to)||query('SELECT call FROM telnyx_voice_calls WHERE control=?',p.call_control_id).length)fail('Destination progress leg identity conflict.',409);
   if(query('SELECT event FROM telnyx_leg_progress WHERE event=?',data.id).length)return;
   if(query('SELECT COUNT(*) AS n FROM telnyx_leg_progress WHERE control=?',p.call_control_id)[0].n>=100)fail('Destination progress receipt limit reached.',409);
   run('INSERT OR IGNORE INTO telnyx_destination_legs VALUES (?,?,?,?)',p.call_control_id,record.call,record.account,p.to);
   const cause=typeof p.hangup_cause==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(p.hangup_cause)?p.hangup_cause:null;
   run('INSERT INTO telnyx_leg_progress VALUES (?,?,?,?,?)',data.id,p.call_control_id,data.event_type,new Date(stamp).toISOString(),cause);
  },
  read(account,call){if(!query('SELECT c.id FROM calls c JOIN sites s ON s.id=c.site WHERE c.id=? AND s.account=?',call,account).length)fail('Unknown call.',404);return rows(account,call);},
  report:account=>rows(account)
 };
}
