import {buyerRouting} from './buyer-routing.mjs';
import {flowVoicemail} from './flow-voicemail.mjs';
import {twilioFlows} from './twilio-flows.mjs';
import {routingBatches} from './routing-batches.mjs';
import {carrierComposition} from './carrier-composition.mjs';
import {telnyxParallel} from './telnyx-parallel.mjs';
import {twilioSimultaneous} from './twilio-simultaneous.mjs';
import {telnyxFallback} from './telnyx-fallback.mjs';
import {telnyxTargetTerms} from './telnyx-target-terms.mjs';
import {twilioBasicProgress} from './twilio-basic-progress.mjs';
import {ruleAuctions} from './rule-auctions.mjs';
import {carrierPrompts} from './carrier-prompts.mjs';
import {flowExperiments} from './flow-experiments.mjs';
import {remoteRiskFeed} from './remote-risk-feed.mjs';
import {telnyxLegEvents} from './telnyx-leg-events.mjs';
import {rtbReport} from './rtb-report.mjs';
import {merchantEvidenceFiles} from './merchant-evidence-files.mjs';
import {merchantDisputes} from './merchant-disputes.mjs';
import {aiInsights} from './ai-insights.mjs';
import {merchantOAuth} from './merchant-oauth.mjs';
import {adAdjustments} from './ad-adjustments.mjs';
import {twilioLegEvents} from './twilio-leg-events.mjs';
import {messageTranscoding} from './message-transcoding.mjs';
import {recordingImports} from './recording-imports.mjs';
import {attachmentForwarding} from './attachment-forwarding.mjs';
import {messageUploads} from './message-uploads.mjs';
import {hubspotCallLog} from './hubspot-call-log.mjs';
import {twilioRecordings} from './twilio-recordings.mjs';
import {crmDelivery} from './crm-delivery.mjs';
import {adConversions,carrierAdIdentity} from './ad-conversions.mjs';
import {twilioSequential} from './twilio-sequential.mjs';
import {platformRiskFeed} from './platform-risk-feed.mjs';
import {riskProvider} from './risk-provider.mjs';
import {releaseBatches} from './release-batches.mjs';
import {walletAutocharge} from './wallet-autocharge.mjs';
import {merchantPayments} from './merchant-payments.mjs';
import {portOut} from './port-out.mjs';
import {portEnrollment} from './port-enrollment.mjs';
import {portSubmission} from './port-submission.mjs';
import {streamCSV} from './csv-stream.mjs';
import {portEligibility} from './port-eligibility.mjs';
import {messageMedia} from './message-media.mjs';
import {outboundMessaging} from './outbound-messaging.mjs';
import {stripePlans} from './stripe-plans.mjs';
import {numberBilling} from './number-billing.mjs';
import {portWorkbench} from './port-workbench.mjs';
import {telnyxNumbers} from './telnyx-numbers.mjs';
import {reportPaging} from './report-paging.mjs';
import {stripeWallet} from './stripe-wallet.mjs';
import {telnyxVoice} from './telnyx-voice.mjs';
import {customerNotifications} from './customer-notifications.mjs';
import {migrationWorkbench} from './migration-workbench.mjs';
import {auditLog} from './audit-log.mjs';
import {buyerConnections} from './buyer-connections.mjs';
import {telnyxMessaging} from './telnyx-messaging.mjs';
import {customerSchedules} from './customer-schedules.mjs';
import {routingRules} from './routing-rules.mjs';
import { accountAccess, initializeAccounts, provision } from './accounts.mjs';
import { management } from './management.mjs';
import { hostRouting } from './host-routing.mjs';
import { commerce } from './commerce.mjs';
import { delivery } from './delivery.mjs';
import { lifecycle } from './lifecycle.mjs';
import { routingPolicies } from './routing-policy.mjs';
import { routingWorkbench } from './routing-workbench.mjs';
import { trackingPixels } from './pixels.mjs';
import {callImport} from './call-import.mjs';
import {flows} from './flows.mjs';
import {emailAlerts} from './alerts.mjs';
import {screening} from './screening.mjs';
import {application} from './application.mjs';
import {workspaceRoles} from './roles.mjs';
import {financeWorkbench} from './finance-workbench.mjs';
import {phoneApp} from './phone-app.mjs';
import {branding} from './branding.mjs';
import {httpMCP,mcpVersions} from './http-mcp.mjs';
const mcpStreams=new Map();
import {callProtection} from './call-protection.mjs';
import { recovery } from './recovery.mjs';
import { registration } from './registration.mjs';
import { numberWorkflows } from './number-workflows.mjs';
import { intelligence } from './intelligence.mjs';
import { auctions } from './auctions.mjs';
import { billing, initializeBilling } from './billing.mjs';
import { network } from './network.mjs';
import { webLeads } from './leads.mjs';
import { analytics } from './analytics.mjs';
import { operations, csvExport } from './operations.mjs';
import { routing } from './routing.mjs';
import { attribution } from './attribution.mjs';
import { communications } from './communications.mjs';
import { enableNumber, initializeVoice, voiceHandler } from './voice.mjs';
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { randomUUID, createHmac, timingSafeEqual } from 'node:crypto';
import { readFileSync, mkdirSync, writeFileSync, unlinkSync } from 'node:fs';
import { StringDecoder } from 'node:string_decoder';
import { setTimeout as pause } from 'node:timers/promises';

const path = process.env.RINGONYX_DB || 'data/ringonyx.sqlite';
if (process.argv[2] === '--backup') {
  const destination = process.argv[3];
  if (!destination) throw Error('Provide a new backup path.');
  const source = new DatabaseSync(path, { readOnly: true });
  try {
    writeFileSync(destination, '', { flag: 'wx', mode: 0o600 });
    try {
      source.prepare('VACUUM INTO ?').run(destination);
    } catch (error) {
      unlinkSync(destination);
      throw error;
    }
  } finally {
    source.close();
  }
  console.log('Backup written.');
  process.exit(0);
}
if (!process.env.RINGONYX_DB) mkdirSync('data', { recursive: true });
const db = new DatabaseSync(path);
db.exec(`
  PRAGMA busy_timeout = 5000;
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS sites (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, number TEXT UNIQUE NOT NULL
  );
  CREATE TABLE IF NOT EXISTS renters (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, destination TEXT NOT NULL,
    portal TEXT UNIQUE NOT NULL
  );
  CREATE TABLE IF NOT EXISTS assignments (
    id TEXT PRIMARY KEY, site TEXT REFERENCES sites(id), renter TEXT REFERENCES renters(id),
    rate INTEGER NOT NULL, minimum INTEGER NOT NULL, started TEXT NOT NULL, ended TEXT
  );
  CREATE UNIQUE INDEX IF NOT EXISTS active_assignment ON assignments(site) WHERE ended IS NULL;
  CREATE TABLE IF NOT EXISTS calls (
    id TEXT PRIMARY KEY, site TEXT REFERENCES sites(id), assignment TEXT REFERENCES assignments(id),
    source TEXT NOT NULL, created TEXT NOT NULL, duration INTEGER, outcome TEXT
  );
  CREATE TABLE IF NOT EXISTS charges (
    call TEXT PRIMARY KEY REFERENCES calls(id), cents INTEGER NOT NULL
  );
    CREATE TABLE IF NOT EXISTS call_completion_times (call TEXT PRIMARY KEY REFERENCES calls(id), created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS call_context (
      call TEXT PRIMARY KEY REFERENCES calls(id), caller TEXT NOT NULL, zip TEXT NOT NULL
    );
`);
initializeAccounts(db);
initializeBilling(db);
initializeVoice(db);
if (process.argv[2] === '--enable-voice') {
  enableNumber(db, process.argv[3], process.argv[4]);
  db.close();
  process.exit(0);
}
if (process.argv[2] === '--provision') {
  const [email, role, mode, value] = process.argv.slice(3);
  if (!value || !['--new', '--account'].includes(mode)) throw Error('Usage: --provision EMAIL ROLE (--new NAME | --account ID)');
  const password = readFileSync(0, 'utf8').replace(/\r?\n$/, '');
  console.log('Workspace ID: ' + provision(db, { email, password, role, [mode === '--new' ? 'name' : 'account']: value }));
  db.close();
  process.exit(0);
}
const production = process.env.NODE_ENV === 'production';
const access = accountAccess(db, { secure: production });
const adminEmail = process.env.RINGONYX_ADMIN_EMAIL?.trim().toLowerCase();
const adminHost = process.env.RINGONYX_ADMIN_HOST?.trim().toLowerCase();
const adminPaths = new Set(['/call-log.js','/flow-experiments.js','/message-uploads.js','/crm-delivery.js','/ad-conversions.js','/ai-insights.js','/platform-risk.js','/admin', '/api/admin', '/api/session', '/api/public-brand', '/api/login', '/api/logout', '/app.js', '/console.js', '/manage.js', '/tools.js', '/workbench.js', '/integration-workbench.js', '/diagnostics.js', '/call-import.js', '/flows.js', '/alerts.js', '/screening.js', '/application.js', '/reporting.js', '/reporting-model.js', '/report-charts.js', '/role-model.js', '/financial-pages.js', '/operations-pages.js', '/phone-app.js', '/branding.js', '/developers.js', '/routing-rules.js', '/billing-schedules.js', '/buyer-connections.js', '/migration.js', '/customer-notifications.js', '/telephony.js', '/wallet-checkout.js', '/native-numbers.js', '/port-workbench.js', '/plan-checkout.js','/merchant-payments.js','/wallet-card.js', '/outbound-messaging.js', '/message-media.js', '/manifest.webmanifest', '/dates.js', '/console.css',
  '/style.css', '/brand.css', '/ringonyx-mark.svg', '/brand/favicons/favicon-32.png', '/brand/favicons/favicon-180.png']);
const isAdmin = user => Boolean(adminEmail && user?.email === adminEmail && user.role === 'owner' && !user.renter);
db.exec(`
  CREATE TABLE IF NOT EXISTS platform_review (account TEXT PRIMARY KEY REFERENCES accounts(id), state TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS platform_disabled_users (user TEXT PRIMARY KEY REFERENCES users(id));
  CREATE TABLE IF NOT EXISTS platform_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
`);
const localKey = production ? undefined : process.env.RINGONYX_OPERATOR_KEY;
const now = () => new Date().toISOString();
const routes = {
  sites: `SELECT s.id, s.name, s.number, v.source AS voice_source
    FROM sites s LEFT JOIN voice_numbers v ON v.site=s.id WHERE s.account=? ORDER BY s.name`,
  renters: 'SELECT id, name, destination, portal FROM renters WHERE account=? ORDER BY name',
  assignments: 'SELECT a.* FROM assignments a JOIN sites s ON s.id=a.site WHERE s.account=? ORDER BY a.started DESC',
  calls: `SELECT c.*, s.name AS site_name,s.number AS site_number, r.name AS renter_name,(SELECT COUNT(*) FROM booking_charges b WHERE b.call=c.id) AS bookings,
    COALESCE(ch.cents, 0) AS cents, a.minimum AS qualification_minimum, a.rate AS agreed_rate,
    il.invoice, (cc.sid IS NOT NULL OR tv.call IS NOT NULL) AS carrier,CASE WHEN tv.call IS NOT NULL THEN 'telnyx' WHEN cc.sid IS NOT NULL THEN 'twilio' END AS carrier_provider, ca.campaign, ca.number AS tracking_number,
    sr.destination AS simulated_destination, sr.menu_status AS simulated_menu_status, sr.steps AS routing_steps,
    cx.caller AS caller_number,cx.zip AS caller_zip,ci.source AS imported_from,ci.external_id AS imported_reference,ci.revenue AS historical_revenue,
    rc.state AS caller_state,cp.result AS protection_result,COALESCE(qa.reason,CASE WHEN cp.result='blocked' THEN 'Caller did not pass the press-1 filter.' END) AS qualification_reason,qa.duplicate_of,an.disposition,an.note AS operator_note,an.tags AS operator_tags,
    fe.revision AS flow_revision,fe.trace AS flow_trace,fe.terminal AS flow_terminal,gd.decision AS group_decision,rrc.decision AS rule_decision,rrc.revision AS rule_revision,
    nce.minimum AS buyer_minimum,nd.bid AS buyer_agreed_rate,nb.name AS buyer_name,COALESCE(nc.revenue,0) AS buyer_cents,nc.id AS direct_network_call,nli.invoice AS buyer_invoice,nq.reason AS buyer_qualification_reason,
    rd.disclosure AS simulated_disclosure, rd.decision AS simulated_recording_decision
    FROM calls c JOIN sites s ON s.id=c.site
    LEFT JOIN assignments a ON a.id=c.assignment LEFT JOIN renters r ON r.id=a.renter
    LEFT JOIN charges ch ON ch.call=c.id LEFT JOIN invoice_lines il ON il.call=c.id
    LEFT JOIN call_import_entries ci ON ci.call=c.id
    LEFT JOIN carrier_calls cc ON cc.call=c.id LEFT JOIN telnyx_voice_calls tv ON tv.call=c.id
    LEFT JOIN call_attribution ca ON ca.call=c.id LEFT JOIN simulated_routes sr ON sr.call=c.id
    LEFT JOIN call_context cx ON cx.call=c.id
    LEFT JOIN local_network_calls ln ON ln.call=c.id LEFT JOIN network_calls nc ON nc.id=ln.network_call LEFT JOIN buyers nb ON nb.id=nc.buyer LEFT JOIN network_invoice_lines nli ON nli.call=nc.id LEFT JOIN network_qualification nq ON nq.call=nc.id LEFT JOIN network_call_evidence nce ON nce.call=nc.id LEFT JOIN network_decisions nd ON nd.call=nc.id
    LEFT JOIN call_protection_events cp ON cp.call=c.id
    LEFT JOIN call_report_context rc ON rc.call=c.id
    LEFT JOIN call_qualification_evidence qa ON qa.call=c.id LEFT JOIN call_annotations an ON an.call=c.id
    LEFT JOIN flow_evidence fe ON fe.call=c.id LEFT JOIN routing_rule_calls rrc ON rrc.call=c.id LEFT JOIN group_call_details gd ON gd.call=c.id
    LEFT JOIN simulated_recording_decisions rd ON rd.call=c.id`
};
const query = (sql, ...args) => db.prepare(sql).all(...args);
const run = (sql, ...args) => db.prepare(sql).run(...args);
let transactionDepth = 0;
function transaction(action) {
  const nested=transactionDepth>0;
  const savepoint='ringonyx_'+transactionDepth;
  db.exec(nested ? 'SAVEPOINT '+savepoint : 'BEGIN IMMEDIATE');
  transactionDepth++;
  try {
    const result = action();
    db.exec(nested ? 'RELEASE SAVEPOINT '+savepoint : 'COMMIT');
    return result;
  } catch (error) {
    db.exec(nested ? 'ROLLBACK TO SAVEPOINT '+savepoint : 'ROLLBACK');
    if (nested) db.exec('RELEASE SAVEPOINT '+savepoint);
    throw error;
  } finally {
    transactionDepth--;
  }
}
function fail(message, status = 400) {
  throw Object.assign(new Error(message), { status });
}
function required(value, label) {
  if (typeof value !== 'string' || !value.trim() || value.length > 200) fail('Invalid ' + label);
  return value.trim();
}
function phone(value) {
  if (typeof value !== 'string' || !/^\+[1-9]\d{7,14}$/.test(value)) fail('Use a phone number in international format');
  return value;
}
function whole(value, max) {
  if (!Number.isSafeInteger(value) || value < 0 || value > max) fail('Numeric value out of range');
  return value;
}
function billingPeriod(value) {
  if (typeof value !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) fail('Enter a billing month in YYYY-MM format.');
  return value;
}
async function readBody(req,maximum=16384) {
  const decoder = new StringDecoder('utf8');
  let bytes = 0;
  let input = '';
  for await (const part of req.iterator({ destroyOnReturn: false })) {
    bytes += part.length;
    if (bytes > maximum) {
      req.resume();
      fail('Request too large', 413);
    }
    input += decoder.write(part);
  }
  return input + decoder.end();
}
async function body(req,maximum=16384) {
  const input = await readBody(req,maximum);
  let data;
  try { data = JSON.parse(input); } catch { fail('Invalid JSON'); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) fail('Expected a JSON object');
  return data;
}
async function readBodyBytes(req,maximum){
  const chunks=[];let size=0;
  for await(const part of req.iterator({destroyOnReturn:false})){
    size+=part.length;if(size>maximum){req.resume();fail('Upload is too large.',413);}chunks.push(part);
  }
  return Buffer.concat(chunks);
}
function addSite(account, data) {
  shop.check(account, 'sites');
  const number = phone(data.number);
  const name = required(data.name, 'site name');
  if (query('SELECT id FROM sites WHERE number=?', number).length || tracking.contains(number)) fail('Number already assigned', 409);
  const id = randomUUID();
  run('INSERT INTO sites (id, name, number, account) VALUES (?, ?, ?, ?)', id, name, number, account);
  return { id };
}
function write(entity, data, account) {
  const id = randomUUID();
  if (entity === 'sites') return transaction(() => addSite(account, data));
  if (entity === 'renters') {
    shop.check(account, 'partners');
    run('INSERT INTO renters (id, name, destination, portal, account) VALUES (?, ?, ?, ?, ?)', id, required(data.name, 'renter name'), phone(data.destination), randomUUID(), account);
    return { id };
  }
  if (entity === 'assignments') {
    const site = required(data.site, 'site');
    const renter = required(data.renter, 'renter');
    if (!query('SELECT id FROM sites WHERE id=? AND account=?', site, account).length ||
        !query('SELECT id FROM renters WHERE id=? AND account=?', renter, account).length) fail('Unknown site or renter', 404);
    const rate = whole(data.rate, 1000000);
    if (query("SELECT party FROM customer_states WHERE account=? AND kind='renter' AND party=? AND state<>'active'", account, renter).length) {
      fail('Activate the renter before assigning calls.', 409);
    }
    const minimum = whole(data.minimum, 86400);
    const at = now();
    return transaction(() => {
      run('UPDATE assignments SET ended=? WHERE site=? AND ended IS NULL', at, site);
      run('INSERT INTO assignments VALUES (?, ?, ?, ?, ?, ?, NULL)', id, site, renter, rate, minimum, at);
      return { id };
    });
  }
  if (entity === 'calls') {
    const number = phone(data.number);
    return transaction(() => {
      const match = tracking.resolve(account, number);
      if (match) {
        const call = simulate(match, match.source ?? 'Unattributed', account, data);
        tracking.snapshot(call.id, number, match);
        pixels.emit(account,call.id,'incoming');
        return call;
      }
      const [site] = query('SELECT id FROM sites WHERE number=? AND account=?', number, account);
      if (!site) fail('Unknown tracking number', 404);
      const call=simulate(site, required(data.source, 'source'), account, data);
      pixels.emit(account,call.id,'incoming');return call;
    });
  }
  fail('Unknown endpoint', 404);
}
function reserveDirectBuyer(account,site,call,destination,context){
  if(!destination||query('SELECT id FROM assignments WHERE site=? AND ended IS NULL',site).length)return null;const project=query("SELECT p.party,b.destination,i.input FROM setup_projects p JOIN buyers b ON b.id=p.party LEFT JOIN setup_project_inputs i ON i.project=p.id WHERE p.site=? AND p.account=? AND p.kind='buyer' ORDER BY p.created DESC LIMIT 1",site,account)[0];if(!project)return null;const backup=project.input?JSON.parse(project.input).backup:'';if(destination!==project.destination&&destination!==backup)return null;
  const reservation=exchange.direct(account,{site,buyer:project.party,reference:'tracking:'+call,caller:context.caller||''});run('INSERT INTO local_network_calls VALUES (?,?)',call,reservation.id);return reservation;
}
function simulate(site, source, account, data, carrierPlan=null) {
  if (query('SELECT site FROM number_management WHERE site=? AND quarantined=1',site.id).length) {
    fail('This tracking number is quarantined.',409);
  }
  const decision=previewRouting(account,site.id,{...data,source});
  let destination = decision.next?.destination ?? null;
  const [assignment] = destination ? query(`SELECT a.id FROM assignments a JOIN renters r ON r.id=a.renter
    WHERE a.site=? AND a.ended IS NULL AND (?=1 OR r.destination=?)`, site.id,Number(carrierPlan?.retainRenter===true), destination) : [];
  const id = randomUUID();
  run('INSERT INTO calls VALUES (?, ?, ?, ?, ?, NULL, ?)', id, site.id, assignment?.id ?? null,
    source, now(), destination ? 'pending' : decision.menuStatus?.startsWith('blocked-')?'blocked':'unrouted');
  const direct=reserveDirectBuyer(account,site.id,id,destination,data);if(direct&&direct.outcome!=='pending'){destination=null;decision.steps=decision.steps.map(s=>({...s,attempted:true,reason:'Buyer contract capacity, budget or eligibility unavailable'}));decision.next=null;decision.menuStatus='buyer-unavailable';run("UPDATE calls SET outcome='unrouted',assignment=NULL WHERE id=?",id);}
  routingPlans.snapshot(id, decision);rulePlans.snapshot(id,decision,destination);
  flowPlans.snapshot(id,decision);
  if(!destination)alertJobs.event(account,{id:'routing-warning:'+id,type:'workspace.warning',call:{id}});
  workbench.snapshot(account,id,destination,decision);
  run('INSERT INTO call_context VALUES (?,?,?)',id,data.caller ? phone(data.caller):'',typeof data.zip==='string'?data.zip:'');
  applicationJobs.snapshot(id,account,data);pixels.snapshot(account,id,data.tags||{});if(destination)phoneJobs.incoming(account,id);
  const recording = comms.simulateRecording(id, site.id, destination, data.recordingConsent);
  return { id, destination, recording };
}
function prepareTelnyx(site,source,context){
 const composition=carrierPlans.inspect(site.account,site.id,{...context,source});
 const complex=query('SELECT site FROM site_flows WHERE site=? UNION SELECT site FROM site_target_groups WHERE site=? UNION SELECT site FROM site_routing_rules WHERE site=? UNION SELECT site FROM site_menus WHERE site=?',site.id,site.id,site.id,site.id).length;
 if(complex&&(!composition?.supported||composition.mode==='parallel'&&process.env.RINGONYX_TELNYX_SIMULTANEOUS_ENABLED!=='true'||composition.mode==='sequential'&&process.env.RINGONYX_TELNYX_FALLBACK_ENABLED!=='true')||query('SELECT site FROM number_management WHERE site=? AND quarantined=1',site.id).length){const id=randomUUID();run('INSERT INTO calls VALUES (?,?,NULL,?,?,NULL,?)',id,site.id,source,now(),'unrouted');run('INSERT INTO call_context VALUES (?,?,?)',id,context.caller,'');applicationJobs.snapshot(id,site.account,context);routingPlans.snapshot(id,{steps:[],next:null,menuStatus:complex?'carrier-executor-required':'quarantined'});return {id,destination:null};}
 const call=simulate(site,source,site.account,context,composition?.supported?{retainRenter:true}:null);carrierPlans.capture(site.account,site.id,call.id,composition);if(call.destination&&query('SELECT id FROM sites WHERE number=?',call.destination).length){run("UPDATE calls SET outcome='unrouted',assignment=NULL WHERE id=?",call.id);exchange.cancelDirect(site.account,call.id);call.destination=null;}telnyxTerms.capture(site.account,call.id,call.destination);pixels.emit(site.account,call.id,'incoming');return call;
}
function previewRouting(account,site,data){
  const preview=routingPlans.preview(account,site,data.failed??[],data.digit,data.scenario,data.caller);
  if(preview.menuStatus==='blocked-caller')return preview;
  const risk=screeningJobs.route(account,site,data.caller);
  if(risk?.blocked)return {steps:[],next:null,menuStatus:'blocked-screening',screening:risk};
  if(policies.gate(account,site,data).closed){const closed=policies.apply(account,site,preview.steps,data);closed.steps=workbench.apply(account,closed.steps,data);return {...closed,next:closed.steps.find(step=>!step.attempted)||null,menuStatus:'policy-closed'};}
  const rule=rulePlans.forSite(account,site,data);if(rule)return rule;
  const flow=flowPlans.forSite(account,site,data);if(flow)return flow;
  const group=workbench.groupPreview(account,site,data);if(group)return group;
  if(preview.menuStatus==='invalid-digit')return preview;
  preview.steps=workbench.apply(account,preview.steps,data);
  return {...preview,...policies.apply(account,site,preview.steps,data)};
}
function arrive(site, source, live = false, context = {}) {
  const account=site.account||query('SELECT account FROM sites WHERE id=?',site.id)[0].account,caller=typeof context.caller==='string'&&/^\+[1-9]\d{7,14}$/.test(context.caller)?context.caller:'';
  const listed=caller&&query('SELECT value FROM caller_lists WHERE account=? AND value=? AND blocked=1',account,caller).length,risk=screeningJobs.route(account,site.id,caller);
  if(listed||risk?.blocked){const id=randomUUID();run('INSERT INTO calls VALUES (?,?,NULL,?,?,NULL,?)',id,site.id,source,now(),'blocked');run('INSERT INTO call_context VALUES (?,?,?)',id,caller,'');routingPlans.snapshot(id,{steps:[],next:null,menuStatus:listed?'blocked-caller':'blocked-screening'});applicationJobs.snapshot(id,account,context);pixels.emit(account,id,'incoming');return {id,destination:null};}
  if (query('SELECT site FROM number_management WHERE site=? AND quarantined=1',site.id).length) {
    const id=randomUUID();
    run('INSERT INTO calls VALUES (?,?,NULL,?,?,NULL,?)',id,site.id,source,now(),'unrouted');
    return {id,destination:null};
  }
  const buyerProject=query("SELECT id FROM setup_projects WHERE site=? AND account=? AND kind='buyer'",site.id,account)[0];
  if(buyerProject&&!query('SELECT id FROM assignments WHERE site=? AND ended IS NULL',site.id).length){
    // Live graph/media and simultaneous execution need a carrier executor; fail closed here.
    const complex=query('SELECT site FROM site_flows WHERE site=? UNION SELECT site FROM site_target_groups WHERE site=? UNION SELECT site FROM site_routing_rules WHERE site=?',site.id,site.id,site.id).length;
    const decision=complex?{steps:[],next:null,menuStatus:'carrier-executor-required'}:previewRouting(account,site.id,context);
    let destination=decision.next?.destination||null;
    if(live&&destination&&query('SELECT v.site FROM voice_numbers v JOIN sites s ON s.id=v.site WHERE s.number=?',destination).length)destination=null;
    const id=randomUUID();run('INSERT INTO calls VALUES (?,?,NULL,?,?,NULL,?)',id,site.id,source,now(),destination?'pending':'unrouted');
    const reservation=reserveDirectBuyer(account,site.id,id,destination,context);if(!reservation||reservation.outcome!=='pending'){destination=null;run("UPDATE calls SET outcome='unrouted' WHERE id=?",id);}
    if(!destination){decision.next=null;decision.steps=decision.steps.map(step=>({...step,attempted:true,reason:'Buyer unavailable or unsupported carrier route'}));}
    routingPlans.snapshot(id,decision);workbench.snapshot(account,id,destination,decision);run('INSERT INTO call_context VALUES (?,?,?)',id,caller,'');applicationJobs.snapshot(id,account,context);pixels.emit(account,id,'incoming');if(destination)phoneJobs.incoming(account,id);return {id,destination};
  }
  const [assignment] = query(`SELECT a.id, r.destination FROM assignments a
    JOIN renters r ON r.id=a.renter WHERE a.site=? AND a.ended IS NULL
    AND (?=0 OR NOT EXISTS (
      SELECT 1 FROM voice_numbers v JOIN sites target ON target.id=v.site WHERE target.number=r.destination
    ))`, site.id, Number(live));
  const id = randomUUID();
  run('INSERT INTO calls VALUES (?, ?, ?, ?, ?, NULL, ?)', id, site.id,
    assignment?.id ?? null, source, now(), assignment ? 'pending' : 'unrouted');
  run('INSERT INTO call_context VALUES (?,?,?)',id,caller,'');
  applicationJobs.snapshot(id,account,context);pixels.emit(account,id,'incoming');if(assignment)phoneJobs.incoming(account,id);
  return { id, destination: assignment?.destination ?? null };
}
function complete(id, data, account) {
  const duration = whole(data.duration, 86400);
  if (!['answered', 'missed'].includes(data.outcome)) fail('Invalid outcome');
  const [call] = query(`SELECT c.*, a.rate, a.minimum, COALESCE(ch.cents, 0) AS cents,(SELECT n.revenue FROM local_network_calls l JOIN network_calls n ON n.id=l.network_call WHERE l.call=c.id) AS buyer_cents
    FROM calls c LEFT JOIN assignments a ON a.id=c.assignment
    LEFT JOIN charges ch ON ch.call=c.id JOIN sites s ON s.id=c.site WHERE c.id=? AND s.account=?`, id, account);
  if (!call) fail('Unknown call', 404);
  if (call.outcome === data.outcome && call.duration === duration) return { cents: call.cents,...(call.buyer_cents!==null?{buyerCents:call.buyer_cents}: {}) };
  if (call.outcome !== 'pending') fail('Call cannot be finalized', 409);
  const qualification=applicationJobs.qualification({...call,outcome:data.outcome,duration},account);
  const cents = qualification.billable ? call.rate : 0;
  run('UPDATE calls SET outcome=?, duration=? WHERE id=?', data.outcome, duration, id);
  run('INSERT INTO call_completion_times VALUES (?, ?)', id, now());
  if (cents) run('INSERT INTO charges VALUES (?, ?)', id, cents);
  const link=query('SELECT network_call FROM local_network_calls WHERE call=?',id)[0];const buyerSettlement=link?exchange.write(account,'complete',{call:link.network_call,outcome:data.outcome,seconds:duration},true):null;
  if(data.outcome==='answered')pixels.emit(account,id,'connected');
  if(cents||buyerSettlement?.revenue)pixels.emit(account,id,'converted');
  queueEvent(account,{id:'call-completed:'+id,type:'call.completed',call:{id,outcome:data.outcome,duration,cents,buyerCents:buyerSettlement?.revenue||0,revenueCents:cents+(buyerSettlement?.revenue||0),source:call.source}});
  return {cents,...(buyerSettlement?{buyerCents:buyerSettlement.revenue}:{})};
}
const twilioRoutes=twilioSequential(db,{query,run,transaction,fail,now,complete,childConflict:child=>basicProgress.ownsChild(child)||simultaneousCalls.ownsChild(child)||liveFlows.ownsChild(child),
 menuPlan:site=>{if(process.env.RINGONYX_TWILIO_MENUS_ENABLED!=='true')return null;const saved=query('SELECT prompt FROM site_menus WHERE site=?',site.id)[0];return saved?{prompt:saved.prompt,audio:query('SELECT audio FROM site_menu_audio WHERE site=?',site.id)[0]?.audio||'',options:query('SELECT digit,label,destination FROM site_menu_options WHERE site=? ORDER BY digit',site.id)}:null;},
 menuAudio:(session,audio)=>promptLinks.mint(session,audio),
 recordingNotice:site=>process.env.RINGONYX_TWILIO_RECORDING_ENABLED==='true'?query('SELECT disclosure FROM recording_settings WHERE site=? AND enabled=1',site.id)[0]?.disclosure??null:null,
 recordingAllowed:session=>process.env.RINGONYX_TWILIO_RECORDING_ENABLED==='true'&&query('SELECT disclosure FROM recording_settings WHERE site=? AND enabled=1',session.site)[0]?.disclosure===session.recording_disclosure,
 onRecording:(token,params)=>twilioMedia.receive(token,params),
 onLegStatus:(token,params)=>legEvents.receive(token,params),
 permit:(session,attempt)=>{
  const planned=JSON.parse(session.plan)[attempt.position];if(planned?.rule&&!query("SELECT id FROM routing_rules WHERE id=? AND account=? AND revision=? AND state='active'",planned.rule,session.account,planned.revision).length)return false;
  if(query("SELECT key FROM platform_settings WHERE key='voice' AND value='paused'").length||query('SELECT site FROM number_management WHERE site=? AND quarantined=1',session.site).length||query('SELECT value FROM caller_lists WHERE account=? AND value=? AND blocked=1',session.account,session.caller).length||screeningJobs.route(session.account,session.site,session.caller)?.blocked)return false;
  const policy=policies.gate(session.account,session.site,{caller:session.caller});if(policy.closed&&policy.policy?.fallback!==attempt.destination)return false;
  const reservation=query('SELECT * FROM target_call_evidence WHERE call=?',session.call)[0],group=query('SELECT * FROM group_call_evidence WHERE call=?',session.call)[0],nested=query('SELECT * FROM nested_group_reservations WHERE call=?',session.call);run('DELETE FROM target_call_evidence WHERE call=?',session.call);run('DELETE FROM group_call_evidence WHERE call=?',session.call);run('DELETE FROM nested_group_reservations WHERE call=?',session.call);
  try{if(planned?.group){if(!query('SELECT site FROM site_target_groups WHERE site=? AND group_id=?',session.site,planned.group).length)return false;const decision=workbench.groupPreview(session.account,session.site,{caller:session.caller});if(!decision?.steps.some(step=>step.destination===attempt.destination&&!step.attempted)||decision.steps.some(step=>step.groupChecks?.some(check=>check.config.strategy==='ring-all')))return false;}return !workbench.apply(session.account,[{destination:attempt.destination,attempted:false}],{caller:session.caller})[0].attempted;}finally{if(reservation)run('INSERT INTO target_call_evidence VALUES (?,?,?)',reservation.call,reservation.target,reservation.created);if(group)run('INSERT INTO group_call_evidence VALUES (?,?,?)',group.call,group.group_id,group.created);for(const row of nested)run('INSERT INTO nested_group_reservations VALUES (?,?,?)',row.call,row.group_id,row.created);}
 },
 plan:(site,call,params)=>{
  if(process.env.RINGONYX_TWILIO_SEQUENTIAL_ENABLED!=='true'||!query('SELECT assignment FROM calls WHERE id=? AND assignment IS NOT NULL',call.id).length)return null;
  if(query('SELECT site FROM site_flows WHERE site=?',site.id).length)return [];
  if(query('SELECT site FROM site_menus WHERE site=?',site.id).length&&(process.env.RINGONYX_TWILIO_MENUS_ENABLED!=='true'||query('SELECT site FROM site_target_groups WHERE site=? UNION SELECT site FROM site_routing_rules WHERE site=?',site.id,site.id).length))return [];
  if(query('SELECT site FROM site_target_groups WHERE site=?',site.id).length){
   if(process.env.RINGONYX_TWILIO_GROUPS_ENABLED!=='true')return [];
   const decision=previewRouting(site.account,site.id,{caller:params.get('From')||''});if(!decision.group||decision.steps.some(step=>step.groupChecks?.some(check=>check.config.strategy==='ring-all')))return [];
   const routes=decision.steps.filter(row=>!row.attempted).map(row=>({destination:row.destination,label:row.label,target:row.target,group:decision.group})).filter((row,index,all)=>all.findIndex(other=>other.destination===row.destination)===index);if(routes.length>100)return [];
   routingPlans.snapshot(call.id,decision);return routes;
  }
  if(query('SELECT site FROM site_routing_rules WHERE site=?',site.id).length){
   if(process.env.RINGONYX_TWILIO_RULES_ENABLED!=='true')return [];
   const decision=previewRouting(site.account,site.id,{caller:params.get('From')||''});if(!decision.rule||decision.ruleConfig.strategy==='ring-all'||!query("SELECT id FROM routing_rules WHERE id=? AND account=? AND state='active'",decision.rule,site.account).length)return [];
   let routes=decision.steps.filter(row=>!row.attempted).map(row=>({destination:row.destination,label:row.label,target:row.target,timeout:decision.ruleConfig.timeout,rule:decision.rule,revision:decision.ruleRevision}));
   if(decision.ruleConfig.fallback.type==='phone'&&!routes.some(row=>row.target===decision.ruleConfig.fallback.target)){
    const target=query('SELECT id,name,destination FROM reusable_targets WHERE id=? AND account=?',decision.ruleConfig.fallback.target,site.account)[0];if(target&&!routes.some(row=>row.destination===target.destination))routes.push({destination:target.destination,label:target.name,target:target.id,timeout:decision.ruleConfig.timeout,rule:decision.rule,revision:decision.ruleRevision});
   }
   routes=routes.filter((row,index,all)=>all.findIndex(other=>other.destination===row.destination)===index);
   rulePlans.snapshot(call.id,decision,routes[0]?.destination||null);routingPlans.snapshot(call.id,decision);return routes;
  }
  let decision=routingPlans.preview(site.account,site.id,[],undefined,'normal',params.get('From')||undefined);decision={...decision,...policies.apply(site.account,site.id,decision.steps,{caller:params.get('From')})};if(decision.strategy==='ring-all')return [];
  const routes=decision.steps.filter(row=>!row.attempted);if(decision.next)routes.sort((a,b)=>a.destination===decision.next.destination?-1:b.destination===decision.next.destination?1:0);return routes.map(row=>({destination:row.destination,label:row.label}));
 },
 select:(session,route)=>{
  run('DELETE FROM target_call_evidence WHERE call=?',session.call);run('DELETE FROM group_call_evidence WHERE call=?',session.call);run('DELETE FROM nested_group_reservations WHERE call=?',session.call);
  if(route.rule&&!query("SELECT id FROM routing_rules WHERE id=? AND account=? AND revision=? AND state='active'",route.rule,session.account,route.revision).length)return null;
  if(query('SELECT id FROM sites WHERE number=?',route.destination).length||query('SELECT site FROM number_management WHERE site=? AND quarantined=1',session.site).length||query("SELECT key FROM platform_settings WHERE key='voice' AND value='paused'").length)return null;
  const risk=screeningJobs.route(session.account,session.site,session.caller);if(risk?.blocked||query('SELECT value FROM caller_lists WHERE account=? AND value=? AND blocked=1',session.account,session.caller).length)return null;
  const policy=policies.gate(session.account,session.site,{caller:session.caller});if(policy.closed&&policy.policy?.fallback!==route.destination)return null;
  let groupDecision=null;if(route.group){if(!query('SELECT site FROM site_target_groups WHERE site=? AND group_id=?',session.site,route.group).length)return null;groupDecision=workbench.groupPreview(session.account,session.site,{caller:session.caller});if(!groupDecision?.steps.some(step=>step.destination===route.destination&&!step.attempted)||groupDecision.steps.some(step=>step.groupChecks?.some(check=>check.config.strategy==='ring-all')))return null;}
  const [step]=workbench.apply(session.account,[{...route,attempted:false}],{caller:session.caller});if(step.attempted)return null;
  if(groupDecision)run('DELETE FROM group_call_details WHERE call=?',session.call);workbench.snapshot(session.account,session.call,route.destination,groupDecision||{steps:[step]});if(route.rule)run('UPDATE routing_rule_calls SET selected=? WHERE call=?',route.destination,session.call);return {timeout:route.timeout||step.targetEvidence?.timeout||25,callerId:step.targetEvidence?.callerId||'tracking',pressOne:Boolean(step.targetEvidence?.pressOne)};
 }});
const basicProgress=twilioBasicProgress(db,{query,run,transaction,fail,now,enabled:()=>process.env.RINGONYX_TWILIO_BASIC_PROGRESS_ENABLED==='true',childConflict:child=>simultaneousCalls.ownsChild(child)||liveFlows.ownsChild(child)});
const legEvents=twilioLegEvents(db,{query,run,transaction,fail,now,childConflict:child=>basicProgress.ownsChild(child)||simultaneousCalls.ownsChild(child)||liveFlows.ownsChild(child)});
const simultaneousCalls=twilioSimultaneous(db,{query,run,transaction,fail,now,complete,
 childConflict:child=>basicProgress.ownsChild(child)||liveFlows.ownsChild(child)||query('SELECT token FROM twilio_route_attempts WHERE child=? OR accept_child=? OR observed_child=?',child,child,child).length>0,
 plan:(site,call,params)=>{if(process.env.RINGONYX_TWILIO_SIMULTANEOUS_ENABLED!=='true')return null;const decision=previewRouting(site.account,site.id,{caller:params.get('From')||''});if(decision.strategy!=='ring-all')return null;if(!query('SELECT id FROM calls WHERE id=? AND assignment IS NOT NULL',call.id).length||query('SELECT site FROM site_flows WHERE site=? UNION SELECT site FROM site_target_groups WHERE site=? UNION SELECT site FROM site_routing_rules WHERE site=? UNION SELECT site FROM site_menus WHERE site=? UNION SELECT site FROM recording_settings WHERE site=? AND enabled=1',site.id,site.id,site.id,site.id,site.id).length)return [];const routes=decision.steps.filter(s=>!s.attempted);routingPlans.snapshot(call.id,decision);return routes.length<=10?routes:[];},
 release:s=>{run('DELETE FROM simultaneous_target_reservations WHERE call=?',s.call);run('DELETE FROM target_call_evidence WHERE call=?',s.call);},
 select:(s,route,reserve)=>{if(query("SELECT key FROM platform_settings WHERE key='voice' AND value='paused'").length||query('SELECT site FROM number_management WHERE site=? AND quarantined=1',s.site).length||query('SELECT id FROM sites WHERE number=?',route.destination).length||query("SELECT sid FROM voice_challenges WHERE call=? AND result<>'passed'",s.call).length)return null;const caller=s.caller;if(screeningJobs.route(s.account,s.site,caller)?.blocked||query('SELECT value FROM caller_lists WHERE account=? AND value=? AND blocked=1',s.account,caller).length)return null;const gate=policies.gate(s.account,s.site,{caller});if(gate.closed&&gate.policy?.fallback!==route.destination)return null;const old=reserve?[]:query('SELECT * FROM simultaneous_target_reservations WHERE call=?',s.call);if(!reserve)run('DELETE FROM simultaneous_target_reservations WHERE call=?',s.call);try{const step=workbench.apply(s.account,[{destination:route.destination,attempted:false}],{caller})[0],t=step.targetEvidence;if(step.attempted||t?.pressOne||t?.callerId==='caller')return null;if(reserve&&step.target)run('INSERT INTO simultaneous_target_reservations VALUES (?,?,?)',s.call,step.target,now());return {target:step.target,timeout:t?.timeout||25};}finally{for(const row of old)run('INSERT INTO simultaneous_target_reservations VALUES (?,?,?)',row.call,row.target,row.created);}},
 win:(s,t)=>{workbench.snapshot(s.account,s.call,t.destination,{steps:[{destination:t.destination,target:t.target}]});run('UPDATE simulated_routes SET destination=? WHERE call=?',t.destination,s.call);}
});
const batchPlans=routingBatches({query,fail});
const liveFlows=twilioFlows(db,{query,run,transaction,fail,now,complete,
 plan:(site,call)=>{if(process.env.RINGONYX_TWILIO_FLOWS_ENABLED!=='true'||!query('SELECT id FROM calls WHERE id=? AND assignment IS NOT NULL',call.id).length)return null;const flow=query('SELECT f.* FROM site_flows b JOIN call_flows f ON f.id=b.flow WHERE b.site=? AND f.account=?',site.id,site.account)[0];if(!flow)return null;if(query('SELECT site FROM site_menus WHERE site=? UNION SELECT site FROM site_target_groups WHERE site=? UNION SELECT site FROM site_routing_rules WHERE site=? UNION SELECT site FROM recording_settings WHERE site=? AND enabled=1',site.id,site.id,site.id,site.id).length)return {...flow,unsupported:true};const version=query('SELECT definition FROM flow_versions WHERE id=? AND flow=?',flow.revision,flow.id)[0];return {...flow,definition:JSON.parse(version.definition),source:site.source};},
 permit:s=>{if(query("SELECT key FROM platform_settings WHERE key='voice' AND value='paused'").length||query('SELECT site FROM number_management WHERE site=? AND quarantined=1',s.site).length||query("SELECT sid FROM voice_challenges WHERE call=? AND result<>'passed'",s.call).length)return false;if(!query('SELECT f.id FROM site_flows b JOIN call_flows f ON f.id=b.flow WHERE b.site=? AND f.id=? AND f.revision=? AND f.account=?',s.site,s.flow,s.revision,s.account).length)return false;return !screeningJobs.route(s.account,s.site,s.caller)?.blocked&&!query('SELECT value FROM caller_lists WHERE account=? AND value=? AND blocked=1',s.account,s.caller).length;},
 batches:(s,n)=>{if(n.type==='group')return batchPlans.compile(s.account,n.group,s.caller);const t=query('SELECT * FROM reusable_targets WHERE id=? AND account=?',n.target,s.account)[0];if(!t)return [];return [[{destination:t.destination,target:t.id,timeout:JSON.parse(t.config).timeout||25}]];},
 reserve:(s,r,checking=false)=>{if(r.groupRoot&&batchPlans.version(s.account,r.groupRoot)!==r.groupVersion)return false;const held=['target_call_evidence','group_call_evidence','nested_group_reservations','simultaneous_target_reservations','simultaneous_group_reservations'].map(table=>({table,rows:query('SELECT * FROM '+table+' WHERE call=?',s.call)}));releaseTelnyxRouting(s);let eligible=false;try{const gate=policies.gate(s.account,s.site,{caller:s.caller});if(gate.closed&&gate.policy?.fallback!==r.destination)return false;if(query('SELECT id FROM sites WHERE number=?',r.destination).length||!/^\+1[2-9]\d{2}[2-9]\d{6}$/.test(r.destination))return false;const decision=r.groupRoot?workbench.groupPreview(s.account,null,{caller:s.caller},r.groupRoot):null,step=decision?decision.steps.find(x=>x.destination===r.destination&&!x.attempted):workbench.apply(s.account,[{destination:r.destination,attempted:false}],{caller:s.caller})[0];eligible=!!step&&!step.attempted&&!step.targetEvidence?.pressOne&&step.targetEvidence?.callerId!=='caller';}finally{for(const h of held)for(const row of h.rows){const values=Object.values(row);run('INSERT INTO '+h.table+' VALUES ('+values.map(()=>'?').join(',')+')',...values);}}if(eligible&&!checking){run('INSERT OR IGNORE INTO simultaneous_target_reservations VALUES (?,?,?)',s.call,r.target,now());for(const id of r.groupPath||[])run('INSERT OR IGNORE INTO simultaneous_group_reservations VALUES (?,?,?)',s.call,id,now());}return eligible;},
 release:releaseTelnyxRouting,
 win:(s,r)=>{workbench.snapshot(s.account,s.call,r.destination,{steps:[r]});if(r.groupRoot){run('INSERT INTO group_call_evidence VALUES (?,?,?)',s.call,r.groupRoot,now());for(const id of r.groupPath||[])if(id!==r.groupRoot)run('INSERT OR IGNORE INTO nested_group_reservations VALUES (?,?,?)',s.call,id,now());run('INSERT OR REPLACE INTO group_call_details VALUES (?,?,?)',s.call,JSON.stringify(r.groupConfig),JSON.stringify({selected:r.destination,group:r.groupRoot,groupPath:r.groupPath,batchVersion:r.groupVersion}));}run('INSERT INTO simulated_routes VALUES (?,?,?,?) ON CONFLICT(call) DO UPDATE SET destination=excluded.destination',s.call,r.destination,'live-flow',JSON.stringify([r]));},
 childConflict:child=>basicProgress.ownsChild(child)||simultaneousCalls.ownsChild(child)||query('SELECT token FROM twilio_route_attempts WHERE child=? OR accept_child=? OR observed_child=?',child,child,child).length>0
});
const handleVoice = voiceHandler({
  query, run, transaction, arrive, complete, fail, readBody,sequential:twilioRoutes,basicProgress,simultaneous:simultaneousCalls,flows:liveFlows,challenge:(account,site)=>spikeJobs.required(account,site),onChallenge:(account,call,result)=>{spikeJobs.record(account,call,result);if(result==='blocked')exchange.cancelDirect(account,call);ops.audit({account,email:'system:call-protection'},'caller-challenge/'+result);},
  config: { token: process.env.TWILIO_AUTH_TOKEN, sid: process.env.TWILIO_ACCOUNT_SID, base: process.env.RINGONYX_VOICE_ORIGIN }
});
const invoices = billing({ query, run, transaction, id: randomUUID, now, fail });
const exchange = network(db, { query, run, transaction, fail, required, whole, phone, now });
function queueEvent(account,event) {
  alertJobs.event(account,event);
  if (event.call?.id) {
    const context=query('SELECT context FROM call_marketing_context WHERE call=?',event.call.id)[0];
    if (context) event={...event,attribution:JSON.parse(context.context)};
  }
  const targets=event.type==='lead.delivered' ? ['webhook','lead-delivery','hubspot','salesforce','slack'] :
    event.type==='lead.captured' ? ['webhook','hubspot','salesforce'] : ['webhook','google-ads','meta','hubspot','salesforce','slack'];
  for(const connection of query("SELECT c.provider,COALESCE(m.mode,'gateway') AS mode FROM integration_connections c LEFT JOIN integration_modes m ON m.account=c.account AND m.provider=c.provider WHERE c.account=? AND c.enabled=1",account)){
    if(!targets.includes(connection.provider))continue;
    if(connection.mode==='native'&&connection.provider==='hubspot'&&event.type==='call.completed'){if(deliveries.hubspotCalls(account))hubspotLogs.queue(account,event);continue;}
    if(connection.mode==='native'&&connection.provider==='salesforce'&&event.type==='call.completed'&&!crmJobs.admit(account,event))continue;
    if(connection.mode==='native'&&['google-ads','meta'].includes(connection.provider)){
      if(event.type!=='call.completed'||event.call?.outcome!=='answered'||!Number.isSafeInteger(event.call.revenueCents)||event.call.revenueCents<=0||!query('SELECT call FROM carrier_calls WHERE call=? UNION SELECT call FROM telnyx_voice_calls WHERE call=?',event.call.id,event.call.id).length)continue;
      if(connection.provider==='google-ads'&&!['gclid','wbraid','gbraid'].some(key=>typeof event.attribution?.[key]==='string'&&event.attribution[key]))continue;
      deliveries.enqueue(account,connection.provider,event.id,{...event,created:now()});
    }else deliveries.enqueue(account,connection.provider,event.id,event);
  }
}
const leads = webLeads(db, { query, run, transaction, required, phone, whole, fail, now,onEvent:queueEvent });
const routingPlans = routing(db, { query, run, transaction, required, phone, fail });
const tracking = attribution(db, { query, run, transaction, fail, phone });
const comms = communications(db, { query, run, fail, required, phone, now });
const insights = analytics(db, { query, run, required, fail, now });
const ops = operations(db, { query, run, transaction, required, fail, now, addSite,
  onAudit: (account,event) => {
    if(/invoice|payment|payout|settle|adjustment/.test(event.operation))alertJobs.event(account,{id:event.id,type:'money.changed'});
    if (query("SELECT provider FROM integration_connections WHERE account=? AND provider='webhook' AND enabled=1",account).length) {
      deliveries.enqueue(account,'webhook',event.id,event);
    }
  },
  writers:{sites:(account,input)=>{const result=addSite(account,input);run('INSERT INTO number_management (site,quarantined,monthly_cents,offer) VALUES (?,1,0,NULL)',result.id);return result;},routing:(account,input)=>routingPlans.save(account,required(input.site,'site'),input.routes)},
  readSites: account => query(routes.sites, account),
  campaigns: account => insights.report(account).campaigns,
  onAuthorize:account=>{if(query("SELECT account FROM platform_review WHERE account=? AND state<>'approved'",account).length)fail('Workspace API access is paused.',403);},
  readers:{calls:account=>query(routes.calls+' WHERE s.account=? ORDER BY c.created DESC',account),numbers:account=>query('SELECT s.id,s.name,s.number,COALESCE(m.quarantined,0) AS quarantined,COALESCE(m.monthly_cents,0) AS monthly_cents FROM sites s LEFT JOIN number_management m ON m.site=s.id WHERE s.account=? ORDER BY s.name',account),reports:account=>{const report=insights.report(account);return {campaigns:report.campaigns,network:report.network};},config:account=>({sites:query(routes.sites,account),routes:routingPlans.list(account),policies:policies.list(account),targets:workbench.read(account).targets})} });
const permissions=workspaceRoles(db,{query,run,fail});
const manager = management(db, { query, run, transaction, required, fail, now });
const shop = commerce(db, { query, run, transaction, required, whole, fail, now });
const deliveries = delivery(db, { query, run, transaction, required, fail, now },{onResult(result,account) {
  if(result.type==='hubspot-call-step')return hubspotLogs.accept(account,result);
  if(result.type==='crm-upsert')return crmJobs.accept(account,result);
  if(result.type==='ad-adjustment')return adChanges.accept(account,result);
  if(result.type==='ad-conversion')return adJobs.accept(account,result);
  if(result.type==='screening')return riskJobs.accept(account,result.request,result.result);
  if(result.type==='sms')return outboundTexts.accept(account,result.request,result.message);
  const table=result.type==='carrier'?'carrier_requests':result.type==='bid'?'auctions':'intelligence_requests';
  if (!query('SELECT id FROM '+table+' WHERE id=? AND account=?',result.request,account).length) fail('Unknown provider request.',404);
  return result.type==='carrier'?numbers.event(result):result.type==='bid'?bidAuctions.event(result):intelligenceJobs.event(result);
},adAdjustment:(account,job,payload)=>adChanges.authorized(account,job,payload),hubspotPlan:(account,job,payload)=>hubspotLogs.plan(account,job,payload),crmIdentity:(account,payload)=>crmJobs.identity(account,payload),adCall:(account,id)=>carrierAdIdentity(query,account,id),screeningAllowed:(account,id)=>riskJobs.allowed(account,id),outboundMessageAllowed:(account,id)=>outboundTexts.allowed(account,id),beforeOutboundDispatch:(account,id)=>outboundTexts.beforeDispatch(account,id),outboundFailure:(account,id,status)=>outboundTexts.failure(account,id,status),carrierCommandAllowed:(account,call,command,payload)=>telnyxCalls.allowed(account,call,command,payload),buyerConnection:(account,id)=>buyerLinks.get(account,id),recording:(account,id)=>life.recording(account,id),phoneSubscription:(account,id)=>phoneJobs.subscription(account,id),expirePush:(account,id)=>phoneJobs.expire(account,id),emailBrand:account=>brandJobs.public(account)});
const hubspotLogs=hubspotCallLog(db,{query,run,transaction,fail,now,deliveries});
const spikeJobs=callProtection(db,{query,run,fail,now});
const brandJobs=branding(db,{query,run,transaction,required,fail,now},{reservedHosts:[adminHost,process.env.RINGONYX_PUBLIC_HOST,process.env.RINGONYX_APP_HOST].filter(Boolean)});
const phoneJobs=phoneApp(db,{query,run,transaction,required,fail,now,deliveries});
const alertJobs=emailAlerts(db,{query,run,transaction,fail,now,deliveries});
const pixels=trackingPixels(db,{query,run,transaction,required,fail,now,deliveries});
const historyImports=callImport(db,{query,run,transaction,required,fail,now});
const resets = recovery(db, { query, run, transaction, required, fail, now, deliveries });
const signup = registration(db, {query,run,transaction,required,fail,now,deliveries});
const policies = routingPolicies(db, { query, run, required, whole, fail });
const workbench=routingWorkbench(db,{query,run,transaction,fail,now,routes:routingPlans});
const crmJobs=crmDelivery(db,{query,run,transaction,fail,now});
const adJobs=adConversions(db,{query,run,fail,now});
const adChanges=adAdjustments(db,{query,run,transaction,fail,now,enqueue:(...args)=>deliveries.enqueue(...args)});
const riskJobs=riskProvider(db,{query,run,transaction,fail,now,deliveries,configuration:account=>deliveries.riskScreening(account)});
const riskFeedJobs=platformRiskFeed(db,{query,run,transaction,fail,now,authorize:isAdmin});
const remoteFeedJobs=remoteRiskFeed(db,{query,run,transaction,fail,now,authorize:isAdmin,feed:riskFeedJobs});
const screeningJobs=screening(db,{query,run,transaction,fail,required,now,provider:riskJobs,feed:riskFeedJobs});
const rulePlans=routingRules(db,{query,run,transaction,fail,now,workbench});
const flowPlans=flows(db,{query,run,transaction,fail,required,now,workbench});
const promptLinks=carrierPrompts(db,{query,run,fail,now,enabled:()=>process.env.RINGONYX_TWILIO_PROMPTS_ENABLED==='true'});
const life = lifecycle(db, { query, run, transaction, required, whole, fail, now, invoices, exchange, deliveries,scheduled:(account,kind,party)=>scheduleJobs.enabled(account,kind,party) });
const twilioMedia=twilioRecordings(db,{query,run,transaction,fail,now,life,configuration:()=>process.env.TWILIO_ACCOUNT_SID&&process.env.TWILIO_AUTH_TOKEN?{sid:process.env.TWILIO_ACCOUNT_SID,token:process.env.TWILIO_AUTH_TOKEN}:null});
const voicemailFiles=flowVoicemail(db,{query,run,transaction,fail,now,life,configuration:()=>process.env.TWILIO_AUTH_TOKEN?{sid:process.env.TWILIO_ACCOUNT_SID,token:process.env.TWILIO_AUTH_TOKEN}:null});
const importedAudio=recordingImports(db,{query,run,transaction,fail,now,life,authorize:(account,id,url)=>deliveries.recordingLogin(account,id,url)});
const numbers = numberWorkflows(db,{query,run,transaction,required,whole,fail,now,shop,deliveries,addSite,
  enable:(site,source)=>enableNumber(db,site,source)});
const portCases=portWorkbench(db,{query,run,transaction,fail,now});
let portSubmit;
const portChecks=portEligibility(db,{query,run,fail,now,configuration:account=>deliveries.telnyxPorting(account),options:{onStatus:(account,id,status)=>portSubmit?.settle(account,id,status)}});
portSubmit=portSubmission(db,{query,run,transaction,fail,now,configuration:account=>deliveries.telnyxPorting(account),ports:portChecks,shop});
const numberFees=numberBilling(db,{query,run,transaction,fail,now,shop});
const nativeNumbers=telnyxNumbers(db,{query,run,transaction,fail,now,configuration:account=>deliveries.telnyxNumbers(account),numbers,options:{onPurchase:(account,site,monthly)=>numberFees.enroll(account,site,monthly),onRelease:(account,site)=>numberFees.end(account,site)}});
const releaseBatchJobs=releaseBatches(db,{query,run,transaction,fail,now,native:nativeNumbers,numbers});
const portEnroll=portEnrollment(db,{query,run,transaction,fail,now,configuration:account=>deliveries.telnyxPorting(account),ports:portChecks,shop,addSite,numberFees});
const portOutJobs=portOut(db,{query,run,transaction,fail,now,configuration:account=>deliveries.telnyxPorting(account),numberFees});
const intelligenceJobs=intelligence(db,{query,run,transaction,required,whole,fail,now,deliveries,shop,invoices,life});
const financeJobs=financeWorkbench(db,{query,run,transaction,required,fail,now,invoices,exchange,life});
const applicationJobs=application(db,{query,run,transaction,required,whole,phone,fail,now,write,shop,exchange,invoices,workbench,comms});
let ruleBidJobs;
const bidAuctions=auctions(db,{query,run,transaction,required,whole,fail,now,deliveries,exchange,canAcceptBid:(account,id,buyer)=>ruleBidJobs?.eligible(account,id,buyer)??true,onAward:(account,id)=>ruleBidJobs?.complete(account,id)});
ruleBidJobs=ruleAuctions(db,{query,run,transaction,fail,now,auctions:bidAuctions,preview:previewRouting});
const merchantMoney=merchantPayments(db,{query,run,transaction,fail,now,finance:financeJobs,invoices,exchange,options:{onDispute:(owner,value,event)=>merchantCases.notice(owner,value,event),enabled:process.env.RINGONYX_STRIPE_CONNECT_ENABLED,apiKey:process.env.RINGONYX_STRIPE_SECRET_KEY,webhookSecret:process.env.RINGONYX_STRIPE_CONNECT_WEBHOOK_SECRET,origin:process.env.RINGONYX_APP_ORIGIN||'https://app.ringonyx.com',live:process.env.RINGONYX_STRIPE_LIVE==='true'}});
const merchantAuth=merchantOAuth(db,{query,run,transaction,fail,now,bind:(user,account)=>merchantMoney.bindOAuth(user,account),options:{enabled:process.env.RINGONYX_STRIPE_CONNECT_ENABLED,apiKey:process.env.RINGONYX_STRIPE_SECRET_KEY,webhookSecret:process.env.RINGONYX_STRIPE_CONNECT_WEBHOOK_SECRET,origin:process.env.RINGONYX_APP_ORIGIN||'https://app.ringonyx.com',clientId:process.env.RINGONYX_STRIPE_CONNECT_CLIENT_ID,live:process.env.RINGONYX_STRIPE_LIVE==='true'}});
const evidenceFiles=merchantEvidenceFiles(db,{query,run,transaction,fail,now,source:(account,id)=>uploadFiles.file(account,id),merchant:user=>merchantMoney.read(user).merchant,request:(...args)=>merchantMoney.requestEvidenceFile(...args)});
const merchantCases=merchantDisputes(db,{query,run,transaction,fail,now,request:(...args)=>merchantMoney.requestDispute(...args),merchant:user=>merchantMoney.read(user).merchant,files:evidenceFiles});
const stripeMoney=stripeWallet(db,{query,run,transaction,fail,now,shop,options:{enabled:process.env.RINGONYX_STRIPE_ENABLED,apiKey:process.env.RINGONYX_STRIPE_SECRET_KEY,webhookSecret:process.env.RINGONYX_STRIPE_WEBHOOK_SECRET,origin:process.env.RINGONYX_APP_ORIGIN||'https://app.ringonyx.com',live:process.env.RINGONYX_STRIPE_LIVE==='true'}});
const walletCards=walletAutocharge(db,{query,run,transaction,fail,now,shop,wallet:stripeMoney,options:{enabled:process.env.RINGONYX_STRIPE_AUTOCHARGE_ENABLED,apiKey:process.env.RINGONYX_STRIPE_SECRET_KEY,webhookSecret:process.env.RINGONYX_STRIPE_WEBHOOK_SECRET,origin:process.env.RINGONYX_APP_ORIGIN||'https://app.ringonyx.com',live:process.env.RINGONYX_STRIPE_LIVE==='true'}});
const telnyxTerms=telnyxTargetTerms(db,{query,run,fail,now,enabled:()=>process.env.RINGONYX_TELNYX_TARGET_TERMS_ENABLED==='true'});
const buyerRoutes=buyerRouting(db,{query,run,transaction,fail,now,enabled:()=>process.env.RINGONYX_CROSS_BUYER_ENABLED==='true'});
const carrierPlans=carrierComposition(db,{query,run,fail,now,preview:previewRouting,groupPreview:(...args)=>workbench.groupPreview(...args),enabled:()=>process.env.RINGONYX_TELNYX_COMPOSITION_ENABLED==='true',buyerRoutes:(account,site)=>buyerRoutes.plan(account,site)});
function releaseTelnyxRouting(r,keepWinner=false){for(const table of (keepWinner?['simultaneous_target_reservations','simultaneous_group_reservations']:['target_call_evidence','group_call_evidence','nested_group_reservations','simultaneous_target_reservations','simultaneous_group_reservations']))run('DELETE FROM '+table+' WHERE call=?',r.call);}
function selectTelnyxRoute(r,s,route,reserve){
 if(!route||route.unsupported||query("SELECT key FROM platform_settings WHERE key='voice' AND value='paused'").length||query('SELECT site FROM number_management WHERE site=? AND quarantined=1',s.site).length||query('SELECT id FROM sites WHERE number=?',route.destination).length)return null;const caller=query('SELECT caller FROM call_context WHERE call=?',r.call)[0]?.caller||'';if(screeningJobs.route(r.account,s.site,caller)?.blocked||query('SELECT value FROM caller_lists WHERE account=? AND value=? AND blocked=1',r.account,caller).length)return null;const gate=policies.gate(r.account,s.site,{caller});if(gate.closed&&gate.policy?.fallback!==route.destination)return null;
 const tables=['target_call_evidence','group_call_evidence','nested_group_reservations','simultaneous_target_reservations','simultaneous_group_reservations'],held=tables.map(table=>({table,rows:query('SELECT * FROM '+table+' WHERE call=?',r.call)}));releaseTelnyxRouting(r);let step,group;
 try{if(!carrierPlans.current(r.account,r.call,route.destination))return null;group=carrierPlans.groupDecision(r.account,r.call,caller);if(group){step=group.steps.find(x=>x.destination===route.destination&&!x.attempted);if(!step)return null;}else step=workbench.apply(r.account,[{destination:route.destination,attempted:false}],{caller})[0];if(step.attempted||step.targetEvidence?.pressOne||step.targetEvidence?.callerId==='caller')return null;}
 finally{for(const h of held)for(const row of h.rows){const values=Object.values(row);run('INSERT INTO '+h.table+' VALUES ('+values.map(()=>'?').join(',')+')',...values);}}
 if(reserve==='sequential'){if(route.buyer&&!exchange.reassignDirect(r.account,{call:r.call,buyer:route.buyer}))return null;releaseTelnyxRouting(r);run('DELETE FROM group_call_details WHERE call=?',r.call);workbench.snapshot(r.account,r.call,route.destination,group||{steps:[step]});run('UPDATE simulated_routes SET destination=? WHERE call=?',route.destination,r.call);}
 if(reserve===true){if(step.target)run('INSERT OR IGNORE INTO simultaneous_target_reservations VALUES (?,?,?)',r.call,step.target,now());for(const id of step.groupPath||[])run('INSERT OR IGNORE INTO simultaneous_group_reservations VALUES (?,?,?)',r.call,id,now());}
 return {target:step.target,timeout:route.timeout||step.targetEvidence?.timeout||30};
}
const telnyxFallbackJobs=telnyxFallback(db,{query,run,transaction,fail,now,deliveries,complete,
 plan:(r,site)=>{if(process.env.RINGONYX_TELNYX_FALLBACK_ENABLED!=='true')return null;const composed=carrierPlans.get(r.call);if(composed)return composed.mode==='sequential'?composed.evidence.routes:null;if(!query('SELECT id FROM calls WHERE id=? AND assignment IS NOT NULL',r.call).length)return null;if(policies.gate(r.account,site.id,{}).policy?.strategy==='ring-all'||query('SELECT site FROM recording_settings WHERE site=? AND enabled=1',site.id).length)return [];const saved=query('SELECT steps FROM simulated_routes WHERE call=?',r.call)[0];return saved?JSON.parse(saved.steps).filter(x=>!x.attempted).map(x=>{const t=query('SELECT config FROM reusable_targets WHERE account=? AND destination=?',r.account,x.destination)[0],c=t?JSON.parse(t.config):{};return {destination:x.destination,timeout:c.timeout||30,unsupported:!!c.pressOne||c.callerId==='caller'};}):[];},
 release:releaseTelnyxRouting,select:(r,s,route)=>selectTelnyxRoute(r,s,route,'sequential')});
const telnyxParallelJobs=telnyxParallel(db,{query,run,transaction,fail,now,deliveries,complete,
 plan:(r,site)=>{if(process.env.RINGONYX_TELNYX_SIMULTANEOUS_ENABLED!=='true')return null;const composed=carrierPlans.get(r.call);if(composed)return composed.mode==='parallel'?composed.evidence.routes:null;if(policies.gate(r.account,site.id,{}).policy?.strategy!=='ring-all')return null;if(!query('SELECT id FROM calls WHERE id=? AND assignment IS NOT NULL',r.call).length||query('SELECT site FROM recording_settings WHERE site=? AND enabled=1',site.id).length)return [];const row=query('SELECT steps FROM simulated_routes WHERE call=?',r.call)[0],routes=row?JSON.parse(row.steps).filter(x=>!x.attempted):[];return routes.length<=10?routes:[];},
 release:releaseTelnyxRouting,select:selectTelnyxRoute,
 win:(r,s,t)=>{const caller=query('SELECT caller FROM call_context WHERE call=?',r.call)[0]?.caller||'',group=carrierPlans.groupDecision(r.account,r.call,caller);run('DELETE FROM group_call_details WHERE call=?',r.call);workbench.snapshot(r.account,r.call,t.destination,group||{steps:[{destination:t.destination,target:t.target}]});run('UPDATE simulated_routes SET destination=? WHERE call=?',t.destination,r.call);}
});
const telnyxRouteJobs={has:call=>telnyxParallelJobs.has(call)||telnyxFallbackJobs.has(call),attach:(r,site)=>{if(!telnyxParallelJobs.attach(r,site))telnyxFallbackJobs.attach(r,site);},start:r=>telnyxParallelJobs.has(r.call)?telnyxParallelJobs.start(r):telnyxFallbackJobs.start(r),matches:(r,p)=>telnyxParallelJobs.has(r.call)?telnyxParallelJobs.matches(r,p):telnyxFallbackJobs.matches(r,p),allowed:(r,p)=>telnyxParallelJobs.has(r.call)?telnyxParallelJobs.allowed(r,p):telnyxFallbackJobs.allowed(r,p),event:(r,d,related)=>telnyxParallelJobs.has(r.call)?telnyxParallelJobs.event(r,d,related):telnyxFallbackJobs.event(r,d,related),expire:account=>{telnyxParallelJobs.expire(account);telnyxFallbackJobs.expire(account);}};
const telnyxCalls=telnyxVoice(db,{query,run,transaction,fail,now,fallback:telnyxRouteJobs,targetTerms:(account,call)=>telnyxTerms.terms(account,call),onProgress:(record,data,related)=>telnyxTimings.receive(record,data,related),configuration:account=>deliveries.telnyxVoice(account),prepare:prepareTelnyx,complete,deliveries,challenge:(account,site)=>spikeJobs.required(account,site),challengeEnabled:()=>process.env.RINGONYX_TELNYX_CHALLENGE_ENABLED==='true',onChallenge:(account,call,result)=>{spikeJobs.record(account,call,result);if(result==='blocked')exchange.cancelDirect(account,call);},permit:record=>{if(!telnyxTerms.allowed(record.account,record.call,record.destination))return false;const call=query('SELECT c.site,x.caller FROM calls c JOIN call_context x ON x.call=c.id WHERE c.id=?',record.call)[0];if(!call||query("SELECT key FROM platform_settings WHERE key='voice' AND value='paused'").length||query('SELECT site FROM number_management WHERE site=? AND quarantined=1',call.site).length||screeningJobs.route(record.account,call.site,call.caller)?.blocked||query('SELECT value FROM caller_lists WHERE account=? AND value=? AND blocked=1',record.account,call.caller).length)return false;const policy=policies.gate(record.account,call.site,{caller:call.caller});if(policy.closed&&policy.policy?.fallback!==record.destination)return false;const saved=query('SELECT * FROM target_call_evidence WHERE call=?',record.call)[0];run('DELETE FROM target_call_evidence WHERE call=?',record.call);try{return !workbench.apply(record.account,[{destination:record.destination,attempted:false}],{caller:call.caller})[0].attempted;}finally{if(saved)run('INSERT INTO target_call_evidence VALUES (?,?,?)',saved.call,saved.target,saved.created);}}});
const planPayments=stripePlans(db,{query,run,transaction,fail,now,shop,options:{enabled:process.env.RINGONYX_STRIPE_SUBSCRIPTIONS_ENABLED,apiKey:process.env.RINGONYX_STRIPE_SECRET_KEY,webhookSecret:process.env.RINGONYX_STRIPE_WEBHOOK_SECRET,origin:process.env.RINGONYX_APP_ORIGIN||'https://app.ringonyx.com',live:process.env.RINGONYX_STRIPE_LIVE==='true'}});
const customerAlerts=customerNotifications(db,{query,run,transaction,fail,now,deliveries,invoices,exchange});
const migrations=migrationWorkbench(db,{query,run,transaction,fail,now,write,workbench,exchange,routing:routingPlans,shop,flows:flowPlans,options:{enabled:process.env.RINGONYX_MIGRATION_READ_ENABLED,hosts:process.env.RINGONYX_DELIVERY_HOSTS}});
const auditStore=auditLog(db,{query,run,fail,now});
const buyerLinks=buyerConnections(db,{query,run,fail,now});
const auctionReports=rtbReport(db,{query,fail,now});
const telnyxTimings=telnyxLegEvents(db,{query,run,fail,now});
const reportPages=reportPaging(db,{query,fail,localSQL:routes.calls});
const experimentReports=flowExperiments(db,{query,fail});
const conversationInsights=aiInsights(db,{query,fail});
const mediaFiles=messageMedia(db,{query,run,transaction,fail,now});
const uploadFiles=messageUploads(db,{query,run,transaction,fail,now});
const mediaConversions=messageTranscoding(db,{query,run,transaction,fail,now,uploads:uploadFiles});
const outboundTexts=outboundMessaging(db,{query,run,transaction,fail,now,shop,deliveries,configuration:account=>deliveries.telnyxOutbound(account),options:{mediaAllowed:(account,url)=>uploadFiles.approved(account,url),deferForward:message=>attachmentForwards.defer(message),mediaForwardAllowed:(account,row)=>attachmentForwards.allowed(account,row)}});
const attachmentForwards=attachmentForwarding(db,{query,run,transaction,fail,now,media:mediaFiles,uploads:uploadFiles,messages:outboundTexts,configuration:account=>deliveries.telnyxOutbound(account)});
const telnyxMessages=telnyxMessaging(db,{query,run,transaction,fail,now,configuration:account=>deliveries.telnyxInbound(account),onInbound:id=>outboundTexts.inbound(id),onMedia:(id,account,media)=>mediaFiles.register(id,account,media)});
const scheduleJobs=customerSchedules(db,{query,run,transaction,fail,now,invoices,exchange,finance:financeJobs});
if (process.argv[2] === '--maintenance') {
  telnyxCalls.settle();alertJobs.schedule();customerAlerts.schedule();historyImports.expire();auditStore.expire();migrations.expire();merchantAuth.expire();access.expire();stripeMoney.expire();planPayments.expire();merchantMoney.expire();screeningJobs.expire();riskJobs.expire();outboundTexts.expire();mediaFiles.expire();uploadFiles.expire();twilioMedia.expire();twilioRoutes.expire();simultaneousCalls.expire();liveFlows.expire();importedAudio.expire();promptLinks.expire();
  for (const account of query('SELECT id FROM accounts')) {
    shop.renew(account.id);numberFees.run(account.id);
    bidAuctions.expire(account.id);
    life.run(account.id);scheduleJobs.run(account.id);
  }
  await importedAudio.run();
  await attachmentForwards.run();
  await walletCards.dispatch();
  console.log(JSON.stringify(await deliveries.dispatch()));
  db.close();
  process.exit(0);
}
if (['--worker','--delivery-worker'].includes(process.argv[2])) {
  const deliveryOnly=process.argv[2]==='--delivery-worker';
  let running=true,lastMaintenance=0;
  process.on('SIGTERM',()=>{running=false;});
  process.on('SIGINT',()=>{running=false;});
  console.log(deliveryOnly ? 'Ringonyx delivery worker ready.' : 'Ringonyx job worker ready.');
  while (running) {
    const accounts=deliveryOnly ? [] : query('SELECT id FROM accounts');
    for (const account of accounts) bidAuctions.expire(account.id);
    if (Date.now()-lastMaintenance>=60000) {
      historyImports.expire();auditStore.expire();migrations.expire();merchantAuth.expire();access.expire();stripeMoney.expire();planPayments.expire();merchantMoney.expire();screeningJobs.expire();riskJobs.expire();outboundTexts.expire();mediaFiles.expire();uploadFiles.expire();twilioMedia.expire();twilioRoutes.expire();simultaneousCalls.expire();liveFlows.expire();importedAudio.expire();promptLinks.expire();
      try { telnyxCalls.settle();alertJobs.schedule();customerAlerts.schedule(); } catch(error) {console.error('Email scheduling failed:',error.message);}
      for (const account of accounts) {
        try {
          shop.renew(account.id);numberFees.run(account.id);
          life.run(account.id);scheduleJobs.run(account.id);
        } catch(error) {
          console.error('Workspace maintenance failed:',account.id,error.message);
        }
      }
      try{await walletCards.dispatch();}catch(error){console.error('Automatic wallet charging failed:',error.message);}
      lastMaintenance=Date.now();
    }
    try { telnyxCalls.settle();await importedAudio.run();await attachmentForwards.run();await deliveries.dispatch(); } catch(error) {console.error('Delivery worker failed:',error.message);}
    await pause(100);
  }
  db.close();
  process.exit(0);
}
const pageAliases={
  '/dashboard':'/overview','/sites':'/websites','/clients':'/renters','/routing':'/handling',
  '/wallet':'/workspace-tools?tab=commerce',

  '/numbers/buy':'/workspace-tools?tab=numbers',
'/disputes':'/invoices?tab=disputes',
  '/settings/account':'/settings','/settings/team':'/settings?tab=team',
  '/settings/security':'/settings?tab=login',
  '/settings/plan':'/settings?tab=billing',
  '/settings/integrations':'/settings?tab=integrations','/settings/developer-legacy':'/operations'
};
const assets = {
  '/settings/email-alerts':['index.html','text/html'],
  '/alerts.js':['alerts.js','text/javascript'],
  '/tcpa':['index.html','text/html'],
  '/screening.js':['screening.js','text/javascript'],
  '/start':['index.html','text/html'],
  '/setup/tenant':['index.html','text/html'],
  '/setup/buyer':['index.html','text/html'],
  '/setup/forward':['index.html','text/html'],
  '/calls/bulk':['index.html','text/html'],
  '/customers/contact':['index.html','text/html'],
  '/application.js':['application.js','text/javascript'],
  '/reporting.js':['reporting.js','text/javascript'],
  '/reporting-model.js':['reporting-model.js','text/javascript'],
  '/report-charts.js':['report-charts.js','text/javascript'],
  '/role-model.js':['role-model.js','text/javascript'],
  '/financial-pages.js':['financial-pages.js','text/javascript'],
  '/rtb':['index.html','text/html'],
  '/operations-pages.js':['operations-pages.js','text/javascript'],
  '/settings/branding':['index.html','text/html'],
  '/branding.js':['branding.js','text/javascript'],
  '/settings/developers':['index.html','text/html'],
  '/developers.js':['developers.js','text/javascript'],
  '/settings/phone-app':['index.html','text/html'],
  '/phone-app.js':['phone-app.js','text/javascript'],
  '/phone-sw.js':['phone-sw.js','text/javascript'],
  '/manifest.webmanifest':['manifest.webmanifest','application/manifest+json'],
  '/brand/favicons/favicon-192.png':['brand/favicons/favicon-192.png','image/png'],
  '/brand/favicons/favicon-512.png':['brand/favicons/favicon-512.png','image/png'],
  '/invoice':['index.html','text/html'],
  '/payouts':['index.html','text/html'],
  '/settings/activity':['index.html','text/html'],
  '/blocklist':['index.html','text/html'],
  '/flows':['index.html','text/html'],
  '/flows/audio':['index.html','text/html'],
  '/flows.js':['flows.js','text/javascript'],
  '/targets': ['index.html','text/html'],
  '/targets/new': ['index.html','text/html'],
  '/targets/groups': ['index.html','text/html'],
  '/value-lists': ['index.html','text/html'],
  '/workbench.js': ['workbench.js','text/javascript'],
  '/settings/tracking-pixels': ['index.html','text/html'],
  '/settings/logins': ['index.html','text/html'],
  '/integration-workbench.js': ['integration-workbench.js','text/javascript'],
  '/settings/subscription':['index.html','text/html'],
  '/plan-checkout.js':['plan-checkout.js','text/javascript'],
  '/wallet-card.js':['wallet-card.js','text/javascript'],
  '/payments/card':['index.html','text/html'],
  '/merchant-payments.js':['merchant-payments.js','text/javascript'],
  '/settings/payments':['index.html','text/html'],
  '/numbers/port':['index.html','text/html'],
  '/port-workbench.js':['port-workbench.js','text/javascript'],
  '/numbers/native':['index.html','text/html'],
  '/native-numbers.js':['native-numbers.js','text/javascript'],
  '/live': ['index.html','text/html'],
  '/reports/dial-insights': ['index.html','text/html'],
  '/reports/number-pools': ['index.html','text/html'],
  '/insights': ['index.html','text/html'],
  '/diagnostics.js': ['diagnostics.js','text/javascript'],
  '/calls/import': ['index.html','text/html'],
  '/call-import.js': ['call-import.js','text/javascript'],
  '/workspace-tools': ['index.html', 'text/html'],
  '/reset': ['index.html', 'text/html'],
  '/register': ['index.html', 'text/html'],
  '/tools.js': ['tools.js', 'text/javascript'],
  '/settings': ['index.html', 'text/html'],
  '/websites': ['index.html', 'text/html'],
  '/renters': ['index.html', 'text/html'],
  '/buyers': ['index.html', 'text/html'],
  '/payments':['index.html','text/html'],
  '/wallet-checkout.js':['wallet-checkout.js','text/javascript'],
  '/messages/uploads':['index.html','text/html'],
  '/message-uploads.js':['message-uploads.js','text/javascript'],
  '/settings/crm-delivery':['index.html','text/html'],
  '/crm-delivery.js':['crm-delivery.js','text/javascript'],
  '/settings/ad-conversions':['index.html','text/html'],
  '/ad-conversions.js':['ad-conversions.js','text/javascript'],
  '/ai-insights.js':['ai-insights.js','text/javascript'],
  '/settings/telephony':['index.html','text/html'],
  '/telephony.js':['telephony.js','text/javascript'],
  '/customers/notifications':['index.html','text/html'],
  '/customer-notifications.js':['customer-notifications.js','text/javascript'],
  '/settings/move-from-ringba':['index.html','text/html'],
  '/migration.js':['migration.js','text/javascript'],
  '/buyers/connections':['index.html','text/html'],
  '/buyer-connections.js':['buyer-connections.js','text/javascript'],
  '/billing-schedules':['index.html','text/html'],
  '/billing-schedules.js':['billing-schedules.js','text/javascript'],
  '/routing-rules.js':['routing-rules.js','text/javascript'],
  '/handling': ['index.html', 'text/html'],
  '/invoices': ['index.html', 'text/html'],
  '/manage.js': ['manage.js', 'text/javascript'],
  '/dates.js': ['dates.js', 'text/javascript'],
  '/overview': ['index.html', 'text/html'],
  '/calls': ['index.html', 'text/html'],
  '/numbers': ['index.html', 'text/html'],
  '/dialer': ['index.html', 'text/html'],
  '/messages/media':['index.html','text/html'],
  '/platform-risk.js':['platform-risk.js','text/javascript'],
  '/flow-experiments.js':['flow-experiments.js','text/javascript'],
  '/call-log.js':['call-log.js','text/javascript'],
  '/message-media.js':['message-media.js','text/javascript'],
  '/messages/outbox':['index.html','text/html'],
  '/outbound-messaging.js':['outbound-messaging.js','text/javascript'],
  '/messages': ['index.html', 'text/html'],
  '/reports': ['index.html', 'text/html'],
  '/console.js': ['console.js', 'text/javascript'],
  '/console.css': ['console.css', 'text/css'],
  '/admin': ['index.html', 'text/html'],
  '/call': ['index.html', 'text/html'],
  '/activity': ['index.html', 'text/html'],
  '/': ['home.html', 'text/html'],
  '/home.css': ['home.css', 'text/css'],
  '/home.js': ['home.js', 'text/javascript'],
  '/tracking.js': ['tracking.js', 'text/javascript'],
  '/ringonyx-mark.svg': ['ringonyx-mark.svg', 'image/svg+xml'],
  '/ringonyx-icons.svg': ['ringonyx-icons.svg', 'image/svg+xml'],
  '/brand.css': ['brand.css', 'text/css'],
  '/brand/favicons/favicon-32.png': ['brand/favicons/favicon-32.png', 'image/png'],
  '/brand/favicons/favicon-180.png': ['brand/favicons/favicon-180.png', 'image/png'],
  '/app': ['index.html', 'text/html'],
  '/network': ['index.html', 'text/html'],
  '/leads': ['index.html', 'text/html'],
  '/analytics': ['index.html', 'text/html'],
  '/operations': ['index.html', 'text/html'],
  '/intake': ['intake.html', 'text/html'],
  '/intake.js': ['intake.js', 'text/javascript'],
  '/communications': ['index.html', 'text/html'],
  '/partner': ['index.html', 'text/html'],
  '/portal': ['index.html', 'text/html'],
  '/app.js': ['app.js', 'text/javascript'],
  '/style.css': ['style.css', 'text/css']
};
const routeHost=hostRouting({enabled:production,
  publicHost:process.env.RINGONYX_PUBLIC_HOST || 'ringonyx.com',
  appHost:process.env.RINGONYX_APP_HOST || 'app.ringonyx.com',
  customerPages:new Set([...Object.entries(assets).filter(([path,[file]])=>file==='index.html' && path!=='/admin').map(([path])=>path),...Object.keys(pageAliases)])});
const server = createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  const json = (data, status = 200) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
  };
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    const adminOrigin = Boolean(adminHost && req.headers.host?.toLowerCase().replace(/:\d+$/, '') === adminHost);
    const portalDomain=brandJobs.bound(req.headers.host);
    if(portalDomain){const staticAsset=Object.hasOwn(assets,pathname)&&assets[pathname][0]!=='index.html';if(pathname==='/'&&['GET','HEAD'].includes(req.method)){res.writeHead(302,{Location:'/portal'});return res.end();}if(!staticAsset&&!['/portal','/partner','/health','/api/public-brand','/api/login','/api/logout','/api/session','/api/renter-portal'].includes(pathname)&&!/^\/(?:brand-assets\/|api\/(?:portal\/|portal-audio\/|renter-audio\/|network-portal\/))/.test(pathname))fail('Unknown portal endpoint.',404);}
    if(req.method==='GET'&&pathname==='/api/public-brand')return json(portalDomain?brandJobs.public(portalDomain.account):null);
    const brandAsset=/^\/brand-assets\/([\w-]+)\/(logo|favicon)$/.exec(pathname);if(req.method==='GET'&&brandAsset){const asset=brandJobs.asset(brandAsset[1],brandAsset[2]);res.writeHead(200,{'Content-Type':asset.mime,'Content-Length':asset.bytes.length,'Content-Security-Policy':"default-src 'none'"});return res.end(Buffer.from(asset.bytes));}
    if ((!adminOrigin && ['/admin', '/api/admin'].includes(pathname)) ||
        (adminOrigin && pathname !== '/' && pathname !== '/health' && !adminPaths.has(pathname))) {
      fail('Unknown endpoint', 404);
    }
    if (adminOrigin && pathname === '/') {
      res.writeHead(302, { Location: '/admin' });
      return res.end();
    }
    const hostAction=routeHost(req.headers.host,req.method,req.url);
    if (hostAction) {
      if (!hostAction.location) fail('Unknown endpoint',hostAction.status);
      res.writeHead(hostAction.status,{Location:hostAction.location});
      return res.end();
    }
    if(Object.hasOwn(pageAliases,pathname)){
      if(!['GET','HEAD'].includes(req.method))fail('Unknown endpoint',404);
      const target=new URL(pageAliases[pathname],'http://localhost');
      for(const [key,value] of new URL(req.url,'http://localhost').searchParams)if(!target.searchParams.has(key))target.searchParams.append(key,value);
      res.writeHead(302,{Location:target.pathname+target.search});return res.end();
    }
    const flowMedia=/^\/flow-media\/([\w-]{43})$/.exec(pathname);if(flowMedia&&['GET','HEAD'].includes(req.method)){const f=liveFlows.media(flowMedia[1],req.headers.host);res.writeHead(200,{'Content-Type':f.mime,'Content-Length':f.bytes.length,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});return res.end(req.method==='HEAD'?undefined:f.bytes);}
    const carrierMedia=/^\/voice-media\/([\w-]{43})$/.exec(pathname);if(carrierMedia&&['GET','HEAD'].includes(req.method)){const file=promptLinks.serve(carrierMedia[1],req.headers.host);res.writeHead(200,{'Content-Type':file.mime,'Content-Length':file.bytes.length,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'"});return res.end(req.method==='HEAD'?undefined:file.bytes);}
    if (req.method === 'POST' && ['/webhooks/ringonyx/payment','/webhooks/ringonyx/events'].includes(pathname)) {
      const secret = process.env.RINGONYX_PAYMENT_EVENT_SECRET;
      if (!secret) fail('Payment events are not configured.',503);
      const timestamp = req.headers['x-ringonyx-timestamp'];
      if (!/^\d{10}$/.test(timestamp || '') || Math.abs(Date.now()/1000-Number(timestamp))>300) fail('Expired payment event.',403);
      const raw = await readBody(req);
      const expected = createHmac('sha256',secret).update(timestamp+'.'+raw).digest('hex');
      const signature = String(req.headers['x-ringonyx-signature'] || '');
      if (!/^[a-f0-9]{64}$/i.test(signature) || !timingSafeEqual(Buffer.from(expected),Buffer.from(signature.toLowerCase()))) fail('Invalid payment signature.',403);
      let event;
      try { event=JSON.parse(raw); } catch { fail('Invalid payment event.'); }
      if (event.type==='carrier') return json(numbers.event(event));
      if (event.type==='intelligence') return json(intelligenceJobs.event(event));
      if (event.type==='bid') return json(bidAuctions.event(event));
      if (event.type==='usage') {
        if (!query('SELECT id FROM accounts WHERE id=?',event.account).length) fail('Unknown workspace.',404);
        return json(shop.recordUsage(event.account,event));
      }
      if (event.type && event.type!=='payment') fail('Unknown provider event type.');
      return json(shop.settle(required(event.id,'event ID'),required(event.request,'payment request')));
    }
    if (req.method === 'GET' && pathname === '/health') {
      query('SELECT 1');
      return json({ status: 'ok' });
    }
    if(pathname==='/mcp'){
      if(req.headers.origin&&req.headers.origin!==(production?'https://':'http://')+req.headers.host)fail('MCP origin is not allowed.',403);
      const key=ops.authorize(req);
      const version=req.headers['mcp-protocol-version'];if(version&&!mcpVersions.includes(version))fail('Unsupported MCP protocol version.',400);
      if(req.method==='GET'){
        if(!String(req.headers.accept||'').includes('text/event-stream')){res.setHeader('Allow','GET, POST');return json({error:'MCP GET requires text/event-stream.'},405);}
        if(req.headers['last-event-id'])fail('This stateless stream does not support replay.',400);
        if((mcpStreams.get(key.id)||0)>=2||[...mcpStreams.values()].reduce((a,b)=>a+b,0)>=100)fail('MCP stream limit reached.',429);
        mcpStreams.set(key.id,(mcpStreams.get(key.id)||0)+1);
        res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','X-Accel-Buffering':'no'});
        res.write(': Ringonyx stateless MCP heartbeat stream; no subscriptions or replay\n\n');
        let closed=false;
        const cleanup=()=>{if(closed)return;closed=true;clearInterval(heartbeat);clearTimeout(expiry);const count=(mcpStreams.get(key.id)||1)-1;if(count)mcpStreams.set(key.id,count);else mcpStreams.delete(key.id);};
        const heartbeat=setInterval(()=>{if(!ops.keyActive(key)||res.writableLength>65536)return res.end();res.write(': heartbeat\n\n');},15000);
        const expiry=setTimeout(()=>res.end(),3600000);heartbeat.unref();expiry.unref();res.once('close',cleanup);return;
      }
      if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return json({error:'Use MCP GET or POST.'},405);}
      const accept=String(req.headers.accept||'');if(!accept.includes('application/json')||!accept.includes('text/event-stream'))fail('MCP Accept must include application/json and text/event-stream.',406);
      const response=httpMCP(await body(req),key,ops);if(response.status===202){res.writeHead(202);return res.end();}return json(response.body,response.status);
    }
    if(req.method==='POST'&&['/api/v1/sites','/api/v1/routing'].includes(pathname)){
      if(req.headers.origin&&req.headers.origin!==(production?'https://':'http://')+req.headers.host)fail('Request origin does not match this site.',403);
      const key=ops.authorize(req,'config:write'),input=await body(req);if(input.reference!==undefined)return json(ops.writeResource(key,pathname.endsWith('/sites')?'sites':'routing',input),pathname.endsWith('/sites')?201:200);return json(transaction(()=>{const result=pathname.endsWith('/sites')?addSite(key.account,input):routingPlans.save(key.account,required(input.site,'site'),input.routes);ops.audit({account:key.account,email:'api-key:'+key.id},pathname);return result;}),pathname.endsWith('/sites')?201:200);
    }
    if(req.method==='POST'&&pathname==='/api/v1/screen'){const key=ops.authorize(req,'screen');return json({data:screeningJobs.api(key.account,(await body(req,100000)).phones)});}
    if (req.method === 'GET' && ['/api/v1/sites','/api/v1/campaigns','/api/v1/calls','/api/v1/numbers','/api/v1/reports','/api/v1/config','/api/v1/scopes'].includes(pathname)) {
      return json(ops.resource(req, pathname === '/api/v1/scopes' ? null : pathname.split('/').at(-1)));
    }
    const visitor = /^\/tracking\/([\w-]+)$/.exec(pathname);
    if (visitor && req.method === 'POST') {
      res.setHeader('Access-Control-Allow-Origin', '*');
      return json(tracking.lease(visitor[1], await body(req)));
    }
    if (['/webhooks/twilio/voice','/webhooks/twilio/voice/challenge'].includes(pathname) && query("SELECT key FROM platform_settings WHERE key='voice' AND value='paused'").length) {
      fail('Inbound voice is paused.', 503);
    }
    const publicAttachment=/^\/message-attachments\/([a-f0-9]{64})\.(png|jpg|gif|webp|mp3|wav|mp4|pdf)$/.exec(pathname);if(publicAttachment&&['GET','HEAD'].includes(req.method)){const file=uploadFiles.publicFile(publicAttachment[1],publicAttachment[2]);res.writeHead(200,{'Content-Type':file.mime,'Content-Length':file.bytes.length,'Content-Disposition':'attachment; filename="'+file.name+'"','Cache-Control':'no-store','Content-Security-Policy':"sandbox; default-src 'none'"});return res.end(req.method==='HEAD'?undefined:file.bytes);}
    if (await handleVoice(req, res, pathname)) return;
    if(pathname==='/webhooks/stripe-connect'){if(req.method!=='POST')fail('Method not allowed.',405);if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))fail('Expected JSON.',415);return json(merchantMoney.receive(await readBody(req,250000),req.headers['stripe-signature']));}
    if(pathname==='/webhooks/stripe'){if(req.method!=='POST')fail('Method not allowed.',405);if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))fail('Expected JSON.',415);const raw=await readBody(req,250000),wallet=stripeMoney.receive(raw,req.headers['stripe-signature']),plans=planPayments.receive(raw,req.headers['stripe-signature']),cards=walletCards.receive(raw,req.headers['stripe-signature']);return json({received:true,wallet,plans,cards});}
    if(pathname==='/webhooks/telnyx/ports'){if(req.method!=='POST')fail('Method not allowed.',405);if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))fail('Expected JSON.',415);return json(portChecks.receive(await readBody(req,100000),req.headers));}
    if(pathname==='/webhooks/telnyx/voice'){if(req.method!=='POST')fail('Method not allowed.',405);if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))fail('Expected JSON.',415);return json(telnyxCalls.receive(await readBody(req,100000),req.headers));}
    if(pathname==='/webhooks/telnyx/messages'){if(req.method!=='POST')fail('Method not allowed.',405);if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))fail('Expected JSON.',415);const raw=await readBody(req,100000);let type;try{type=JSON.parse(raw)?.data?.event_type;}catch{fail('Invalid JSON.');}return json(type==='message.received'?telnyxMessages.receive(raw,req.headers):outboundTexts.receive(raw,req.headers));}
    if (['POST','PUT','PATCH','DELETE'].includes(req.method) && req.headers.origin) {
      const expectedOrigin = (production ? 'https://' : 'http://') + req.headers.host;
      if (req.headers.origin !== expectedOrigin) fail('Request origin does not match this site.', 403);
    }
    if (req.method === 'GET' && Object.hasOwn(assets, pathname)) {
      const [file, type] = assets[pathname];
      res.writeHead(200, { 'Content-Type': type + '; charset=utf-8' });
      return res.end(readFileSync(new URL('./public/' + file, import.meta.url)));
    }
    const portal = /^\/api\/portal\/([\w-]+)$/.exec(pathname);
    const portalAudio=/^\/api\/portal-audio\/([\w-]+)\/([\w-]+)$/.exec(pathname);
    const renterAudio=/^\/api\/renter-audio\/([\w-]+)$/.exec(pathname);
    if (req.method==='GET' && (portalAudio || renterAudio)) {
      const renter=portalAudio ? query('SELECT id FROM renters WHERE portal=?',portalAudio[1])[0]?.id : access.session(req)?.renter;
      if (!renter) fail('Renter access required.',401);
      if(portalDomain&&query('SELECT account FROM renters WHERE id=?',renter)[0]?.account!==portalDomain.account)fail('Recording not found.',404);
      const row=life.renterRecording(renter,portalAudio ? portalAudio[2]:renterAudio[1]);
      res.writeHead(200,{'Content-Type':row.mime,'Content-Length':row.bytes.length});
      return res.end(Buffer.from(row.bytes));
    }
    if (req.method === 'POST' && pathname === '/api/team-accept') return json(manager.accept(await body(req)));
    if (req.method === 'POST' && pathname === '/api/register') return json(signup.request(await body(req),req.socket.remoteAddress),202);
    if (req.method === 'POST' && pathname === '/api/password-reset/request') return json(resets.request((await body(req)).email,req.socket.remoteAddress));
    if (req.method === 'POST' && pathname === '/api/password-reset/redeem') return json(resets.redeem(await body(req)));
    if (req.method === 'POST' && pathname === '/api/renter-accept') {
      const data = await body(req);
      return json(access.accept(required(data.invite, 'invitation'), data.password, fail));
    }
    const partner = /^\/api\/network-portal\/(buyer|publisher)\/([\w-]+)$/.exec(pathname);
    if (req.method === 'POST' && partner?.[1] === 'buyer') {
      return json(exchange.buyerDispute(partner[2], await body(req)));
    }
    if (req.method === 'GET' && partner) {
      const result = exchange.portal(partner[1], partner[2]);
      const table = partner[1] === 'buyer' ? 'buyers' : 'publisher_offers';
      const [workspace] = query('SELECT account FROM ' + table + ' WHERE token=?', partner[2]);
      if(portalDomain&&workspace.account!==portalDomain.account)fail('Portal not found.',404);
      result.brand = brandJobs.public(workspace.account);
      if (partner[1] === 'buyer'){result.leads=leads.buyerInbox(partner[2]);result.invoices=merchantMoney.links(workspace.account,'buyer',result.invoices);}
      return json(result);
    }
    const intake = /^\/api\/intake\/([\w-]+)$/.exec(pathname);
    if (req.method === 'POST' && intake) return json(leads.capturePublic(intake[1], await body(req)), 202);
    const publisherRequest = /^\/api\/publisher\/(ping|post)$/.exec(pathname);
    if (req.method === 'POST' && publisherRequest) {
      const token = /^Bearer ([\w-]+)$/.exec(req.headers.authorization || '')?.[1];
      if (!token) fail('Publisher credentials required.', 401);
      return json(exchange.publisherRequest(token, publisherRequest[1], await body(req)));
    }
    if (req.method === 'GET' && (portal || pathname === '/api/renter-portal')) {
      const renterId = access.session(req)?.renter;
      if (!portal && !renterId) fail('Sign in as a renter to continue.', 401);
      const [renter] = portal ? query('SELECT id, name, account FROM renters WHERE portal=?', portal[1])
        : query('SELECT id, name, account FROM renters WHERE id=?', renterId);
      if (!renter||portalDomain&&renter.account!==portalDomain.account) fail('Portal link not found', 404);
      const calls = query(routes.calls + ' WHERE a.renter=? AND s.account=? ORDER BY c.created DESC', renter.id, renter.account);
      for (const call of calls)for(const key of ['rule_decision','rule_revision','routing_steps','flow_trace','flow_revision','flow_terminal','group_decision','operator_note','operator_tags','disposition'])delete call[key];
      return json({ renter: renter.name, brand: brandJobs.public(renter.account), invoices: merchantMoney.links(renter.account,'renter',invoices.forRenter(renter.id)), calls, recordings:life.forRenter(renter.id) });
    }
    if (req.method === 'POST' && pathname === '/api/login') {
      return json(access.login(req, res, await body(req), fail, adminOrigin ? isAdmin : portalDomain?candidate=>candidate.account===portalDomain.account:undefined));
    }
    if (req.method === 'POST' && pathname === '/api/logout') {
      access.logout(req, res);
      return json({ signedOut: true });
    }
    let user = access.session(req) || (localKey && req.headers['x-ringonyx-operator'] === localKey
      ? { account: 'legacy', role: 'owner', workspace: 'Original workspace' } : null);
    if (!user) fail('Sign in to continue.', 401);
    if(portalDomain&&user.account!==portalDomain.account)fail('Unknown portal account.',403);
    if (pathname === '/api/admin') {
      if (!isAdmin(user)) fail('Platform administrator access required.', 403);
      if(req.method==='GET'){const params=Object.fromEntries(new URL(req.url,'http://localhost').searchParams);if(params.riskFeedRows)return json(riskFeedJobs.rows(user,{...params,id:params.riskFeedRows}));if(params.riskFeedCsv)return streamCSV(res,riskFeedJobs.exportRows(user,{...params,id:params.riskFeedCsv}),'ringonyx-risk-feed.csv');if(params.feedVersionPage)return json({...riskFeedJobs.read(user,{page:params.feedVersionPage}),remote:remoteFeedJobs.read(user)});}
      if (req.method === 'GET') return json({
        riskFeed:{...riskFeedJobs.read(user),remote:remoteFeedJobs.read(user)},
        stripe:stripeMoney.platform(),
        providers:deliveries.providers,
        connections:query("SELECT c.account,c.provider,c.endpoint,c.enabled,c.secret IS NOT NULL AS hasSecret,c.updated,COALESCE(m.mode,'gateway') AS mode FROM integration_connections c LEFT JOIN integration_modes m ON m.account=c.account AND m.provider=c.provider ORDER BY c.account,c.provider"),
        configuration:{
          vault:Boolean(process.env.RINGONYX_VAULT_KEY),
          delivery:process.env.RINGONYX_DELIVERY_ENABLED==='true',
          paymentEvents:Boolean(process.env.RINGONYX_PAYMENT_EVENT_SECRET)
        },
        accounts: query(`SELECT a.id, a.name, COALESCE(r.state,'approved') AS state
          FROM accounts a LEFT JOIN platform_review r ON r.account=a.id ORDER BY a.name`),
        users: query(`SELECT u.id, u.email, u.role, a.name AS workspace, d.user IS NOT NULL AS disabled
          FROM users u JOIN accounts a ON a.id=u.account LEFT JOIN platform_disabled_users d ON d.user=u.id ORDER BY u.email`),
        voice: {
          configured: Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.RINGONYX_VOICE_ORIGIN),
          paused: query("SELECT value FROM platform_settings WHERE key='voice'")[0]?.value === 'paused'
        }
      });
      if (req.method !== 'POST') fail('Method not allowed.', 405);
      const data = await body(req,6000000);
      if(['risk-remote-prepare','risk-remote-retrieve','risk-remote-cancel'].includes(data.action)){const method={'risk-remote-prepare':'prepare','risk-remote-retrieve':'retrieve','risk-remote-cancel':'cancel'}[data.action],result=await remoteFeedJobs[method](user,data);ops.audit(user,'platform/'+data.action);return json(result);}
      if(['risk-stage','risk-activate','risk-deactivate'].includes(data.action)){const result=riskFeedJobs[{ 'risk-stage':'stage','risk-activate':'activate','risk-deactivate':'deactivate' }[data.action]](user,data);ops.audit(user,'platform/'+data.action);return json(result);}
      if(data.action==='stripe-refund'){const result=await stripeMoney.refund({...data,cents:whole(data.cents,100000000)});ops.audit(user,'platform/stripe-refund');return json(result);}
      return json(transaction(() => {
        if (data.action === 'integration') {
          const account=required(data.account,'workspace');
          if (!query('SELECT id FROM accounts WHERE id=?',account).length) fail('Unknown workspace.',404);
          deliveries.write({...user,account},'connection',data);
        } else if (data.action === 'workspace') {
          const id = required(data.id, 'workspace');
          if (id === user.account) fail('Your admin workspace cannot be restricted.');
          if (!['approved', 'pending', 'suspended'].includes(data.state)) fail('Unknown approval state.');
          if (!query('SELECT id FROM accounts WHERE id=?', id).length) fail('Unknown workspace.', 404);
          run('INSERT INTO platform_review VALUES (?, ?) ON CONFLICT(account) DO UPDATE SET state=excluded.state', id, data.state);
          if (data.state==='approved') {
            for (const member of query("SELECT email FROM users WHERE account=? AND role='owner'",id)) {
              deliveries.enqueue(id,'email','approval:'+id+':'+member.email,{type:'account-approved',recipient:member.email});
            }
          }
          if (data.state !== 'approved') run('DELETE FROM sessions WHERE user IN (SELECT id FROM users WHERE account=?)', id);
        } else if (data.action === 'user') {
          const id = required(data.id, 'user');
          if (id === user.id) fail('Your administrator account cannot be disabled.');
          if (!['enabled', 'disabled'].includes(data.state)) fail('Unknown user state.');
          if (!query('SELECT id FROM users WHERE id=?', id).length) fail('Unknown user.', 404);
          if (data.state === 'disabled') {
            run('INSERT OR IGNORE INTO platform_disabled_users VALUES (?)', id);
            run('DELETE FROM sessions WHERE user=?', id);
          } else run('DELETE FROM platform_disabled_users WHERE user=?', id);
        } else if (data.action === 'voice') {
          if (!['enabled', 'paused'].includes(data.state)) fail('Unknown voice state.');
          run("INSERT INTO platform_settings VALUES ('voice', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", data.state);
        } else fail('Unknown admin action.');
        ops.audit(user, 'platform/' + data.action + '/' + data.state);
        return { saved: true };
      }));
    }
    if (req.method === 'GET' && pathname === '/api/session') {
      if (adminOrigin && !isAdmin(user)) fail('Platform administrator access required.', 403);
      return json({email:user.email,role:user.renter?'renter':user.role,workspace:user.workspace,...(!user.renter?permissions.session(user):{})});
    }
    permissions.guard(user,req.method,pathname);
    user=permissions.project(user,req.method,pathname);
    if(req.method==='GET'&&pathname==='/api/team-roles')return json({roles:permissions.model,assignable:permissions.assignableRoles});
    if (!user.renter && pathname === '/api/management' && req.method === 'GET') return json(manager.read(user));
    if (!user.renter && req.method === 'POST' && pathname.startsWith('/api/management/')) {
      const result = manager.write(user, pathname.slice('/api/management/'.length), await body(req));
      ops.audit(user, pathname);
      return json(result);
    }
    if(!user.renter&&pathname==='/api/phone-app'&&req.method==='GET')return json(phoneJobs.read(user));
    if(!user.renter&&pathname.startsWith('/api/phone-app/')&&req.method==='POST')return json(phoneJobs.write(user,pathname.slice('/api/phone-app/'.length),await body(req)));
    if(!user.renter&&pathname==='/api/email-alerts'){
      if(req.method==='GET')return json(alertJobs.read(user));
      if(req.method==='POST')return json(alertJobs.save(user,await body(req)));
    }
    if (req.method === 'POST' && user.role === 'viewer') fail('This account has read-only access.', 403);
    if (user.renter) fail('Use your renter portal.', 403);
    if(req.method==='GET'&&pathname==='/api/call-protection')return json(spikeJobs.read(user.account));
    if(req.method==='POST'&&pathname==='/api/call-protection')return json(spikeJobs.save(user,await body(req)));
    if(req.method==='GET'&&pathname==='/api/branding')return json(permissions.model[permissions.role(user)]?.includes('settings')?brandJobs.read(user.account):{brand:brandJobs.public(user.account),assets:[],domains:[]});
    if(req.method==='PUT'&&pathname==='/api/branding/upload'){const bytes=await readBodyBytes(req,2*1024*1024);return json(brandJobs.upload(user,new URL(req.url,'http://localhost').searchParams.get('kind'),String(req.headers['content-type']||'').split(';')[0],bytes));}
    if(req.method==='POST'&&pathname.startsWith('/api/branding/'))return json(await brandJobs.write(user,pathname.slice('/api/branding/'.length),await body(req)));
    if(req.method==='GET'&&pathname==='/api/overview')return json({setup:applicationJobs.read(user.account),invoices:[...invoices.list(user.account),...exchange.list(user.account,'viewer').invoices],openDisputes:query('SELECT COUNT(*) AS count FROM invoice_disputes d JOIN invoices i ON i.id=d.invoice WHERE i.account=? AND d.resolved IS NULL',user.account)[0].count+query('SELECT COUNT(*) AS count FROM network_invoice_disputes d JOIN network_invoices i ON i.id=d.invoice JOIN buyers b ON b.id=i.buyer WHERE b.account=? AND d.resolved IS NULL',user.account)[0].count,fullTargets:workbench.status(user.account).filter(t=>t.reasons.some(r=>r.includes('limit reached'))).length,money:query(`SELECT c.created,ch.cents AS revenue,0 AS payout FROM charges ch JOIN calls c ON c.id=ch.call JOIN sites s ON s.id=c.site WHERE s.account=? UNION ALL SELECT created,revenue,payout FROM network_calls WHERE account=? UNION ALL SELECT created,cents,0 FROM booking_charges WHERE account=? UNION ALL SELECT i.created,r.cents,0 FROM invoice_rent r JOIN invoices i ON i.id=r.invoice WHERE i.account=?`,user.account,user.account,user.account,user.account),costs:query('SELECT created,cents FROM usage_events WHERE account=?',user.account)});
    if (req.method === 'GET' && pathname === '/api/workspace-tools') {
      return json({ commerce:permissions.role(user)==='owner'?shop.read(user.account):{restricted:true}, delivery:deliveries.read(user.account),
        lifecycle:life.read(user.account), policies:policies.list(user.account),
        revisions:routingPlans.revisions(user.account),numbers:numbers.read(user.account),intelligence:intelligenceJobs.read(user.account),
        auctions:bidAuctions.read(user.account) });
    }
    if(pathname==='/api/plan-checkout'||pathname.startsWith('/api/plan-checkout/')){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);if(req.method==='GET')return json({...planPayments.read(user.account),requests:shop.read(user.account).requests});if(req.method==='POST'){if(!['/api/plan-checkout/cancel','/api/plan-checkout/create','/api/plan-checkout/reconcile'].includes(pathname))fail('Unknown plan checkout operation.',404);const result=pathname.endsWith('/cancel')?await planPayments.cancel(user):pathname.endsWith('/reconcile')?await planPayments.reconcile(user,await body(req)):await planPayments.checkout(user,await body(req));ops.audit(user,pathname);return json(result);}}
    if(req.method==='GET'&&pathname==='/api/wallet-checkout'){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);return json({...stripeMoney.read(user.account),requests:shop.read(user.account).requests,wallet:shop.balance(user.account)});}
    if(req.method==='POST'&&pathname==='/api/wallet-checkout/create'){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);const result=await stripeMoney.checkout(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='POST'&&pathname==='/api/voice/telnyx-hangup'){const result=telnyxCalls.hangup(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(pathname==='/api/ports/out'){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);if(req.method==='GET')return json(portOutJobs.read(user,new URL(req.url,'http://localhost').searchParams.get('id')));}
    if(req.method==='POST'&&['/api/ports/out-attach','/api/ports/out-reconcile','/api/ports/out-decide'].includes(pathname)){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);const operation=pathname.split('-').pop(),result=await portOutJobs[{attach:'attach',reconcile:'reconcile',decide:'decide'}[operation]](user,await body(req));ops.audit(user,pathname);return json(result);}
    if(pathname==='/api/wallet-card'||pathname.startsWith('/api/wallet-card/')){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);if(req.method==='GET'&&pathname==='/api/wallet-card')return json(walletCards.read(user));if(req.method==='POST'){const method={'setup':'setup','recover-customer':'recoverCustomer','reconcile-setup':'reconcileSetup','consent':'consent','forget':'forget','reconcile':'reconcile'}[pathname.split('/').pop()];if(!method)fail('Unknown saved-card operation.',404);const result=await walletCards[method](user,await body(req));ops.audit(user,pathname);return json(result);}}
    if(pathname==='/api/merchant-payments'||pathname.startsWith('/api/merchant-payments/')){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);if(req.method==='GET'&&pathname==='/api/merchant-payments')return json({...merchantMoney.read(user),oauth:merchantAuth.read(user),disputes:merchantCases.read(user),evidenceFiles:evidenceFiles.read(user)});if(req.method==='POST'&&pathname.startsWith('/api/merchant-payments/evidence-file-')){const method={'evidence-file-prepare':'prepare','evidence-file-upload':'upload','evidence-file-reconcile':'reconcile','evidence-file-revoke':'revoke'}[pathname.split('/').pop()];if(!method)fail('Unknown evidence file operation.',404);const result=await evidenceFiles[method](user,await body(req));ops.audit(user,pathname);return json(result);}if(req.method==='POST'&&pathname.startsWith('/api/merchant-payments/dispute-')){const method={'dispute-reconcile':'reconcile','dispute-prepare':'prepare','dispute-dispatch':'dispatch','dispute-reconcile-request':'reconcileRequest','dispute-cancel':'cancel','dispute-close-prepare':'prepareClose','dispute-close-dispatch':'dispatchClose','dispute-close-reconcile':'reconcileClose','dispute-close-cancel':'cancelClose'}[pathname.split('/').pop()];if(!method)fail('Unknown dispute operation.',404);const data=await body(req,70000),result=await merchantCases[method](user,method==='reconcile'?data.id:data);ops.audit(user,pathname);return json(result);}if(req.method==='POST'&&pathname==='/api/merchant-payments/oauth-start')return json(merchantAuth.start(user,await body(req)));if(req.method==='GET'&&pathname==='/api/merchant-payments/oauth-callback'){res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');const params=new URL(req.url,'http://localhost').searchParams;for(const name of ['code','state','error'])if(params.getAll(name).length>1)fail('Ambiguous merchant authorization callback.');const result=await merchantAuth.finish(user,Object.fromEntries(params));ops.audit(user,'merchant-oauth/'+(result.denied?'denied':'connected'));res.writeHead(303,{Location:'/settings/payments?oauth='+(result.denied?'denied':'connected'),'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});return res.end();}if(req.method==='POST'){const method={'create':'create','reconcile-account':'reconcileAccount','onboard':'onboard','checkout':'checkout','reconcile-checkout':'reconcileCheckout','refund':'refund','reconcile-refund':'reconcileRefund'}[pathname.split('/').pop()];if(!method)fail('Unknown merchant payment operation.',404);const result=await merchantMoney[method](user,await body(req));ops.audit(user,pathname);return json(result);}}
    if(pathname==='/api/ports/enrollment'){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);if(req.method==='GET')return json(portEnroll.read(user,new URL(req.url,'http://localhost').searchParams.get('id')));if(req.method==='POST'){const result=await portEnroll.enroll(user,await body(req));ops.audit(user,pathname);return json(result);}}
    if(pathname==='/api/ports/submission'){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);if(req.method==='GET')return json(portSubmit.read(user,new URL(req.url,'http://localhost').searchParams.get('id')));if(req.method==='POST'){const result=await portSubmit.submit(user,await body(req));ops.audit(user,pathname);return json(result);}}
    if(req.method==='POST'&&pathname==='/api/ports/submission-reconcile'){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);const result=await portSubmit.reconcile(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='POST'&&pathname==='/api/ports/track'){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);const result=portChecks.track(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='POST'&&['/api/ports/native-upload','/api/ports/document-reconcile','/api/ports/link-documents','/api/ports/native-fulfil'].includes(pathname)){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);const action=pathname.split('/').pop(),method={'native-upload':'upload','document-reconcile':'documentReconcile','link-documents':'linkDocuments','native-fulfil':'fulfil'}[action],result=await portChecks[method](user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='POST'&&['/api/ports/native-draft','/api/ports/native-reconcile'].includes(pathname)){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);const payload=await body(req),result=await(pathname.endsWith('native-draft')?portChecks.draft(user,payload):portChecks.reconcile(user,payload));ops.audit(user,pathname);return json(result);}
    if(pathname==='/api/ports/eligibility'){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);if(req.method==='GET')return json(portChecks.read(user,new URL(req.url,'http://localhost').searchParams.get('id')));if(req.method==='POST'){const result=await portChecks.check(user,await body(req));ops.audit(user,pathname);return json(result);}}
    if(pathname==='/api/ports'||pathname.startsWith('/api/ports/')){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);const params=new URL(req.url,'http://localhost').searchParams;if(req.method==='GET'){if(pathname==='/api/ports/document')return json(portCases.document(user,params.get('id')));return json(params.has('id')?portCases.detail(user,params.get('id')):portCases.read(user));}if(req.method==='POST'){const result=portCases.write(user,pathname.slice('/api/ports/'.length),await body(req,7100000));ops.audit(user,pathname);return json(result);}}
    if(pathname==='/api/native-numbers/batches'){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);if(req.method==='GET')return json({batches:releaseBatchJobs.read(user),candidates:releaseBatchJobs.candidates(user)});}
    if(req.method==='POST'&&pathname.startsWith('/api/native-numbers/batches/')){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);const action=pathname.split('/').at(-1);if(!['create','stage','advance','reconcile','reset','skip'].includes(action))fail('Unknown batch action.',404);const result=await releaseBatchJobs[action](user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/native-numbers')return json({...nativeNumbers.read(user.account),billing:numberFees.read(user.account)});
    if(req.method==='POST'&&pathname==='/api/native-numbers/submit'){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);const result=await nativeNumbers.submit(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='POST'&&pathname==='/api/native-numbers/reconcile'){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);const result=await nativeNumbers.reconcile(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/recording-imports')return json(importedAudio.read(user.account,new URL(req.url,'http://localhost').searchParams.get('call'),user));
    if(req.method==='POST'&&pathname==='/api/recording-imports/queue'){const result=importedAudio.queue(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='POST'&&pathname==='/api/recording-imports/cancel'){const result=importedAudio.cancel(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='POST'&&pathname==='/api/recording-imports/retry'){const result=importedAudio.retry(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/voice/telnyx-timings')return json(telnyxTimings.read(user.account,new URL(req.url,'http://localhost').searchParams.get('call')));
    if(req.method==='GET'&&pathname==='/api/voice/twilio-timings')return json([...legEvents.read(user.account,new URL(req.url,'http://localhost').searchParams.get('call')),...basicProgress.read(user.account,new URL(req.url,'http://localhost').searchParams.get('call'))]);
    if(req.method==='GET'&&pathname==='/api/voice/twilio-menu')return json(twilioRoutes.menuRead(user.account,new URL(req.url,'http://localhost').searchParams.get('call')));
    if(req.method==='GET'&&pathname==='/api/voice/twilio-recordings')return json(twilioMedia.read(user.account,new URL(req.url,'http://localhost').searchParams.get('call')));
    if(req.method==='POST'&&pathname==='/api/voice/twilio-recording-fetch')return json(await twilioMedia.retrieve(user,await body(req)));
    if(req.method==='GET'&&pathname==='/api/voice/carrier-composition')return json(carrierPlans.read(user.account,new URL(req.url,'http://localhost').searchParams.get('call')));
    if(req.method==='GET'&&pathname==='/api/voice/telnyx-parallel')return json(telnyxParallelJobs.read(user.account,new URL(req.url,'http://localhost').searchParams.get('call')));
    if(req.method==='GET'&&pathname==='/api/voice/telnyx-fallback')return json(telnyxFallbackJobs.read(user.account,new URL(req.url,'http://localhost').searchParams.get('call')));
    if(req.method==='POST'&&pathname==='/api/voice/voicemail-retrieve')return json(await voicemailFiles.retrieve(user,await body(req)));
    if(req.method==='GET'&&pathname==='/api/voice/voicemail')return json(voicemailFiles.read(user.account,new URL(req.url,'http://localhost').searchParams.get('id')));
    if(req.method==='GET'&&pathname==='/api/voice/buyer-routing')return json(buyerRoutes.read(user.account));
    if(req.method==='POST'&&pathname==='/api/voice/buyer-routing'){const result=buyerRoutes.save(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/voice/twilio-flow')return json(liveFlows.read(user.account,new URL(req.url,'http://localhost').searchParams.get('call')));
    if(req.method==='GET'&&pathname==='/api/voice/twilio-simultaneous')return json(simultaneousCalls.read(user.account));
    if(req.method==='GET'&&pathname==='/api/voice/twilio-attempts')return json(twilioRoutes.read(user.account,new URL(req.url,'http://localhost').searchParams.get('call')));
    if(req.method==='GET'&&pathname==='/api/voice/telnyx')return json({...telnyxCalls.read(user.account),parallelAttempts:telnyxParallelJobs.read(user.account),fallbackAttempts:telnyxFallbackJobs.read(user.account),targetTerms:query('SELECT call FROM telnyx_target_terms WHERE account=? ORDER BY created DESC LIMIT 100',user.account).map(row=>telnyxTerms.terms(user.account,row.call))});
    if(req.method==='POST'&&pathname==='/api/voice/telnyx-bind'){const result=telnyxCalls.bind(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='POST'&&pathname==='/api/voice/telnyx-reconcile'){if(user.role!=='owner')fail('Settings access required.',403);return json(telnyxCalls.settle(user.account));}
    if(req.method==='GET'&&pathname==='/api/customer-notifications'){const params=new URL(req.url,'http://localhost').searchParams;return json(customerAlerts.read(user.account,params.get('kind'),params.get('party')));}
    if(req.method==='POST'&&pathname==='/api/customer-notifications'){const result=customerAlerts.save(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='POST'&&pathname==='/api/customer-notifications/run'){if(user.role!=='owner')fail('Financial access required.',403);return json(customerAlerts.schedule(user.account));}
    if(req.method==='GET'&&pathname==='/api/migration/objects'){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);return json(migrations.objects(user.account,Object.fromEntries(new URL(req.url,'http://localhost').searchParams)));}
    if(req.method==='GET'&&pathname==='/api/migration/objects.csv'){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);return streamCSV(res,migrations.exportObjects(user.account,Object.fromEntries(new URL(req.url,'http://localhost').searchParams)),'ringonyx-migration-mappings.csv');}
    if(req.method==='GET'&&pathname==='/api/migration'){if(permissions.role(user)!=='owner')fail('Settings access required.',403);return json(migrations.read(user.account));}
    if(req.method==='POST'&&pathname.startsWith('/api/migration/')){const action=pathname.slice('/api/migration/'.length),data=await body(req,2100000);if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);const result=action==='inspect'?migrations.inspect(data):action==='preview'?migrations.preview(user,data):action==='commit'?migrations.commit(user,data.id):action==='discover'?await migrations.discover(user,data):fail('Unknown migration operation.',404);ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/buyer-connections'){if(user.role!=='owner')fail('Settings access required.',403);return json(buyerLinks.read(user.account));}
    if(req.method==='POST'&&pathname==='/api/buyer-connections'){const result=buyerLinks.save(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/messaging/attachment-forwarding')return json(attachmentForwards.read(user.account));
    if(req.method==='GET'&&pathname==='/api/messaging/transcoding')return json(mediaConversions.read(user.account));
    if(req.method==='GET'&&pathname==='/api/messaging/uploads')return json(uploadFiles.read(user.account));
    if(req.method==='GET'&&pathname==='/api/messaging/upload-file')return json(uploadFiles.file(user.account,new URL(req.url,'http://localhost').searchParams.get('id')));
    if(req.method==='POST'&&pathname==='/api/messaging/upload'){const result=uploadFiles.upload(user,await body(req,4500000));ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/messaging/media')return json(mediaFiles.read(user.account));
    if(req.method==='GET'&&pathname==='/api/messaging/media-file')return json(mediaFiles.file(user.account,new URL(req.url,'http://localhost').searchParams.get('id')));
    if(req.method==='GET'&&pathname==='/api/messaging/outbound')return json(outboundTexts.read(user.account));
    if(req.method==='POST'&&pathname.startsWith('/api/messaging/')){const action=pathname.slice('/api/messaging/'.length),data=await body(req);let result;if(action==='transcode')result=await mediaConversions.convert(user,data);else if(action==='attachment-forward-policy'){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);result=attachmentForwards.save(user,data);}else if(action==='attachment-forward-retry')result=attachmentForwards.retry(user,data);else if(action==='upload-share')result=uploadFiles.share(user,data);else if(action==='upload-revoke')result=uploadFiles.revoke(user,data);else if(action==='upload-delete')result=uploadFiles.remove(user,data);else if(action==='quote')result=outboundTexts.quote(user,data);else if(action==='send')result=outboundTexts.queue(user,data);else if(action==='cancel')result=outboundTexts.cancel(user,data);else if(action==='reconcile')result=await outboundTexts.reconcile(user,data);else if(action==='retry-forward')result=outboundTexts.retryForward(user,data);else if(action==='media-fetch')result=await mediaFiles.retrieve(user,data);else if(action==='media-retention')result=mediaFiles.retention(user,data);else fail('Unknown messaging operation.',404);ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/messaging-status')return json({telnyxConfigured:Boolean(deliveries.telnyxInbound(user.account)),received:query('SELECT COUNT(*) AS count FROM telnyx_message_receipts WHERE account=?',user.account)[0].count});
    if(req.method==='GET'&&pathname==='/api/customer-schedules')return json(scheduleJobs.read(user.account));
    if(req.method==='POST'&&pathname==='/api/customer-schedules'){const result=scheduleJobs.save(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='POST'&&pathname==='/api/customer-schedules/run'){if(user.role!=='owner')fail('Financial access required.',403);const result=scheduleJobs.run(user.account);ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/rule-auctions/options')return json({offers:query('SELECT id,name,payout FROM publisher_offers WHERE account=? ORDER BY name',user.account)});
    if(req.method==='GET'&&pathname==='/api/rule-auctions/evidence')return json(ruleBidJobs.read(user.account,new URL(req.url,'http://localhost').searchParams.get('auction')));
    if(req.method==='POST'&&pathname==='/api/routing-rules/auction'){const result=ruleBidJobs.open(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/routing-rules/versions')return json(rulePlans.versions(user.account,Object.fromEntries(new URL(req.url,'http://localhost').searchParams)));
    if(req.method==='GET'&&pathname==='/api/routing-rules/version')return json(rulePlans.version(user.account,Object.fromEntries(new URL(req.url,'http://localhost').searchParams)));
    if(req.method==='GET'&&pathname==='/api/routing-rules')return json(rulePlans.read(user.account));
    if(req.method==='POST'&&pathname.startsWith('/api/routing-rules/')){const result=rulePlans.write(user,pathname.slice('/api/routing-rules/'.length),await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/routing-workbench')return json(workbench.read(user.account));
    if(req.method==='GET'&&pathname==='/api/finance-workbench')return json(financeJobs.read(user.account));
    if(req.method==='POST'&&pathname.startsWith('/api/finance-workbench/')){const result=financeJobs.write(user,pathname.slice('/api/finance-workbench/'.length),await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/number-overview')return json(query(`SELECT s.*,COALESCE(m.quarantined,0) AS quarantined,COALESCE(m.monthly_cents,0) AS monthly_cents,r.name AS renter_name,COALESCE((SELECT b.name FROM setup_projects p JOIN buyers b ON b.id=p.party WHERE p.site=s.id AND p.kind='buyer' ORDER BY p.created DESC LIMIT 1),'') AS buyer_name,(SELECT group_concat(label,', ') FROM site_routes WHERE site=s.id) AS phones,(SELECT MAX(created) FROM calls WHERE site=s.id) AS last_call,(SELECT COUNT(*) FROM calls WHERE site=s.id AND created>=?) AS recent_calls,(SELECT COUNT(*) FROM inbound_messages WHERE site=s.id) AS texts,(SELECT g.name FROM site_target_groups l JOIN target_groups g ON g.id=l.group_id WHERE l.site=s.id) AS target_group,(SELECT r.name FROM site_routing_rules b JOIN routing_rules r ON r.id=b.rule WHERE b.site=s.id) AS routing_rule,(SELECT f.name FROM site_flows l JOIN call_flows f ON f.id=l.flow WHERE l.site=s.id) AS flow FROM sites s LEFT JOIN number_management m ON m.site=s.id LEFT JOIN assignments a ON a.site=s.id AND a.ended IS NULL LEFT JOIN renters r ON r.id=a.renter WHERE s.account=? ORDER BY s.name`,new Date(Date.now()-30*86400000).toISOString(),user.account));
    if(req.method==='GET'&&pathname==='/api/flow-experiments')return json(experimentReports.read(user.account,Object.fromEntries(new URL(req.url,'http://localhost').searchParams)));
    if(req.method==='GET'&&pathname==='/api/flow-experiments.csv')return streamCSV(res,experimentReports.export(user.account,Object.fromEntries(new URL(req.url,'http://localhost').searchParams)),'ringonyx-flow-experiments.csv');
    if(req.method==='GET'&&pathname==='/api/rtb-report')return json(auctionReports.read(user.account,Object.fromEntries(new URL(req.url,'http://localhost').searchParams)));
    if(req.method==='GET'&&pathname==='/api/rtb-report.csv')return streamCSV(res,auctionReports.export(user.account,Object.fromEntries(new URL(req.url,'http://localhost').searchParams)),'ringonyx-bidding.csv');
    if(req.method==='GET'&&pathname==='/api/rtb-metrics')return json({requests:query('SELECT kind,day,count FROM network_request_metrics WHERE account=? ORDER BY day DESC',user.account),auctions:bidAuctions.read(user.account),targets:query(`SELECT t.auction,t.buyer,b.name,r.cents,r.timely,j.state,j.error FROM auction_targets t JOIN auctions a ON a.id=t.auction JOIN buyers b ON b.id=t.buyer LEFT JOIN auction_bids r ON r.auction=t.auction AND r.buyer=t.buyer LEFT JOIN delivery_jobs j ON j.reference=t.auction || ':' || t.buyer AND j.provider='bidding' AND j.account=a.account WHERE a.account=? ORDER BY a.created DESC LIMIT 5000`,user.account)});
    if(req.method==='GET'&&pathname==='/api/reporting/summary')return json(reportPages.summary(user.account,new URL(req.url,'http://localhost').searchParams));
    if(req.method==='GET'&&pathname==='/api/reporting/groups')return json(reportPages.groups(user.account,new URL(req.url,'http://localhost').searchParams));
    if(req.method==='GET'&&pathname==='/api/reporting/export')return await streamCSV(res,reportPages.export(user.account,new URL(req.url,'http://localhost').searchParams),'ringonyx-report.csv');
    if(req.method==='GET'&&pathname==='/api/reporting/calls')return json(reportPages.read(user.account,new URL(req.url,'http://localhost').searchParams));
    if(req.method==='GET'&&pathname==='/api/reporting')return json({calls:query(routes.calls+' WHERE s.account=? ORDER BY c.created DESC',user.account),network:exchange.list(user.account,'viewer').calls,costs:query('SELECT created,cents,kind FROM usage_events WHERE account=?',user.account)});
    if(req.method==='POST'&&pathname==='/api/tracking-pixels/tag'){const result=pixels.registerTag(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/audit/export')return await streamCSV(res,auditStore.read(user.account,new URL(req.url,'http://localhost').searchParams,true),'ringonyx-activity.csv');
    if(req.method==='GET'&&pathname==='/api/audit')return json(auditStore.read(user.account,new URL(req.url,'http://localhost').searchParams));
    if(req.method==='POST'&&pathname==='/api/audit-retention'){const result=auditStore.save(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/application')return json(applicationJobs.read(user.account));
    if(req.method==='POST'&&pathname.startsWith('/api/application/')){const result=applicationJobs.write(user,pathname.slice('/api/application/'.length),await body(req,2500000));ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/crm-delivery')return json({...crmJobs.read(user.account),hubspot:hubspotLogs.read(user.account)});
    if(req.method==='GET'&&pathname==='/api/ai-insights')return json(conversationInsights.read(user.account,Object.fromEntries(new URL(req.url,'http://localhost').searchParams)));
    if(req.method==='GET'&&pathname==='/api/ai-insights.csv')return streamCSV(res,conversationInsights.export(user.account,Object.fromEntries(new URL(req.url,'http://localhost').searchParams)),'ringonyx-ai-insights.csv');
    if(req.method==='GET'&&pathname==='/api/ad-conversions')return json({...adJobs.read(user.account),adjustments:adChanges.read(user.account),canAdjust:permissions.role(user)==='owner'});
    if(req.method==='POST'&&['/api/ad-conversions/adjust','/api/ad-conversions/cancel'].includes(pathname)){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);const data=await body(req),result=pathname.endsWith('/adjust')?adChanges.queue(user,data):adChanges.cancel(user,data);ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/screening')return json(screeningJobs.read(user.account));
    if(req.method==='GET'&&pathname==='/api/screening/batch'){const id=new URL(req.url,'http://localhost').searchParams.get('id');return json(screeningJobs.batch(user.account,id));}
    if(req.method==='POST'&&pathname==='/api/screening/feed-policy'){if(permissions.role(user)!=='owner')fail('Workspace owner access required.',403);const result=riskFeedJobs.policy(user,await body(req));ops.audit(user,pathname);return json(result);}
    if(req.method==='POST'&&['/api/screening/provider-queue','/api/screening/provider-policy','/api/screening/provider-reconcile'].includes(pathname)){if(pathname.endsWith('provider-policy')&&permissions.role(user)!=='owner')fail('Workspace owner access required.',403);const input=await body(req,100000),result=pathname.endsWith('provider-queue')?riskJobs.queue(user,input,screeningJobs.read(user.account).settings.cache_days):pathname.endsWith('provider-policy')?riskJobs.enforcement(user,input):await riskJobs.reconcile(user,input);ops.audit(user,pathname);return json(result);}
    if(req.method==='POST'&&pathname.startsWith('/api/screening/')){const result=screeningJobs.write(user,pathname.slice('/api/screening/'.length),await body(req,6000000));ops.audit(user,pathname);return json(result);}
    if(req.method==='GET'&&pathname==='/api/flows')return json(flowPlans.read(user.account));
    if(req.method==='GET'&&pathname==='/api/flows/detail'){
      const params=new URL(req.url,'http://localhost').searchParams;return json(flowPlans.detail(user.account,params.get('id'),params.get('revision')||undefined));
    }
    const promptAudio=/^\/api\/flow-audio\/([\w-]+)$/.exec(pathname);
    if(req.method==='GET'&&promptAudio){const row=flowPlans.audio(user.account,promptAudio[1]);res.writeHead(200,{'Content-Type':row.mime,'Content-Length':row.bytes.length});return res.end(Buffer.from(row.bytes));}
    if(req.method==='PUT'&&pathname==='/api/flow-audio'){
      if(!['owner','operator'].includes(user.role))fail('Operator access required.',403);
      const bytes=await readBodyBytes(req,10*1024*1024);
      const result=flowPlans.upload(user,new URL(req.url,'http://localhost').searchParams.get('name'),String(req.headers['content-type']||'').split(';')[0],bytes);
      ops.audit(user,pathname);return json(result,201);
    }
    if(req.method==='POST'&&pathname.startsWith('/api/flows/')){
      const result=flowPlans.write(user,pathname.slice('/api/flows/'.length),await body(req,250000));ops.audit(user,pathname);return json(result);
    }
    if(req.method==='GET'&&pathname==='/api/call-import')return json(historyImports.read(user.account));
    if(req.method==='POST'&&pathname.startsWith('/api/call-import/')){
      const result=historyImports.write(user,pathname.slice('/api/call-import/'.length),await body(req,2500000));
      ops.audit(user,pathname);return json(result);
    }
    if(req.method==='GET'&&pathname==='/api/diagnostics'){
      return json({telnyxAttempts:new URL(req.url,'http://localhost').searchParams.get('carrier')==='true'?telnyxTimings.report(user.account):[],nativeAttempts:new URL(req.url,'http://localhost').searchParams.get('carrier')==='true'?[...legEvents.report(user.account),...basicProgress.report(user.account)].sort((a,b)=>b.call_created.localeCompare(a.call_created)).slice(0,5000):[],targets:workbench.status(user.account),
        pools:query(`SELECT s.id,s.name,COUNT(p.number) AS numbers,COUNT(l.number) AS leased FROM sites s LEFT JOIN tracking_pool p ON p.site=s.id LEFT JOIN number_leases l ON l.number=p.number AND l.expires>? WHERE s.account=? GROUP BY s.id`,Date.now(),user.account),
        poolEvents:query(`SELECT e.site,e.outcome,e.day,e.count FROM tracking_pool_daily e JOIN sites s ON s.id=e.site WHERE s.account=? ORDER BY e.day DESC LIMIT 2000`,user.account),
        intelligence:intelligenceJobs.read(user.account),
        attempts:query(`SELECT c.id,c.site,c.outcome,c.duration,c.created,s.name,r.destination,r.steps FROM calls c JOIN sites s ON s.id=c.site JOIN simulated_routes r ON r.call=c.id WHERE s.account=? ORDER BY c.created DESC LIMIT 5000`,user.account)});
    }
    if(req.method==='GET'&&pathname==='/api/search'){
      const term=(new URL(req.url,'http://localhost').searchParams.get('q')||'').trim().toLowerCase();
      if(term.length<2)return json([]);
      if(term.length>80)fail('Search is too long.');
      const results=[];
      for(const row of query('SELECT id,name,number FROM sites WHERE account=? AND instr(lower(name || number),?)>0 ORDER BY name LIMIT 6',user.account,term))results.push({kind:'Tracking number',label:row.name,detail:row.number,href:'/numbers?q='+encodeURIComponent(row.number)});
      for(const table of ['renters','buyers'])for(const row of query('SELECT id,name,destination FROM '+table+' WHERE account=? AND instr(lower(name || destination),?)>0 ORDER BY name LIMIT 6',user.account,term))results.push({kind:table==='renters'?'Tenant / renter':'Buyer',label:row.name,detail:row.destination,href:'/'+table+'?q='+encodeURIComponent(row.name)});
      for(const row of query('SELECT id,name,destination FROM reusable_targets WHERE account=? AND instr(lower(name || destination),?)>0 ORDER BY name LIMIT 6',user.account,term))results.push({kind:'Target',label:row.name,detail:row.destination,href:'/targets?q='+encodeURIComponent(row.name)});
      for(const row of query(`SELECT c.id,c.created,x.caller,s.name FROM calls c JOIN sites s ON s.id=c.site LEFT JOIN call_context x ON x.call=c.id WHERE s.account=? AND instr(lower(c.id || COALESCE(x.caller,'') || s.name),?)>0 ORDER BY c.created DESC LIMIT 6`,user.account,term))results.push({kind:'Call',label:row.caller||row.name,detail:row.created,href:'/call?id='+encodeURIComponent(row.id)});
      return json(results);
    }
    if(req.method==='GET'&&pathname==='/api/tracking-pixels')return json(pixels.read(user.account));
    if(req.method==='POST'&&pathname==='/api/tracking-pixels'){
      const result=pixels.save(user,await body(req));ops.audit(user,pathname);return json(result);
    }
    if(req.method==='POST'&&pathname==='/api/tracking-pixels/retry'){
      if(user.role!=='owner')fail('Workspace owner access required.',403);
      const data=await body(req);
      if(!['incoming','connected','converted'].includes(data.event))fail('Invalid pixel event.');
      const pending=pixels.read(user.account).errors.some(row=>row.call===data.call&&row.event===data.event);
      if(!pending)fail('Unknown pixel template failure.',404);
      pixels.emit(user.account,data.call,data.event);ops.audit(user,pathname);return json({retried:true});
    }
    if(req.method==='GET'&&pathname==='/api/routing-workbench/values')return json(workbench.values(user.account,new URL(req.url,'http://localhost').searchParams.get('id')));
    if(req.method==='POST'&&pathname.startsWith('/api/routing-workbench/')){
      const result=workbench.write(user,pathname.slice('/api/routing-workbench/'.length),await body(req,pathname.endsWith('/list-save')?2500000:16384));
      ops.audit(user,pathname);return json(result);
    }
    if (req.method === 'POST' && pathname.startsWith('/api/workspace-tools/')) {
      res.once('finish',()=>{ if(res.statusCode<300) {
        try { ops.audit(user,pathname); } catch(error) { console.error('Audit record failed:',error.message); }
      }});
      const action=pathname.slice('/api/workspace-tools/'.length);
      const data=await body(req);
      const [group, operation]=action.split('/');
      if (group==='commerce') return json(shop.write(user,operation,data));
      if (group==='delivery') return json(deliveries.write(user,operation,data));
      if (group==='lifecycle') return json(life.write(user,operation,data));
      if (group==='numbers') return json(numbers.write(user,operation,data));
      if (group==='intelligence' && operation==='request') return json(intelligenceJobs.request(user,data));
      if (group==='auction' && operation==='open') return json(bidAuctions.open(user,data));
      if (group==='policy') {
        if (user.role==='viewer') fail('Read-only account.',403);
        return json(policies.save(user.account,data));
      }
      if (group==='flow' && operation==='restore') {
        if (user.role==='viewer') fail('Read-only account.',403);
        return json(routingPlans.restore(user.account,required(data.id,'version')));
      }
      fail('Unknown workspace tool.',404);
    }
    const recording=/^\/api\/recordings\/([\w-]+)$/.exec(pathname);
    if (req.method==='GET' && recording) {
      const row=life.recording(user.account,recording[1]);
      const bytes=Buffer.from(row.bytes);
      let start=0,end=bytes.length-1,code=200;
      if (req.headers.range) {
        const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
        if (!range) { res.writeHead(416,{'Content-Range':'bytes */'+bytes.length}); return res.end(); }
        start=Number(range[1]); end=range[2] ? Math.min(Number(range[2]),end):end;
        if (start>end || start>=bytes.length) { res.writeHead(416,{'Content-Range':'bytes */'+bytes.length}); return res.end(); }
        code=206;
        res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+bytes.length);
      }
      res.writeHead(code,{'Content-Type':row.mime,'Accept-Ranges':'bytes','Content-Length':end-start+1});
      return res.end(bytes.subarray(start,end+1));
    }
    const upload=/^\/api\/recordings\/call\/([\w-]+)$/.exec(pathname);
    if (req.method==='PUT' && upload) {
      if (!['owner','operator'].includes(user.role)) fail('Read-only account.',403);
      let size=0;
      const chunks=[];
      for await (const chunk of req.iterator({destroyOnReturn:false})) {
        size+=chunk.length;
        if (size>10*1024*1024) { req.resume(); fail('Maximum recording size is 10 MB.',413); }
        chunks.push(chunk);
      }
      return json(life.upload(user.account,upload[1],String(req.headers['content-type']||'').split(';')[0],Buffer.concat(chunks)),201);
    }
    if (req.method === 'GET' && pathname === '/api/call-detail') {
      const id = required(new URL(req.url, 'http://localhost').searchParams.get('id'), 'call');
      const [call] = query(routes.calls + ' WHERE s.account=? AND c.id=?', user.account, id);
      if (!call) fail('Unknown call.', 404);
      return json(call);
    }
    if (req.method === 'GET' && pathname === '/api/activity') {
      return json(query(`WITH scope(account) AS (VALUES (?))
        SELECT c.created AS time, 'Call received' AS event, c.id AS reference, c.source AS detail, NULL AS cents, 'call' AS channel
          FROM calls c JOIN sites s ON s.id=c.site JOIN scope x ON x.account=s.account
        UNION ALL SELECT t.created, 'Call completed', c.id, c.outcome, ch.cents, 'call'
          FROM call_completion_times t JOIN calls c ON c.id=t.call JOIN sites s ON s.id=c.site
          JOIN scope x ON x.account=s.account LEFT JOIN charges ch ON ch.call=c.id
        UNION ALL SELECT i.created, 'Renter call invoiced', l.call, i.id, l.cents, 'call'
          FROM invoice_lines l JOIN invoices i ON i.id=l.invoice JOIN scope x ON x.account=i.account
        UNION ALL SELECT e.created, 'Renter invoice ' || e.kind, i.id, e.reference, e.cents, 'invoice'
          FROM invoice_entries e JOIN invoices i ON i.id=e.invoice JOIN scope x ON x.account=i.account
        UNION ALL SELECT f.created,'Renter invoice refund',i.id,f.reference,-f.cents,'invoice' FROM merchant_invoice_refunds f JOIN invoices i ON i.id=f.invoice JOIN scope x ON x.account=i.account WHERE f.kind='renter'
        UNION ALL SELECT b.created, 'Booking verified', b.call, b.reference, b.cents, 'call'
          FROM booking_charges b JOIN scope x ON x.account=b.account
        UNION ALL SELECT l.created, 'Web lead captured', l.id, l.source, NULL, 'web'
          FROM web_leads l JOIN sites s ON s.id=l.site JOIN scope x ON x.account=s.account
        UNION ALL SELECT d.created, 'Web lead delivered', l.id, b.name, d.cents, 'web'
          FROM lead_deliveries d JOIN web_leads l ON l.id=d.lead JOIN sites s ON s.id=l.site
          JOIN scope x ON x.account=s.account JOIN buyers b ON b.id=d.buyer
        UNION ALL SELECT c.created, 'Network routing decision', c.id, d.reason, d.bid, 'network'
          FROM network_calls c JOIN scope x ON x.account=c.account LEFT JOIN network_decisions d ON d.call=c.id
        UNION ALL SELECT t.created, 'Network call settled', c.id, c.outcome, c.revenue, 'network'
          FROM network_settlement_times t JOIN network_calls c ON c.id=t.call JOIN scope x ON x.account=c.account
        UNION ALL SELECT t.created, 'Publisher payout accrued', c.id, o.name, c.payout, 'network'
          FROM network_settlement_times t JOIN network_calls c ON c.id=t.call JOIN scope x ON x.account=c.account
          JOIN publisher_offers o ON o.id=c.offer WHERE c.payout>0
        UNION ALL SELECT e.created, 'Buyer prepaid deposit', b.id, e.reference, e.cents, 'buyer'
          FROM network_buyer_credit e JOIN buyers b ON b.id=e.buyer JOIN scope x ON x.account=b.account
        UNION ALL SELECT i.created, 'Network call invoiced', c.id, i.id, l.cents, 'network'
          FROM network_invoice_lines l JOIN network_invoices i ON i.id=l.invoice
          JOIN network_calls c ON c.id=l.call JOIN scope x ON x.account=c.account
        UNION ALL SELECT e.created, 'Buyer invoice ' || e.kind, i.id, e.reference, e.cents, 'invoice'
          FROM network_invoice_entries e JOIN network_invoices i ON i.id=e.invoice
          JOIN buyers b ON b.id=i.buyer JOIN scope x ON x.account=b.account
        UNION ALL SELECT f.created,'Buyer invoice refund',i.id,f.reference,-f.cents,'invoice' FROM merchant_invoice_refunds f JOIN network_invoices i ON i.id=f.invoice JOIN buyers b ON b.id=i.buyer JOIN scope x ON x.account=b.account WHERE f.kind='buyer'
        ORDER BY time DESC, channel, reference, event LIMIT 200`, user.account));
    }
    if (req.method === 'POST' && pathname.startsWith('/api/')) {
      res.once('finish', () => {
        if (res.statusCode >= 300) return;
        try { ops.audit(user, pathname.replace(/\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b/gi, ':id')); }
        catch (error) { console.error('Audit record failed:', error.message); }
      });
    }
    if (req.method === 'POST' && pathname === '/api/renter-invite') {
      if (user.role !== 'owner') fail('Workspace owner access required.', 403);
      const data = await body(req);
      return json(access.invite(user.account, required(data.renter, 'renter'), data.email, fail));
    }
    if (req.method === 'GET' && pathname === '/api/operations') return json(ops.read(user.account));
    if (req.method === 'POST' && pathname.startsWith('/api/operations/')) {
      return json(ops.write(user, pathname.slice('/api/operations/'.length), await body(req)));
    }
    if (req.method === 'GET' && ['/api/exports/crm.csv', '/api/exports/conversions.csv'].includes(pathname)) {
      const crm = pathname.endsWith('/crm.csv');
      const rows = crm ? leads.list(user.account) : insights.report(user.account).calls.filter(call => call.bookings > 0 || call.cents > 0);
      const fields = crm ? ['id', 'name', 'email', 'phone', 'source', 'campaign', 'channel', 'delivered']
        : ['id', 'created', 'source', 'campaign', 'cents', 'bookings'];
      res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="' + (crm ? 'crm.csv' : 'conversions.csv') + '"' });
      return res.end(csvExport(rows, fields));
    }
    if (req.method === 'GET' && pathname === '/api/analytics') {
      return json({ ...insights.report(user.account), invoices: invoices.list(user.account).map(({ cents, applied }) => ({ cents, applied })) });
    }
    if (req.method === 'POST' && pathname.startsWith('/api/analytics/')) {
      const data = await body(req);
      if (pathname.endsWith('/analyze')) {
        shop.check(user.account,'ai');
        const result=insights.analyze(user.account,data);
        shop.recordUsage(user.account,{reference:'analysis:'+randomUUID(),kind:'analysis',units:1,cents:0});
        return json(result);
      }
      if (pathname.endsWith('/review')) return json(insights.saveReview(user.account, user.email ?? 'local operator', data));
      if (pathname.endsWith('/profile')) return json(insights.profile(user.account, data));
      if (pathname.endsWith('/simulate')) return json(insights.simulate(user.account, data));
      fail('Unknown analytics operation.', 404);
    }
    if (req.method === 'GET' && pathname === '/api/leads') {
      return json({ leads: leads.list(user.account), quotes: leads.quotes(user.account),
        callSources: query(`SELECT c.source, COUNT(*) AS count FROM calls c
          JOIN sites s ON s.id=c.site WHERE s.account=? GROUP BY c.source`, user.account) });
    }
    if (req.method === 'POST' && pathname.startsWith('/api/leads/')) {
      const data = await body(req);
      if (pathname === '/api/leads/capture') return json(leads.capture(user.account, data));
      if (pathname === '/api/leads/ping') return json(leads.ping(user.account, data));
      if (pathname === '/api/leads/direct') return json(leads.deliver(user.account, data, 'direct'));
      if (pathname === '/api/leads/post') return json(leads.deliver(user.account, data, 'quoted'));
      fail('Unknown lead operation.', 404);
    }
    if (req.method === 'GET' && pathname === '/api/communications') return json(comms.list(user.account));
    if (req.method === 'POST' && pathname.startsWith('/api/communications/')) {
      return json(comms.write(user.account, pathname.slice('/api/communications/'.length), await body(req)));
    }
    if (pathname === '/api/tracking-pool') {
      if (req.method === 'GET') return json(tracking.list(user.account));
      if (req.method === 'POST') {
        const data = await body(req);
        return json(tracking.add(user.account, required(data.site, 'site'), data.number), 201);
      }
      fail('Method not allowed.', 405);
    }
    if (req.method === 'GET' && pathname === '/api/routing') return json(routingPlans.list(user.account));
    if(req.method==='POST'&&pathname==='/api/routing/menu-audio'){const data=await body(req);return json(routingPlans.saveMenuAudio(user.account,required(data.site,'site'),data.audio));}
    if (pathname === '/api/routing/menu') {
      if (req.method === 'GET') return json(routingPlans.menus(user.account));
      if (req.method === 'POST') {
        const data = await body(req);
        return json(routingPlans.saveMenu(user.account, required(data.site, 'site'), data));
      }
      fail('Method not allowed.', 405);
    }
    if (req.method === 'POST' && ['/api/routing', '/api/routing/preview'].includes(pathname)) {
      const data = await body(req);
      const site = required(data.site, 'site');
      if (!pathname.endsWith('/preview')) return json(routingPlans.save(user.account,site,data.routes));
      return json(previewRouting(user.account,site,data));
    }
    if (req.method === 'GET' && pathname === '/api/network') return json(exchange.list(user.account, user.role));
    if (req.method === 'POST' && pathname.startsWith('/api/network/')) {
      const action=pathname.slice('/api/network/'.length);
      const data=await body(req);
      permissions.guard(user,req.method,pathname,data);
      if (action==='buyers') shop.check(user.account,'partners');
      if (action==='publishers') shop.check(user.account,'publishers');
      if (action==='invoice-entry') life.guard(user.account,'buyer',data.invoice);
      return json(exchange.write(user.account,action,data));
    }
    if (pathname === '/api/rental-rates' && req.method === 'POST') {
      const data = await body(req);
      return json(invoices.setRent(user.account, required(data.renter, 'renter'),
        billingPeriod(data.period), whole(data.cents, 1_000_000_000)));
    }
    if (pathname === '/api/invoice-entries' && req.method === 'POST') {
      const data = await body(req);
      life.guard(user.account,'renter',data.invoice);
      const cents = whole(data.cents, 1_000_000_000);
      if (!cents || !['payment', 'credit'].includes(data.kind)) fail('Choose a payment or credit and enter a positive amount.');
      const reference = required(data.reference, 'reference');
      if (reference.startsWith('dispute:')) fail('Choose a different reference.');
      return json(invoices.apply(user.account, required(data.invoice, 'invoice'), { cents, kind: data.kind, reference }));
    }
    if (pathname === '/api/bookings') {
      if (req.method === 'GET') return json(invoices.bookings(user.account));
      if (req.method === 'POST') {
        const data = await body(req);
        const cents = whole(data.cents, 1_000_000_000);
        if (!cents) fail('Enter a positive booking charge.');
        return json(invoices.verifyBooking(user.account, user.email ?? 'local operator', {
          call: required(data.call, 'call'), reference: required(data.reference, 'booking reference'),
          evidence: required(data.evidence, 'verification evidence'), cents
        }), 201);
      }
      fail('Method not allowed.', 405);
    }
    if (pathname === '/api/disputes') {
      if (req.method === 'GET') return json(invoices.disputes(user.account));
      if (req.method === 'POST') {
        const data = await body(req);
        return json(invoices.openDispute(user.account, required(data.invoice, 'invoice'), required(data.reason, 'reason')), 201);
      }
      fail('Method not allowed.', 405);
    }
    if (pathname === '/api/disputes/resolve' && req.method === 'POST') {
      const data = await body(req);
      return json(invoices.resolveDispute(user.account, required(data.dispute, 'dispute'),
        required(data.resolution, 'resolution'), whole(data.cents, 1_000_000_000)));
    }
    if (pathname === '/api/invoices') {
      if (req.method === 'GET') return json(invoices.list(user.account));
      if (req.method === 'POST') {
        const data = await body(req);
        const period = data.period === '' || data.period === undefined ? null : billingPeriod(data.period);
        return json(invoices.create(user.account, required(data.renter, 'renter'), period), 201);
      }
      fail('Method not allowed.', 405);
    }
    if (req.method === 'POST' && pathname === '/api/voice/setup') {
      const data = await body(req);
      const source = required(data.source, 'source');
      return json(transaction(() => {
        const site = addSite(user.account, data);
        enableNumber(db, site.id, source);
        return { ...site, source };
      }), 201);
    }
    if (req.method === 'POST' && pathname === '/api/voice/numbers') {
      const data = await body(req);
      const site = required(data.site, 'site');
      const source = required(data.source, 'source');
      if (!query('SELECT id FROM sites WHERE id=? AND account=?', site, user.account).length) {
        fail('Unknown site.', 404);
      }
      enableNumber(db, site, source);
      return json({ site, source });
    }
    const done = /^\/api\/calls\/([\w-]+)\/complete$/.exec(pathname);
    if (req.method === 'POST' && done) {
      const data = await body(req);
      return json(transaction(() => {
        if (query('SELECT call FROM carrier_calls WHERE call=? UNION SELECT call FROM telnyx_voice_calls WHERE call=?', done[1],done[1]).length) fail('Unknown simulated call', 404);
        return complete(done[1], data, user.account);
      }));
    }
    const entity = pathname.split('/')[2];
    if (pathname !== '/api/' + entity || !Object.hasOwn(routes, entity)) fail('Unknown endpoint', 404);
    if (req.method === 'GET') {
      const sql = entity === 'renters' && user.role === 'viewer'
        ? 'SELECT id, name, destination FROM renters WHERE account=? ORDER BY name'
        : routes[entity];
      return json(query(sql + (entity === 'calls' ? ' WHERE s.account=? ORDER BY c.created DESC' : ''), user.account));
    }
    if (req.method === 'POST') return json(write(entity, await body(req), user.account), 201);
    fail('Method not allowed', 405);
  } catch (error) {
    if (!error.status) console.error(error);
    if(res.headersSent){res.destroy();return;}
    json({ error: error.status ? error.message : 'Internal server error' }, error.status || 500);
  }
});
const host = process.env.RINGONYX_HOST || '127.0.0.1';
server.listen(Number(process.env.PORT ?? 3000), host, () => {
  console.log('Ringonyx listening on http://' + host + ':' + server.address().port);
});
