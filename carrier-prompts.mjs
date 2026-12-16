import {randomBytes,createHash} from 'node:crypto';
export function carrierPrompts(db,{query,run,fail,now,enabled=()=>false}){
 db.exec(`CREATE TABLE IF NOT EXISTS carrier_prompt_links(digest TEXT PRIMARY KEY,parent TEXT NOT NULL REFERENCES twilio_route_sessions(sid),account TEXT NOT NULL REFERENCES accounts(id),audio TEXT NOT NULL REFERENCES flow_audio(id),content_hash TEXT NOT NULL,origin TEXT NOT NULL,expires TEXT NOT NULL,created TEXT NOT NULL);`);
 const hash=value=>createHash('sha256').update(value).digest('hex');
 function playable(row){if(!row||row.archived||!row.bytes)return false;const b=Buffer.from(row.bytes);return b.length>0&&b.length<=10485760&&(row.mime==='audio/mpeg'&&(b.subarray(0,3).toString()==='ID3'||b[0]===255&&(b[1]&224)===224)||row.mime==='audio/wav'&&b.subarray(0,4).toString()==='RIFF'&&b.subarray(8,12).toString()==='WAVE');}
 function active(parent,account){return query("SELECT s.sid,s.origin FROM twilio_route_sessions s JOIN calls c ON c.id=s.call JOIN sites t ON t.id=c.site WHERE s.sid=? AND s.account=? AND t.account=s.account AND s.state='menu' AND c.outcome='pending' AND NOT EXISTS(SELECT 1 FROM twilio_parent_endings e WHERE e.parent=s.sid)",parent,account)[0]||null;}
 return {
  mint(session,audio){
   const current=active(session.sid,session.account);if(!enabled()||!audio||!current||current.origin!==session.origin)return null;
   const row=query('SELECT * FROM flow_audio WHERE id=? AND account=?',audio,session.account)[0];if(!playable(row))return null;
   let url;try{url=new URL(session.origin);}catch{return null;}if(url.protocol!=='https:'||url.origin!==session.origin||url.username||url.password)return null;
   if(query('SELECT COUNT(*) AS n FROM carrier_prompt_links WHERE parent=? AND expires>?',session.sid,now())[0].n>=20)return null;
   const token=randomBytes(32).toString('base64url');run('INSERT INTO carrier_prompt_links VALUES (?,?,?,?,?,?,?,?)',hash(token),session.sid,session.account,audio,hash(Buffer.from(row.bytes)),url.origin,new Date(Date.parse(now())+600000).toISOString(),now());return url.origin+'/voice-media/'+token;
  },
  serve(token,host){
   if(!enabled()||typeof token!=='string'||!/^[\w-]{43}$/.test(token))fail('Unknown carrier media.',404);
   const link=query('SELECT * FROM carrier_prompt_links WHERE digest=?',hash(token))[0];if(!link||link.expires<=now()||String(host||'').toLowerCase()!==new URL(link.origin).host.toLowerCase()||active(link.parent,link.account)?.origin!==link.origin)fail('Unknown carrier media.',404);
   const row=query('SELECT * FROM flow_audio WHERE id=? AND account=?',link.audio,link.account)[0];if(!playable(row)||hash(Buffer.from(row.bytes))!==link.content_hash)fail('Unknown carrier media.',404);return {mime:row.mime,bytes:Buffer.from(row.bytes)};
  },
  expire(){return {removed:Number(run('DELETE FROM carrier_prompt_links WHERE expires<=?',now()).changes)};}
 };
}
