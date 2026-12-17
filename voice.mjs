import { createHmac, timingSafeEqual } from 'node:crypto';

const inboundPath = '/webhooks/twilio/voice';
const completionPath = '/webhooks/twilio/voice/complete';
const challengePath='/webhooks/twilio/voice/challenge';
const phone = value => /^\+[1-9]\d{7,14}$/.test(value || '');
const callSid = value => /^CA[0-9a-f]{32}$/i.test(value || '');
const xml = value => String(value).replace(/[<>&"']/g, character => ({
  '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;'
})[character]);
const response = content => '<?xml version="1.0" encoding="UTF-8"?><Response>' + content + '</Response>';
const hangup = response('<Hangup/>');

export function initializeVoice(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS voice_numbers (
      site TEXT PRIMARY KEY REFERENCES sites(id), source TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS voice_challenges(sid TEXT PRIMARY KEY,call TEXT NOT NULL REFERENCES calls(id),dial_reply TEXT NOT NULL,result TEXT NOT NULL,reply TEXT);
    CREATE TABLE IF NOT EXISTS carrier_calls (
      sid TEXT PRIMARY KEY, call TEXT UNIQUE REFERENCES calls(id),
      destination TEXT, reply TEXT NOT NULL
    );
  `);
}

export function enableNumber(db, site, source) {
  if(db.prepare("SELECT name FROM sqlite_master WHERE name='telnyx_voice_numbers'").get()&&db.prepare('SELECT site FROM telnyx_voice_numbers WHERE site=?').get(site))throw Error('Remove the Telnyx voice binding before enabling Twilio.');
  if (!source?.trim() || source.length > 200) throw Error('Enter a source label of 1 to 200 characters.');
  if (!db.prepare('SELECT id FROM sites WHERE id=?').get(site)) throw Error('Unknown site.');
  db.prepare(`INSERT INTO voice_numbers VALUES (?, ?) ON CONFLICT(site) DO UPDATE SET source=excluded.source`)
    .run(site, source.trim());
}

export function voiceHandler({ query, run, transaction, arrive, complete, fail, readBody, config,challenge=()=>false,onChallenge=()=>{},sequential,basicProgress,simultaneous,flows }) {
  const { token, sid, base } = config;
  if ([token, sid, base].some(Boolean)) {
    if (!token || !/^AC[0-9a-f]{32}$/i.test(sid || '') || !base) throw Error('Configure all three Twilio voice settings.');
    const url = new URL(base);
    if (url.protocol !== 'https:' || url.origin !== base || url.username || url.password) throw Error('Voice origin must be a bare HTTPS origin.');
  }
  async function signedForm(req, pathname) {
    if (!token) fail('Voice integration is not configured.', 503);
    if (req.url !== pathname) fail('Unexpected webhook URL.', 400);
    if (!/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers['content-type'] || '')) {
      fail('Expected a carrier form.', 415);
    }
    const params = new URLSearchParams(await readBody(req));
    const values = new Map();
    for (const [key, value] of params) {
      if (!values.has(key)) values.set(key, new Set());
      values.get(key).add(value);
    }
    let payload = base + pathname;
    for (const key of [...values.keys()].sort()) {
      for (const value of [...values.get(key)].sort()) payload += key + value;
    }
    const expected = createHmac('sha1', token).update(payload).digest();
    const signature = Buffer.from(String(req.headers['x-twilio-signature'] || ''), 'base64');
    if (signature.length !== expected.length || !timingSafeEqual(signature, expected)) fail('Invalid carrier signature.', 403);
    for (const field of ['SequenceNumber','Timestamp','CallbackSource','CallStatus','CallDuration','CallSid', 'AccountSid', 'To', 'From', 'Digits', 'DialCallStatus', 'DialCallDuration','DialCallSid','ParentCallSid','DialBridged','SpeechResult','Confidence','RecordingSid','RecordingUrl','RecordingStatus','RecordingDuration','RecordingChannels']) {
      if (params.getAll(field).length > 1) fail('Ambiguous carrier form.', 400);
    }
    if (params.get('AccountSid') !== sid || !callSid(params.get('CallSid'))) fail('Unexpected carrier account or call.', 403);
    return params;
  }
  return async function handle(req, res, pathname) {
    const attempt=/^\/webhooks\/twilio\/voice\/(attempt|screen|accept|record-consent|recording|menu|leg-status|basic-leg-status|sim-screen|sim-finish|flow-next|flow-input|flow-consent|flow-record-finish|flow-recording|flow-screen|flow-dial)\/([a-f0-9-]{36})$/.exec(pathname);
    if (pathname !== inboundPath && pathname !== completionPath && pathname!==challengePath&&pathname!=='/webhooks/twilio/voice/status'&&!attempt) return false;
    if (req.method !== 'POST') fail('Method not allowed.', 405);
    const params = await signedForm(req, pathname);
    const providerId = params.get('CallSid');
    const reply = transaction(() => {
      if(pathname==='/webhooks/twilio/voice/status'&&flows?.has(providerId))return flows.status(params);
      if(attempt?.[1].startsWith('flow-'))return flows.callback(attempt[1].slice(5),attempt[2],params);
      if(pathname==='/webhooks/twilio/voice/status'&&simultaneous?.has(providerId))return simultaneous.status(params);
      if(attempt?.[1]==='sim-screen')return simultaneous.screen(attempt[2],params);if(attempt?.[1]==='sim-finish')return simultaneous.finish(attempt[2],params);
      if(pathname==='/webhooks/twilio/voice/status'){if(!sequential)fail('Carrier executor unavailable.',503);return sequential.status(params);}
      if(attempt?.[1]==='basic-leg-status'){if(!basicProgress)fail('Basic carrier progress unavailable.',503);basicProgress.receive(attempt[2],params);return response('');}
      if(attempt){if(!sequential)fail('Carrier route executor is unavailable.',503);return attempt[1]==='leg-status'?sequential.legStatus(attempt[2],params):attempt[1]==='menu'?sequential.menu(attempt[2],params):attempt[1]==='attempt'?sequential.finish(attempt[2],params):attempt[1]==='record-consent'?sequential.consent(attempt[2],params):attempt[1]==='recording'?sequential.recording(attempt[2],params):sequential.screen(attempt[2],params,attempt[1]==='accept');}
      const [known] = query(`SELECT cc.*, s.account FROM carrier_calls cc
        LEFT JOIN calls c ON c.id=cc.call LEFT JOIN sites s ON s.id=c.site WHERE cc.sid=?`, providerId);
      if(pathname===challengePath){const pending=query('SELECT * FROM voice_challenges WHERE sid=?',providerId)[0];if(!known?.call||!pending)fail('Unknown caller challenge.',404);if(pending.reply)return pending.reply;const passed=params.get('Digits')==='1',reply=passed?pending.dial_reply:hangup;onChallenge(known.account,known.call,passed?'passed':'blocked');run('UPDATE voice_challenges SET result=?,reply=? WHERE sid=?',passed?'passed':'blocked',reply,providerId);return reply;}
      if (pathname === completionPath) {
        if(flows?.has(providerId)||simultaneous?.has(providerId)||sequential?.has(providerId))fail('Use the signed per-attempt callback for this route.',409);
        if (!known?.call || !known.destination) fail('Unknown dial attempt.', 404);
        const state = params.get('DialCallStatus');
        if (!['completed', 'busy', 'no-answer', 'failed', 'canceled'].includes(state)) fail('Unexpected dial status.', 400);
        const rawDuration = params.get('DialCallDuration');
        if (state === 'completed' && !/^\d{1,5}$/.test(rawDuration || '')) fail('Missing or invalid dial duration.', 400);
        complete(known.call, { outcome: state === 'completed' ? 'answered' : 'missed', duration: state === 'completed' ? Number(rawDuration) : 0 }, known.account);
        return hangup;
      }
      if (known) return known.reply;
      const to = params.get('To');
      if (!phone(to)) fail('Invalid tracking number.', 400);
      const [site] = query(`SELECT s.id, s.account, v.source FROM sites s JOIN voice_numbers v ON v.site=s.id WHERE s.number=?`, to);
      if (!site) return hangup;
      const call = arrive(site, site.source, true, {caller:params.get('From')});
      const flowAnswer=call.destination?flows?.start(providerId,site,call,params,base):null;
      const ringAllAnswer=flowAnswer??(call.destination?simultaneous?.start(providerId,site,call,params,base):null);
      const sequentialAnswer=ringAllAnswer??(call.destination?sequential?.start(providerId,site,call,params,base):null);
      const basicToken=call.destination&&!sequentialAnswer?basicProgress?.start(providerId,site,call):null;
      const progress=basicToken?' statusCallback="'+xml(base+'/webhooks/twilio/voice/basic-leg-status/'+basicToken)+'" statusCallbackMethod="POST" statusCallbackEvent="initiated ringing answered completed"':'';
      const dialAnswer = sequentialAnswer??(call.destination
        ? response('<Dial answerOnBridge="true" method="POST" timeout="25" action="' +
          xml(base + completionPath) + '"><Number'+progress+'>' + xml(call.destination) + '</Number></Dial>')
        : response('<Say>This number has no available destination.</Say><Hangup/>'));
      const protectedCall=call.destination&&(flowAnswer||!sequentialAnswer||/<(Dial|Gather)\b/.test(sequentialAnswer))&&challenge(site.account,site.id),answer=protectedCall?response('<Gather numDigits="1" timeout="8" actionOnEmptyResult="true" method="POST" action="'+xml(base+challengePath)+'"><Say>Please press one to connect your call.</Say></Gather><Hangup/>'):dialAnswer;
      if(protectedCall){run("INSERT INTO voice_challenges VALUES (?,?,?,'pending',NULL)",providerId,call.id,dialAnswer);onChallenge(site.account,call.id,'pending');}
      run('INSERT INTO carrier_calls VALUES (?, ?, ?, ?)', providerId, call.id, call.destination, answer);
      return answer;
    });
    res.writeHead(200, { 'Content-Type': 'text/xml; charset=utf-8' });
    res.end(reply);
    return true;
  };
}
