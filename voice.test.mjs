import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { DatabaseSync } from 'node:sqlite';

test('signed carrier calls preserve routing and qualify only once', async t => {
  const directory = mkdtempSync(join(tmpdir(), 'ringonyx-voice-'));
  const base = 'https://ringonyx.example.test';
  const token = 'test-credential';
  const accountSid = 'AC' + 'a'.repeat(32);
  const env = { ...process.env, NODE_ENV: 'test', PORT: '0', RINGONYX_DB: join(directory, 'voice.sqlite'),
    TWILIO_ACCOUNT_SID: accountSid, TWILIO_AUTH_TOKEN: token, RINGONYX_VOICE_ORIGIN: base, RINGONYX_OPERATOR_KEY: 'test' };
  const child = spawn(process.execPath, ['server.mjs'], { env });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const exited = once(child, 'exit');
      child.kill();
      await exited;
    }
    rmSync(directory, { recursive: true, force: true });
  });
  const [message] = await once(child.stdout, 'data', { signal: AbortSignal.timeout(10000) });
  const origin = message.toString().trim().split(' ').at(-1);
  async function api(path, body, expected = body ? 201 : 200) {
    const result = await fetch(origin + '/api/' + path, { method: body ? 'POST' : 'GET',
      headers: { 'X-Ringonyx-Operator': 'test' }, body: body && JSON.stringify(body) });
    assert.equal(result.status, expected);
    return result.json();
  }
  const number = '+16025550100';
  const site = await api('sites', { name: 'Phoenix', number });
  const first = await api('renters', { name: 'First', destination: '+16025550101' });
  const second = await api('renters', { name: 'Second', destination: '+16025550102' });
  const assign = renter => api('assignments', { site: site.id, renter: renter.id, rate: 4500, minimum: 90 });
  await assign(first);
  const bind = spawnSync(process.execPath, ['server.mjs', '--enable-voice', site.id, 'Google Ads'], { env, encoding: 'utf8' });
  assert.equal(bind.status, 0, bind.stderr);
  const voice = '/webhooks/twilio/voice';
  const fields = { CallSid: 'CA' + '1'.repeat(32), AccountSid: accountSid, To: number };
  async function callback(path, values, valid = true, expected = 200) {
    const payload = base + path + Object.keys(values).sort().map(key => key + values[key]).join('');
    const signature = createHmac('sha1', token).update(payload).digest('base64');
    const result = await fetch(origin + path, { method: 'POST', headers: { 'X-Twilio-Signature': valid ? signature : 'invalid' },
      body: new URLSearchParams(values) });
    assert.equal(result.status, expected);
    return result.text();
  }
  await callback(voice, fields, false, 403);
  const answer = await callback(voice, fields);
  assert.match(answer, /<Number>\+16025550101<\/Number>/);
  await assign(second);
  assert.equal(await callback(voice, fields), answer);
  const [call] = await api('calls');
  await api('calls/' + call.id + '/complete', { duration: 95, outcome: 'answered' }, 404);
  const completion = { ...fields, DialCallStatus: 'completed', DialCallDuration: '95' };
  await callback(voice + '/complete', completion);
  await callback(voice + '/complete', completion);
  const [charged] = await api('calls');
  assert.equal(charged.cents, 4500);
  assert.equal(charged.source, 'Google Ads');
  assert.equal(charged.renter_name, 'First');
  await api('application/blocked-list',{name:'Live DNC',phones:'6025550199',operation:'block'},200);
  const blockedFields={...fields,CallSid:'CA'+'2'.repeat(32),From:'+16025550199'};const blockedReply=await callback(voice,blockedFields);assert.doesNotMatch(blockedReply,/<Dial/);const blocked=(await api('calls')).find(c=>c.caller_number==='+16025550199');assert.equal(blocked.outcome,'blocked');assert.equal(blocked.cents,0);assert.equal(await callback(voice,blockedFields),blockedReply);
  await api('call-protection',{enabled:true,threshold:1,window:3600},200);
  const failedChallenge={...fields,CallSid:'CA'+'3'.repeat(32),From:'+16025550198'};assert.match(await callback(voice,failedChallenge),/<Gather/);const rejected=await callback(voice+'/challenge',{...failedChallenge,Digits:'0'});assert.doesNotMatch(rejected,/<Dial/);assert.equal(await callback(voice+'/challenge',{...failedChallenge,Digits:'1'}),rejected);assert.equal((await api('calls')).find(c=>c.caller_number===failedChallenge.From).outcome,'blocked');
  const passedChallenge={...fields,CallSid:'CA'+'4'.repeat(32),From:'+16025550197'};assert.match(await callback(voice,passedChallenge),/<Gather/);const passed=await callback(voice+'/challenge',{...passedChallenge,Digits:'1'});assert.match(passed,/<Number>\+16025550102<\/Number>/);assert.equal(await callback(voice+'/challenge',{...passedChallenge,Digits:'1'}),passed);await callback(voice+'/complete',{...passedChallenge,DialCallStatus:'completed',DialCallDuration:'95'});const successful=(await api('calls')).find(c=>c.caller_number===passedChallenge.From);assert.equal(successful.protection_result,'passed');assert.equal(successful.cents,4500);
  const buyerInput={reference:'live-buyer',kind:'buyer',name:'Buyer number',business:'Buyer office',destination:'+16025550201',number:'+16025550200',rate:6000,minimum:60,duplicateDays:30,invoiceCycle:'weekly',region:'AZ',budget:6000,targetConfig:{allDay:true},cap:100,concurrency:1};
  const buyerProject=await api('application/setup',buyerInput,200);const bindBuyer=spawnSync(process.execPath,['server.mjs','--enable-voice',buyerProject.site,'Buyer source'],{env,encoding:'utf8'});assert.equal(bindBuyer.status,0,bindBuyer.stderr);
  const buyerFields={...fields,To:buyerInput.number,From:'+16025550299',CallSid:'CA'+'5'.repeat(32)};assert.match(await callback(voice,buyerFields),/<Number>\+16025550201<\/Number>/);await callback(voice+'/complete',{...buyerFields,DialCallStatus:'completed',DialCallDuration:'95'});assert.equal((await api('calls')).find(c=>c.caller_number===buyerFields.From).buyer_cents,6000);
  // A repeat caller remains eligible after the budget is spent; a failed challenge frees its slot.
  const buyerRepeat={...buyerFields,CallSid:'CA'+'6'.repeat(32)};assert.match(await callback(voice,buyerRepeat),/<Gather/);await callback(voice+'/challenge',{...buyerRepeat,Digits:'0'});assert.equal((await api('network')).buyers.find(b=>b.id===buyerProject.party).reserved,0);
  const buyerRetry={...buyerFields,CallSid:'CA'+'7'.repeat(32)};assert.match(await callback(voice,buyerRetry),/<Gather/);assert.match(await callback(voice+'/challenge',{...buyerRetry,Digits:'1'}),/<Number>\+16025550201<\/Number>/);await callback(voice+'/complete',{...buyerRetry,DialCallStatus:'completed',DialCallDuration:'95'});assert.equal((await api('network')).buyers.find(b=>b.id===buyerProject.party).spent,6000);
  const check = new DatabaseSync(env.RINGONYX_DB, { readOnly: true });
  assert.equal(check.prepare('SELECT count(*) AS count FROM charges').get().count, 2);
  check.close();
});
