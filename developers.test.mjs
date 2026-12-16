import {test} from 'node:test';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {once} from 'node:events';
test('expanded developer scopes constrain writes and HTTP MCP resources without exposing billing or credentials',async t=>{
 const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,NODE_ENV:'test',PORT:'0',RINGONYX_DB:':memory:',RINGONYX_OPERATOR_KEY:'developer-test'}});let errors='';child.stderr.on('data',v=>errors+=v);t.after(async()=>{if(child.exitCode===null){const done=once(child,'exit');child.kill();await done;}});const [startup]=await once(child.stdout,'data',{signal:AbortSignal.timeout(10000)}),origin=startup.toString().trim().split(' ').at(-1);
 const api=async(path,data,status=200)=>{const r=await fetch(origin+'/api/'+path,{method:data?'POST':'GET',headers:{'X-Ringonyx-Operator':'developer-test'},body:data&&JSON.stringify(data)}),result=await r.json();assert.equal(r.status,status,JSON.stringify(result)+errors);return result;};
 const read=await api('operations/key',{scopes:['calls','numbers','reports']}),write=await api('operations/key',{scopes:['sites','config','config:write']});await api('operations/key',{scopes:['billing']},400);
 const bearer=async(token,path,data)=>fetch(origin+path,{method:data?'POST':'GET',headers:{Authorization:'Bearer '+token},body:data&&JSON.stringify(data)});
 assert.equal((await bearer(read.token,'/api/v1/config')).status,403);assert.equal((await bearer(read.token,'/api/v1/sites',{name:'No',number:'+12145550500'})).status,403);
 const created=await bearer(write.token,'/api/v1/sites',{name:'API site',number:'+12145550500'});assert.equal(created.status,201);const site=await created.json();assert.equal((await bearer(write.token,'/api/v1/routing',{site:site.id,routes:[{label:'Office',destination:'+12145550501'}]})).status,200);assert.equal((await bearer(write.token,'/api/v1/routing',{site:'foreign',routes:[]})).status,404);
 assert.equal((await (await bearer(read.token,'/api/v1/numbers')).json())[0].number,'+12145550500');assert.ok(Array.isArray((await (await bearer(read.token,'/api/v1/reports')).json()).campaigns));
 const mcp=(token,message,headers={})=>fetch(origin+'/mcp',{method:'POST',headers:{Authorization:'Bearer '+token,Accept:'application/json, text/event-stream','MCP-Protocol-Version':'2025-11-25',...headers},body:JSON.stringify(message)});
 const listed=await (await mcp(read.token,{jsonrpc:'2.0',id:1,method:'resources/list'})).json();assert.deepEqual(listed.result.resources.map(r=>r.name),['calls','numbers','reports']);
 const denied=await (await mcp(read.token,{jsonrpc:'2.0',id:2,method:'resources/read',params:{uri:'ringonyx://workspace/config'}})).json();assert.ok(denied.error);
 const readNumbers=await (await mcp(read.token,{jsonrpc:'2.0',id:3,method:'resources/read',params:{uri:'ringonyx://workspace/numbers'}})).json();assert.equal(JSON.parse(readNumbers.result.contents[0].text)[0].number,'+12145550500');
 const tools=await (await mcp(read.token,{jsonrpc:'2.0',id:10,method:'tools/list'})).json();assert.deepEqual(tools.result.tools.map(t=>t.name),['read_calls','read_numbers','read_reports']);assert.equal(tools.result.tools.every(t=>t.annotations.readOnlyHint),true);const called=await (await mcp(read.token,{jsonrpc:'2.0',id:11,method:'tools/call',params:{name:'read_numbers',arguments:{}}})).json();assert.equal(called.result.structuredContent.data[0].number,'+12145550500');assert.equal(called.result.isError,false);const forbidden=await (await mcp(read.token,{jsonrpc:'2.0',id:12,method:'tools/call',params:{name:'read_config',arguments:{}}})).json();assert.equal(forbidden.error.code,-32602);const argumentsError=await (await mcp(read.token,{jsonrpc:'2.0',id:13,method:'tools/call',params:{name:'read_numbers',arguments:{account:'foreign'}}})).json();assert.equal(argumentsError.error.code,-32602);

 const writeCall=(args)=>mcp(write.token,{jsonrpc:'2.0',id:20,method:'tools/call',params:{name:'create_site',arguments:args}});
 const args={name:'MCP site',number:'+12145550509',reference:'mcp-create-1'};
 const made=await (await writeCall(args)).json();assert.equal(made.result.isError,false,JSON.stringify(made));
 const replay=await (await writeCall({...args})).json();assert.deepEqual(replay.result.structuredContent,made.result.structuredContent);
 const conflict=await (await writeCall({...args,name:'Changed'})).json();assert.equal(conflict.result.isError,true);
 const injected=await (await writeCall({...args,account:'foreign'})).json();assert.equal(injected.error.code,-32602);
 const readDenied=await (await mcp(read.token,{jsonrpc:'2.0',id:21,method:'tools/call',params:{name:'create_site',arguments:args}})).json();assert.equal(readDenied.error.code,-32602);
 const registered=await (await bearer(read.token,'/api/v1/numbers')).json();assert.equal(registered.filter(row=>row.number===args.number).length,1);assert.equal(registered.find(row=>row.number===args.number).quarantined,1);
 const routeArgs={site:made.result.structuredContent.data.id,reference:'mcp-routes-1',routes:[{label:'Fallback',destination:'+12145550510'}]};
 const routeCall=(input)=>mcp(write.token,{jsonrpc:'2.0',id:22,method:'tools/call',params:{name:'replace_site_routes',arguments:input}});
 assert.equal((await (await routeCall(routeArgs)).json()).result.isError,false);
 assert.equal((await (await routeCall({...routeArgs,reference:'foreign-route',site:'foreign'})).json()).result.isError,true);
 const restReplay=await bearer(write.token,'/api/v1/sites',args);assert.equal(restReplay.status,201);assert.deepEqual(await restReplay.json(),made.result.structuredContent.data);
 const writeTools=await (await mcp(write.token,{jsonrpc:'2.0',id:23,method:'tools/list'})).json();assert.ok(writeTools.result.tools.some(tool=>tool.name==='replace_site_routes'&&tool.annotations.destructiveHint));
 assert.equal((await mcp(read.token,{jsonrpc:'2.0',method:'notifications/initialized'})).status,202);
 assert.equal((await mcp(read.token,{jsonrpc:'2.0',id:4,method:'ping'},{Origin:'https://attacker.example.test'})).status,403);assert.equal((await mcp(read.token,{jsonrpc:'2.0',id:5,method:'ping'},{'MCP-Protocol-Version':'2026-07-28'})).status,400);assert.equal((await mcp(read.token,{jsonrpc:'2.0',id:6,method:'ping'},{Accept:'application/json'})).status,406);
 assert.equal((await fetch(origin+'/mcp',{headers:{Authorization:'Bearer '+read.token}})).status,405);

 const openStream=()=>fetch(origin+'/mcp',{headers:{Authorization:'Bearer '+read.token,Accept:'text/event-stream','MCP-Protocol-Version':'2025-11-25'}});
 const stream1=await openStream(),stream2=await openStream();assert.equal(stream1.status,200);assert.match(stream1.headers.get('content-type'),/text\/event-stream/);assert.match(new TextDecoder().decode((await stream1.body.getReader().read()).value),/heartbeat stream/);assert.equal((await openStream()).status,429);await stream2.body.cancel();
 assert.equal((await fetch(origin+'/mcp',{headers:{Authorization:'Bearer '+read.token,Accept:'text/event-stream','Last-Event-ID':'fake'}})).status,400);
 await api('operations/revoke',{id:read.id});assert.equal((await mcp(read.token,{jsonrpc:'2.0',id:7,method:'resources/list'})).status,401);
});
