import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { delivery } from './delivery.mjs';
import { commerce } from './commerce.mjs';
import {trackingPixels} from './pixels.mjs';
function setup() {
  const db=new DatabaseSync(':memory:');
  db.exec("PRAGMA foreign_keys=ON; CREATE TABLE accounts(id TEXT PRIMARY KEY); INSERT INTO accounts VALUES ('a'),('b')");
  const query=(sql,...args)=>db.prepare(sql).all(...args);
  const run=(sql,...args)=>db.prepare(sql).run(...args);
  const fail=(message,status=400)=>{throw Object.assign(Error(message),{status});};
  const required=(value,label)=>{if(typeof value!=='string'||!value.trim()) fail('Invalid '+label);return value.trim();};
  const whole=(value,max)=>{if(!Number.isSafeInteger(value)||value<0||value>max) fail('Invalid amount');return value;};
  const transaction=fn=>{db.exec('BEGIN IMMEDIATE');try{const value=fn();db.exec('COMMIT');return value;}catch(error){db.exec('ROLLBACK');throw error;}};
  let date=new Date('2026-11-23T00:00:00Z');
  const now=()=>date.toISOString();
  return {db,helpers:{query,run,fail,required,whole,transaction,now},advance:()=>{date=new Date(date.valueOf()+7200000);}};
}

test('saved partner logins are encrypted, account scoped and constrained to destination hosts',async()=>{
  const {db,helpers}=setup();
  try{
    const sent=[];
    const queue=delivery(db,helpers,{key:'b'.repeat(64),enabled:'true',hosts:'buyer.example.test',fetch:async(url,options)=>{sent.push({url,headers:options.headers});return {ok:true,status:200};}});
    const owner={account:'a',role:'owner'};
    const login=queue.write(owner,'credential',{name:'Buyer login',kind:'bearer',hosts:'buyer.example.test',secret:'private-token'});
    assert.equal(JSON.stringify(queue.read('a')).includes('private-token'),false);
    assert.equal(helpers.query('SELECT secret FROM saved_credentials')[0].secret.includes('private-token'),false);
    assert.equal(queue.read('b').credentials.length,0);
    assert.throws(()=>queue.write({account:'b',role:'owner'},'credential',{id:login.id,name:'Hijack',kind:'bearer',hosts:'buyer.example.test',secret:'x'}));
    assert.throws(()=>queue.write({account:'a',role:'operator'},'credential',{name:'No access'}));
    queue.write(owner,'connection',{provider:'lead-delivery',mode:'native',endpoint:'https://buyer.example.test/lead',enabled:true,secret:JSON.stringify({login:login.id})});
    queue.enqueue('a','lead-delivery','lead-1',{lead:{email:'lead@example.test'}});
    assert.equal((await queue.dispatch()).sent,1);
    assert.equal(sent[0].headers.Authorization,'Bearer private-token');
    queue.write(owner,'credential',{id:login.id,name:'Buyer login',kind:'bearer',hosts:'other.example.test'});
    queue.enqueue('a','lead-delivery','lead-2',{lead:{email:'another@example.test'}});
    assert.equal((await queue.dispatch()).sent,0);
    assert.equal(sent.length,1);
    assert.match(queue.read('a').jobs.find(j=>j.reference==='lead-2').error,/not authorized/);
  }finally{db.close();}
});

test('pixel templates encode values, scope attachments, redact caller data and queue each event once',async()=>{
  const {db,helpers}=setup();
  try{
    db.exec(`CREATE TABLE sites(id TEXT PRIMARY KEY,account TEXT,name TEXT,number TEXT);
      CREATE TABLE calls(id TEXT PRIMARY KEY,site TEXT,duration INTEGER,outcome TEXT);
      CREATE TABLE charges(call TEXT PRIMARY KEY,cents INTEGER);
      CREATE TABLE call_marketing_context(call TEXT PRIMARY KEY,context TEXT);
      INSERT INTO sites VALUES ('s','a','Plumbing & heating','+12145550100'),('foreign','b','Foreign','+12145550101');
      INSERT INTO calls VALUES ('c','s',90,'answered'); INSERT INTO charges VALUES ('c',5000);
      INSERT INTO call_marketing_context VALUES ('c','{"gclid":"click&x=evil"}');`);
    const sent=[];
    const queue=delivery(db,helpers,{enabled:'true',hosts:'tracker.example.test',fetch:async(url,options)=>{sent.push({url,body:options.body});return {ok:true,status:200};}});
    const pixels=trackingPixels(db,{...helpers,deliveries:queue}),owner={account:'a',role:'owner'};
    const pixel=pixels.save(owner,{name:'Conversions',event:'converted',method:'POST',url:'https://tracker.example.test/event?campaign={campaign}',body:'{"click":"{tag:gclid}","revenue":"{revenue}"}',enabled:true,sites:['s']});
    assert.throws(()=>pixels.save(owner,{id:pixel.id,name:'Bad',event:'converted',method:'GET',url:'https://{campaign}.example.test/event',enabled:true,sites:['s']}));
    assert.throws(()=>pixels.save(owner,{name:'Leak',event:'incoming',method:'GET',url:'https://tracker.example.test/?caller={caller}',enabled:true,sites:['s']}));
    assert.throws(()=>pixels.save(owner,{name:'Foreign',event:'incoming',method:'GET',url:'https://tracker.example.test/',enabled:true,sites:['foreign']}));
    assert.equal(pixels.read('b').pixels.length,0);
    pixels.emit('b','c','converted');assert.equal(queue.read('a').jobs.length,0);
    pixels.emit('a','c','converted');pixels.emit('a','c','converted');assert.equal(queue.read('a').jobs.length,1);
    queue.write(owner,'connection',{provider:'pixels',mode:'native',endpoint:'https://tracker.example.test',enabled:true});
    assert.equal((await queue.dispatch()).sent,1);
    assert.equal(new URL(sent[0].url).searchParams.get('campaign'),'Plumbing & heating');
    assert.deepEqual(JSON.parse(sent[0].body),{click:'click&x=evil',revenue:'50.00'});
    assert.equal(sent[0].body.includes('+12145550100'),false);
    helpers.run('UPDATE call_marketing_context SET context=? WHERE call=?',JSON.stringify({gclid:'x'.repeat(500)}),'c');
    pixels.save(owner,{name:'Oversized expansion',event:'incoming',method:'POST',url:'https://tracker.example.test/',body:JSON.stringify({click:'{tag:gclid}'.repeat(300)}),enabled:true,sites:['s']});
    assert.doesNotThrow(()=>pixels.emit('a','c','incoming'));
    assert.equal(pixels.read('a').errors.length,1);
    assert.equal(helpers.query('SELECT cents FROM charges WHERE call=?','c')[0].cents,5000);
    pixels.registerTag(owner,{key:'vertical'});assert.throws(()=>pixels.registerTag(owner,{key:'caller_phone'}));pixels.snapshot('a','c',{vertical:'roofing & x=1',caller_phone:'private'});
    pixels.save(owner,{name:'Custom business fields',event:'converted',method:'POST',url:'https://tracker.example.test/custom',body:'{"vertical":"{tag:vertical}","region":"{caller_region}","payout":"{publisher_payout_cents}"}',enabled:true,sites:['s']});pixels.emit('a','c','converted');assert.equal((await queue.dispatch()).sent,1);assert.deepEqual(JSON.parse(sent.at(-1).body),{vertical:'roofing & x=1',region:'',payout:'0'});assert.equal(sent.at(-1).body.includes('private'),false);

  }finally{db.close();}
});
test('delivery vault redacts secrets and durable retries keep the same idempotency key',async()=>{
  const {db,helpers,advance}=setup();
  try {
    const seen=[];
    let success=false;
    const queue=delivery(db,helpers,{key:'a'.repeat(64),enabled:'true',hosts:'hooks.example.test',
      fetch:async(url,options)=>{seen.push(options.headers);return {status:success?200:503,ok:success};}});
    const owner={account:'a',role:'owner'};
    queue.write(owner,'connection',{provider:'webhook',endpoint:'https://hooks.example.test/events',enabled:true,secret:'private'});
    const encrypted=helpers.query('SELECT secret FROM integration_connections')[0].secret;
    assert.ok(!encrypted.includes('private'));
    const job=queue.enqueue('a','webhook','event-1',{id:1});
    assert.equal(queue.enqueue('a','webhook','event-1',{id:1}).id,job.id);
    assert.throws(()=>queue.enqueue('a','webhook','event-1',{id:2}));
    assert.equal(queue.read('b').jobs.length,0);
    assert.equal(queue.read('a').connections[0].secret,undefined);
    assert.equal((await queue.dispatch()).sent,0);
    assert.equal(queue.read('a').jobs[0].attempts,1);
    assert.equal((await queue.dispatch()).processed,0);
    advance();success=true;
    assert.equal((await queue.dispatch()).sent,1);
    assert.equal(seen[0]['Idempotency-Key'],seen[1]['Idempotency-Key']);
    assert.equal(queue.read('a').jobs[0].state,'delivered');
    assert.equal(queue.read('a').attempts.length,2);
    assert.throws(()=>queue.write({account:'a',role:'viewer'},'cancel',{id:job.id}));
  } finally {db.close();}
});
test('wallet settlement and reservations do not double-credit or overdraw',()=>{
  const {db,helpers}=setup();
  try {
    const shop=commerce(db,helpers);
    const owner={account:'a',role:'owner'};
    const deposit=shop.write(owner,'topup',{reference:'deposit',cents:1000});
    assert.equal(shop.balance('a').available,0);
    shop.settle('receipt',deposit.id);shop.settle('receipt',deposit.id);
    assert.equal(shop.balance('a').available,1000);
    shop.reserve('a','hold',600);shop.reserve('a','hold',600);
    assert.equal(shop.balance('a').available,400);
    assert.throws(()=>shop.recordUsage('a',{reference:'cost',kind:'voice',units:1,cents:500}));
    shop.release('a','hold');
    shop.recordUsage('a',{reference:'cost',kind:'voice',units:1,cents:500});
    shop.recordUsage('a',{reference:'cost',kind:'voice',units:1,cents:500});
    assert.equal(shop.balance('a').available,500);
    assert.throws(()=>shop.write(owner,'topup',{reference:'zero',cents:0}));
  } finally {db.close();}
});

test('password recovery does not reveal users and reset tokens are single-use', async()=>{
  const { recovery }=await import('./recovery.mjs');
  const {db,helpers}=setup();
  try {
    db.exec("CREATE TABLE users(id TEXT PRIMARY KEY,account TEXT,email TEXT,salt TEXT,hash TEXT); CREATE TABLE sessions(user TEXT)");
    helpers.run("INSERT INTO users VALUES ('u','a','user@example.test','old','old')");
    helpers.run("INSERT INTO sessions VALUES ('u')");
    const queued=[];
    const reset=recovery(db,{...helpers,deliveries:{enqueue:(_account,_provider,_reference,payload)=>queued.push(payload)}});
    assert.deepEqual(reset.request('missing@example.test','one'),{requested:true});
    assert.equal(queued.length,0);
    assert.deepEqual(reset.request('user@example.test','two'),{requested:true});
    const token=queued[0].token;
    assert.notEqual(helpers.query('SELECT token FROM password_resets')[0].token,token);
    reset.redeem({token,password:'new-password-long-enough'});
    assert.equal(helpers.query('SELECT * FROM sessions').length,0);
    assert.throws(()=>reset.redeem({token,password:'another-password-long'}));
  } finally {db.close();}
});

test('recording retention tombstones metadata and removes expired audio',async()=>{
  const { lifecycle }=await import('./lifecycle.mjs');
  const {db,helpers}=setup();
  let current='2026-01-01T00:00:00Z';
  try {
    db.exec("CREATE TABLE sites(id TEXT PRIMARY KEY,account TEXT); CREATE TABLE calls(id TEXT PRIMARY KEY,site TEXT); INSERT INTO sites VALUES ('s','a'); INSERT INTO calls VALUES ('c','s')");
    const life=lifecycle(db,{...helpers,now:()=>current,
      invoices:{list:()=>[]},exchange:{list:()=>({invoices:[]})},deliveries:{enqueue:()=>{}}});
    life.write({account:'a',role:'owner'},'retention',{days:30});
    const audio=life.upload('a','c','audio/wav',Buffer.from('RIFF'));
    assert.equal(life.recording('a',audio.id).bytes.length,4);
    life.write({account:'a',role:'owner'},'retention',{days:0});
    current='2029-01-01T00:00:00Z';
    assert.equal(life.run('a').recordingsDeleted,0);
    life.write({account:'a',role:'owner'},'retention',{days:730});
    current='2027-01-01T00:00:00Z';
    assert.equal(life.run('a').recordingsDeleted,0);
    life.write({account:'a',role:'owner'},'retention',{days:30});
    current='2026-02-10T00:00:00Z';
    assert.equal(life.run('a').recordingsDeleted,1);
    assert.throws(()=>life.recording('a',audio.id));
    const tombstone=helpers.query('SELECT bytes,deleted FROM recordings')[0];
    assert.equal(tombstone.bytes,null);
    assert.ok(tombstone.deleted);
    assert.equal(life.run('a').recordingsDeleted,0);
  } finally {db.close();}
});

test('developer key rate limits share SQLite counters and reset by minute without widening scopes',async()=>{
 const {operations}=await import('./operations.mjs');const {db,helpers,advance}=setup();
 try{
  const ops=operations(db,{...helpers,readSites:()=>[],campaigns:()=>[]}),owner={account:'a',role:'owner'},key=ops.write(owner,'key',{scope:'screen'}),req={headers:{authorization:'Bearer '+key.token}};
  for(let i=0;i<600;i++)assert.equal(ops.authorize(req,'screen').account,'a');
  assert.throws(()=>ops.authorize(req,'screen'),error=>error.status===429);
  advance();assert.equal(ops.authorize(req,'screen').scope,'screen');assert.throws(()=>ops.authorize(req,'sites'));
  ops.write(owner,'revoke',{id:key.id});assert.equal(helpers.query('SELECT * FROM developer_rate_windows').length,0);assert.throws(()=>ops.authorize(req,'screen'));
 }finally{db.close();}
});

test('recording login grants reuse encrypted vault auth without query credentials or foreign-host access',()=>{
 const {db,helpers}=setup();try{const vault=delivery(db,helpers,{key:'e'.repeat(64)}),owner={account:'a',role:'owner'},input={name:'Media auth',kind:'basic',hosts:'media.example.test',username:'fixture',secret:'private'},saved=vault.write(owner,'credential',input),first=vault.recordingLogin('a',saved.id,'https://media.example.test/file.mp3');assert.equal(first.url,'https://media.example.test/file.mp3');assert.equal(first.headers.Authorization,'Basic '+Buffer.from('fixture:private').toString('base64'));assert.match(first.fingerprint,/^[a-f0-9]{64}$/);assert.throws(()=>vault.recordingLogin('b',saved.id,first.url));assert.throws(()=>vault.recordingLogin('a',saved.id,'https://foreign.example.test/file.mp3'));
 vault.write(owner,'credential',{...input,id:saved.id,secret:'changed'});assert.notEqual(vault.recordingLogin('a',saved.id,first.url).fingerprint,first.fingerprint);const queryLogin=vault.write(owner,'credential',{name:'Query login',kind:'query',field:'key',hosts:'media.example.test',secret:'private'});assert.throws(()=>vault.recordingLogin('a',queryLogin.id,first.url),/supported/);assert.equal(JSON.stringify(vault.read('a')).includes('private'),false);
 }finally{db.close();}
});
