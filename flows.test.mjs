import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';

test('versioned call flows branch, fall back, preserve traces and bound loops without external requests',async t=>{
 const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,NODE_ENV:'test',PORT:'0',RINGONYX_DB:':memory:',RINGONYX_OPERATOR_KEY:'flow-test'}});
 let errors='';child.stderr.on('data',v=>errors+=v);
 t.after(async()=>{if(child.exitCode===null){const done=once(child,'exit');child.kill();await done;}});
 const [startup]=await once(child.stdout,'data',{signal:AbortSignal.timeout(10000)}),origin=startup.toString().trim().split(' ').at(-1);
 const api=async(path,data,status=200)=>{const r=await fetch(origin+'/api/'+path,{method:data?'POST':'GET',headers:{'X-Ringonyx-Operator':'flow-test'},body:data&&JSON.stringify(data)}),result=await r.json();assert.equal(r.status,status,JSON.stringify(result)+errors);return result;};
 const target=await api('routing-workbench/target-save',{name:'Dispatch',destination:'+12145550901',config:{allDay:true}});
 const list=await api('routing-workbench/list-save',{name:'Coverage',values:'75001'});
 const definition={start:'welcome',nodes:[{id:'welcome',type:'play',label:'Welcome',text:'Hello',next:'menu'},{id:'menu',type:'menu',label:'Choose',options:{1:'question'},otherwise:'end'},{id:'question',type:'question',label:'ZIP',key:'zip',next:'branch'},{id:'branch',type:'branch',label:'Coverage',field:'answer.zip',operator:'in-list',value:list.id,yes:'notify',no:'end'},{id:'notify',type:'webhook',label:'Notify',url:'https://example.invalid/never-called',next:'target'},{id:'target',type:'target',label:'Dispatch',target:target.id,otherwise:'end'},{id:'end',type:'voicemail',label:'Message',text:'Leave a message'}]};
 const flow=await api('flows/save',{name:'Service flow',definition});
 const context={inputs:{menu:'1',question:'75001'}};
 const result=await api('flows/simulate',{id:flow.id,context});
 assert.equal(result.next.destination,'+12145550901');assert.equal(result.answers.zip,'75001');assert.equal(result.trace.find(x=>x.type==='webhook').externalAction,'Not executed in simulation');
 assert.equal((await api('flows/simulate',{id:flow.id,context:{inputs:{menu:'1',question:'90001'}}})).terminal,'voicemail');
 assert.equal((await api('flows/simulate',{id:flow.id,context:{...context,failed:['+12145550901']}})).terminal,'voicemail');
 const site=await api('sites',{name:'Flow site',number:'+12145550900'},201);
 await api('flows/attach',{flow:flow.id,site:site.id});
 assert.equal((await api('routing/preview',{site:site.id,...context})).revision,flow.revision);
 const call=await api('calls',{number:'+12145550900',source:'Flow test',...context},201);assert.equal(call.destination,'+12145550901');
 const changed=await api('flows/save',{id:flow.id,name:'Loop',expectedRevision:flow.revision,definition:{start:'loop',nodes:[{id:'loop',type:'play',label:'Loop',next:'loop'}]}});
 assert.equal((await api('flows/simulate',{id:flow.id})).trace.length,100);assert.equal((await api('flows/simulate',{id:flow.id})).terminal,'step-limit');
 await api('flows/save',{id:flow.id,name:'Stale',expectedRevision:flow.revision,definition},409);
 await api('flows/save',{name:'Invalid edge',definition:{nodes:[{id:'a',type:'play',label:'Invalid',next:'missing'}]}},400);
 await api('flows/save',{name:'Foreign target',definition:{nodes:[{id:'a',type:'target',label:'Invalid',target:'foreign'}]}},404);
 const restored=await api('flows/restore',{id:flow.id,revision:flow.revision,expectedRevision:changed.revision});assert.notEqual(restored.revision,flow.revision);
 assert.equal((await api('flows/simulate',{id:flow.id,context})).terminal,'target');const historical=await api('call-detail?id='+call.id);assert.equal(historical.flow_revision,flow.revision);assert.equal(JSON.parse(historical.flow_trace).answers.zip,'75001');
 const split=await api('flows/save',{name:'Split',definition:{nodes:[{id:'split',type:'split',label:'Split',paths:[{weight:50,next:'a'},{weight:50,next:'b'}]},{id:'a',type:'hangup',label:'A'},{id:'b',type:'voicemail',label:'B'}]}});
 assert.deepEqual(await api('flows/simulate',{id:split.id,context:{seed:'stable'}}),await api('flows/simulate',{id:split.id,context:{seed:'stable'}}));
 const uploaded=await fetch(origin+'/api/flow-audio?name=Greeting',{method:'PUT',headers:{'X-Ringonyx-Operator':'flow-test','Content-Type':'audio/wav'},body:Buffer.from('RIFFtest')});assert.equal(uploaded.status,201);const audio=await uploaded.json();
 assert.equal((await fetch(origin+'/api/flow-audio/'+audio.id,{headers:{'X-Ringonyx-Operator':'flow-test'}})).status,200);
 await api('flows/audio-archive',{id:audio.id,archived:true});
 await api('flows/save',{name:'Archived prompt',definition:{nodes:[{id:'a',type:'play',label:'Archived',audio:audio.id}]}},400);
 const shared=await api('routing-workbench/group-save',{name:'Flow group',members:[target.id],config:{strategy:'priority',limits:{concurrency:1}}});
 const grouped=await api('flows/save',{name:'Group graph',definition:{nodes:[{id:'group',type:'group',label:'Shared dispatch',group:shared.id,otherwise:'end'},{id:'end',type:'voicemail',label:'Full group'}]}});
 const groupSite=await api('sites',{name:'Group graph site',number:'+12145550905'},201);await api('flows/attach',{flow:grouped.id,site:groupSite.id});
 const groupCall=await api('calls',{number:'+12145550905',source:'Group graph'},201);assert.equal(groupCall.destination,'+12145550901');assert.equal((await api('flows/simulate',{id:grouped.id})).terminal,'voicemail');
 await api('calls/'+groupCall.id+'/complete',{outcome:'missed',duration:0});assert.equal((await api('flows/simulate',{id:grouped.id})).next.destination,'+12145550901');
 await api('workspace-tools/policy/save',{site:groupSite.id,strategy:'priority',timezone:'UTC',start:8,end:17,days:[1,2,3,4,5],zips:'',fallback:'+12145550906',weights:{}});
 const afterHours=await api('routing/preview',{site:groupSite.id,at:'2026-12-14T23:00:00Z'});assert.equal(afterHours.next.destination,'+12145550906');assert.equal(afterHours.menuStatus,'policy-closed');

});

