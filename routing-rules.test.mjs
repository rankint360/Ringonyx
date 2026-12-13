import {test} from 'node:test';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {once} from 'node:events';
test('reusable rules enforce sticky eligibility, attempts, shared bindings, revisions and fallback without carrier execution',async t=>{
 const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,NODE_ENV:'test',PORT:'0',RINGONYX_DB:':memory:',RINGONYX_OPERATOR_KEY:'rule-test'}});let errors='';child.stderr.on('data',v=>errors+=v);t.after(async()=>{if(child.exitCode===null){const done=once(child,'exit');child.kill();await done;}});const [startup]=await once(child.stdout,'data',{signal:AbortSignal.timeout(10000)}),origin=startup.toString().trim().split(' ').at(-1);
 const api=async(path,data,status=200)=>{const r=await fetch(origin+'/api/'+path,{method:data?'POST':'GET',headers:{'X-Ringonyx-Operator':'rule-test'},body:data&&JSON.stringify(data)}),result=await r.json();assert.equal(r.status,status,JSON.stringify(result)+errors);return result;};
 const site=await api('sites',{name:'Rule site',number:'+12145550600'},201),secondSite=await api('sites',{name:'Second site',number:'+12145550609'},201);
 const targets=[];for(let i=1;i<=3;i++)targets.push(await api('routing-workbench/target-save',{name:'Target '+i,destination:'+1214555060'+i,config:{allDay:true}}));
 const config={strategy:'round-robin',timeout:25,maxAttempts:2,sticky:true,stickyDays:30,members:targets.slice(0,2).map(t=>({target:t.id,priority:1,weight:1})),fallback:{type:'phone',target:targets[2].id}};
 const rule=await api('routing-rules/save',{name:'Reusable',config});for(const s of [site,secondSite])await api('routing-rules/bind',{site:s.id,rule:rule.id});
 const caller='+12145550699',call=await api('calls',{number:'+12145550600',source:'Test',caller},201);assert.equal(call.destination,'+12145550601');await api('calls/'+call.id+'/complete',{outcome:'answered',duration:90});
 const sticky=await api('routing/preview',{site:secondSite.id,caller});assert.equal(sticky.next.destination,call.destination);assert.equal(sticky.sticky,targets[0].id);
 const other=await api('routing/preview',{site:site.id,caller:'+12145550698'});assert.equal(other.next.destination,'+12145550602');
 await api('routing-workbench/target-save',{id:targets[0].id,name:'Target 1',destination:'+12145550601',state:'paused',config:{allDay:true}});assert.equal((await api('routing/preview',{site:site.id,caller})).next.destination,'+12145550602');
 const fallback=await api('routing/preview',{site:site.id,caller,failed:['+12145550602']});assert.equal(fallback.next.destination,'+12145550603');assert.equal(fallback.terminal,'phone');
 const updated=await api('routing-rules/save',{id:rule.id,name:'Voicemail',config:{...config,fallback:{type:'voicemail'}}});assert.notEqual(updated.revision,rule.revision);assert.equal((await api('routing/preview',{site:site.id,caller,failed:['+12145550602']})).terminal,'voicemail');
 await api('routing-rules/save',{name:'Foreign',config:{...config,members:[{target:'foreign'}]}},404);
 assert.equal(JSON.parse((await api('call-detail?id='+call.id)).rule_decision).ruleRevision,rule.revision);
 await api('routing-rules/save',{id:rule.id,name:'Paused',state:'paused',config});assert.equal((await api('routing/preview',{site:site.id})).next,null);
 await api('routing-rules/detach',{site:site.id});assert.equal((await api('routing-rules'))[0].sites.length,1);
});
