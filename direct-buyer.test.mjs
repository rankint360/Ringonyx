import {test} from 'node:test';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {once} from 'node:events';import {reportRows,metrics} from './public/reporting-model.js';
test('registered buyer calls reserve budgets, settle once, deduplicate repeat callers and reach invoices without duplicated reports',async t=>{
 const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,NODE_ENV:'test',PORT:'0',RINGONYX_DB:':memory:',RINGONYX_OPERATOR_KEY:'buyer-test'}});let errors='';child.stderr.on('data',v=>errors+=v);t.after(async()=>{if(child.exitCode===null){const done=once(child,'exit');child.kill();await done;}});const [startup]=await once(child.stdout,'data',{signal:AbortSignal.timeout(10000)}),origin=startup.toString().trim().split(' ').at(-1);
 const api=async(path,data,status=200)=>{const r=await fetch(origin+'/api/'+path,{method:data?'POST':'GET',headers:{'X-Ringonyx-Operator':'buyer-test'},body:data&&JSON.stringify(data)}),result=await r.json();assert.equal(r.status,status,JSON.stringify(result)+errors);return result;};
 const input={reference:'buyer-one',kind:'buyer',name:'Owned lead site',business:'Buyer office',destination:'+12145550401',number:'+12145550400',rate:5000,minimum:60,duplicateDays:30,invoiceCycle:'weekly',region:'TX',budget:10000,targetConfig:{allDay:true},cap:100,concurrency:2};
 const project=await api('application/setup',input);
 const call=caller=>api('calls',{number:input.number,caller,source:'Owned site'},201);
 const settle=id=>api('calls/'+id+'/complete',{outcome:'answered',duration:90});
 const first=await call('+12145550499');assert.equal(first.destination,input.destination);assert.equal((await api('network')).buyers[0].reserved,5000);
 await api('network/complete',{call:(await api('call-detail?id='+first.id)).direct_network_call,outcome:'answered',seconds:90},409);
 assert.deepEqual(await settle(first.id),{cents:0,buyerCents:5000});assert.deepEqual(await settle(first.id),{cents:0,buyerCents:5000});
 const repeat=await call('+12145550499');assert.equal(repeat.destination,input.destination);assert.equal((await settle(repeat.id)).buyerCents,0);assert.match((await api('call-detail?id='+repeat.id)).buyer_qualification_reason,/Repeat caller/);
 const second=await call('+12145550498');assert.equal((await settle(second.id)).buyerCents,5000);
 const capped=await call('+12145550497');assert.equal(capped.destination,null);
 const free=await call('+12145550499');assert.equal(free.destination,input.destination);assert.equal((await settle(free.id)).buyerCents,0);
 const network=await api('network');assert.equal(network.publishers.length,0);assert.equal(network.buyers[0].spent,10000);assert.equal(network.buyers[0].reserved,0);
 const invoice=await api('network/invoices',{buyer:project.party});assert.equal(invoice.calls,2);assert.equal(invoice.cents,10000);assert.equal((await api('call-detail?id='+first.id)).buyer_invoice,invoice.id);
 const local=await api('calls');assert.equal(metrics(reportRows(local,network.calls,'UTC')).calls,5);assert.equal(metrics(reportRows(local,network.calls,'UTC')).revenue,10000);
});
