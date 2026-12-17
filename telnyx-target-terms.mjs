export function telnyxTargetTerms(db,{query,run,fail,now,enabled=()=>false}) {
 db.exec(`CREATE TABLE IF NOT EXISTS telnyx_target_terms(call TEXT PRIMARY KEY REFERENCES calls(id),account TEXT NOT NULL REFERENCES accounts(id),destination TEXT NOT NULL,target TEXT,timeout INTEGER NOT NULL,caller_id TEXT NOT NULL,press_one INTEGER NOT NULL,supported INTEGER NOT NULL,reasons TEXT NOT NULL,created TEXT NOT NULL);`);
 return {
  capture(account,call,destination){if(!enabled()||!destination)return null;const existing=query('SELECT * FROM telnyx_target_terms WHERE account=? AND call=?',account,call)[0];if(existing){if(existing.destination!==destination)fail('Telnyx target snapshot destination conflict.',409);return existing;}
   const target=query('SELECT id,config FROM reusable_targets WHERE account=? AND destination=?',account,destination)[0],config=target?JSON.parse(target.config):{},timeout=config.timeout??30,callerId=config.callerId||'tracking',reasons=[];
   if(!Number.isInteger(timeout)||timeout<5||timeout>120)reasons.push('Target timeout is unsupported');
   if(config.pressOne===true)reasons.push('Destination press-one acceptance requires an advanced executor');
   if(callerId==='caller')reasons.push('Original caller identity requires a supported diversion contract');
   if(!/^\+1[2-9]\d{2}[2-9]\d{6}$/.test(destination))reasons.push('Destination must be a US/Canada phone');
   run('INSERT INTO telnyx_target_terms VALUES (?,?,?,?,?,?,?,?,?,?)',call,account,destination,target?.id||null,Number.isInteger(timeout)?timeout:30,callerId,Number(config.pressOne===true),Number(!reasons.length),JSON.stringify(reasons),now());return query('SELECT * FROM telnyx_target_terms WHERE call=?',call)[0];
  },
  terms(account,call){const row=query('SELECT * FROM telnyx_target_terms WHERE account=? AND call=?',account,call)[0];return row?{...row,reasons:JSON.parse(row.reasons)}:null;},
  allowed(account,call,destination){const row=query('SELECT destination,supported FROM telnyx_target_terms WHERE account=? AND call=?',account,call)[0];return !row||row.destination===destination&&row.supported===1;}
 };
}
