import {createHash} from 'node:crypto';
export function routingBatches({query,fail}){
 const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
 function tree(account,id,path=[]){if(path.includes(id)||path.length>=8)fail('Mixed group hierarchy is cyclic or too deep.',409);if(!query('SELECT id FROM target_groups WHERE id=? AND account=?',id,account).length)fail('Unknown batch group.',404);const config=JSON.parse(query('SELECT config FROM target_group_settings WHERE group_id=?',id)[0]?.config||'{}'),members=query('SELECT target FROM target_group_members WHERE group_id=? ORDER BY rowid',id),children=query('SELECT child FROM target_group_children WHERE group_id=? ORDER BY rowid',id).map(r=>tree(account,r.child,[...path,id]));return {id,config,members,children};}
 return {
 version:(account,id)=>hash(tree(account,id)),
 compile(account,id,caller=''){const root=tree(account,id),version=hash(root),seen=new Set();let total=0;
  function walk(g,path=[]){const groupPath=[...path,g.id],items=[...g.members.map(m=>({id:m.target,target:m.target})),...g.children.map(c=>({id:c.id,group:c}))];const ordinal=query('SELECT COUNT(*) AS n FROM (SELECT call FROM group_call_evidence WHERE group_id=? UNION SELECT call FROM nested_group_reservations WHERE group_id=?)',g.id,g.id)[0].n;
   if(g.config.strategy==='round-robin'&&items.length){const start=ordinal%items.length;items.push(...items.splice(0,start));}if(g.config.strategy==='weighted'&&items.length){let slot=Buffer.from(hash(caller+':'+g.id),'hex').readUInt32BE(0)%items.reduce((a,m)=>a+(g.config.weights?.[m.id]||1),0);const chosen=items.find(m=>(slot-=g.config.weights?.[m.id]||1)<0),at=items.indexOf(chosen);items.unshift(...items.splice(at,1));}
   const parts=items.map(m=>{if(m.group)return walk(m.group,groupPath);const t=query('SELECT * FROM reusable_targets WHERE id=? AND account=?',m.target,account)[0];if(!t)fail('Unknown batch target.',404);if(seen.has(t.destination))return [];seen.add(t.destination);if(++total>100)fail('Mixed batches exceed 100 destinations.',409);const c=JSON.parse(t.config);return [[{destination:t.destination,target:t.id,timeout:c.timeout||25,groupPath,groupRoot:root.id,groupVersion:version,groupConfig:root.config}]];});
   if(g.config.strategy!=='ring-all')return parts.flat();const waves=[];for(let i=0;i<Math.max(0,...parts.map(p=>p.length));i++){const wave=parts.flatMap(p=>p[i]||[]);if(wave.length>10)fail('A simultaneous batch exceeds ten destinations.',409);if(wave.length)waves.push(wave);}return waves;
  }return walk(root);
 }
 };
}
