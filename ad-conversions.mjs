import {adjustmentRequest} from './ad-adjustments.mjs';
import {createHash} from 'node:crypto';
const text=(value,label,max=2048)=>{if(typeof value!=='string'||!value.trim()||value.length>max)throw Error('Configure '+label+'.');return value;},hash=value=>createHash('sha256').update(value).digest('hex');
export function carrierAdIdentity(query,account,id){
 const row=query(`SELECT x.caller,c.outcome,COALESCE(ch.cents,0)+COALESCE((SELECT n.revenue FROM local_network_calls l JOIN network_calls n ON n.id=l.network_call WHERE l.call=c.id),0) AS revenueCents,(SELECT context FROM call_marketing_context WHERE call=c.id) AS marketing,EXISTS(SELECT 1 FROM carrier_calls WHERE call=c.id UNION SELECT 1 FROM telnyx_voice_calls WHERE call=c.id) AS carrier FROM calls c JOIN sites s ON s.id=c.site JOIN call_context x ON x.call=c.id LEFT JOIN charges ch ON ch.call=c.id WHERE c.id=? AND s.account=?`,id,account)[0];
 if(!row)return null;return {caller:row.caller,outcome:row.outcome,revenueCents:row.revenueCents,carrier:Boolean(row.carrier),attribution:row.marketing?JSON.parse(row.marketing):{}};
}
export function adRequest(provider,endpoint,c,payload,context={}){
 if(payload.type==='ad.adjustment')return adjustmentRequest(provider,endpoint,c,payload,context);
 if(!['google-ads','meta'].includes(provider))return null;
 const identity=context.adCall?.(payload.call?.id);if(payload.type!=='call.completed'||payload.call?.outcome!=='answered'||!Number.isSafeInteger(payload.call.revenueCents)||payload.call.revenueCents<1||!identity?.carrier||identity.outcome!=='answered'||identity.revenueCents!==payload.call.revenueCents||payload.id!=='call-completed:'+payload.call.id)throw Error('Only qualified signed-carrier calls can upload native conversions.');
 if(c.adUserDataConsent!==true)throw Error('Explicit advertising data consent configuration is required.');
 const event=text(payload.id,'event identity',200),created=Date.parse(payload.created),at=Date.parse(context.now);if(!Number.isFinite(created)||!Number.isFinite(at)||created>at+60000||new Date(created).toISOString()!==payload.created)throw Error('Invalid conversion event time.');
 const metadata={job:context.jobId,provider,event,call:payload.call.id,eventTime:new Date(created).toISOString()};if(typeof metadata.job!=='string')throw Error('A durable delivery identity is required.');
 const value=payload.call.revenueCents/100;
 if(provider==='google-ads'){
  if(c.service!=='google-ads-offline'||!/^v[1-9]\d{0,2}$/.test(c.apiVersion||'')||!/^\d{10}$/.test(c.customerId||'')||!/^\d{1,20}$/.test(c.conversionActionId||''))throw Error('Invalid Google Ads native configuration.');
  const url='https://googleads.googleapis.com/'+c.apiVersion+'/customers/'+c.customerId+':uploadClickConversions';if(new URL(endpoint).href!==url)throw Error('Google Ads endpoint must match the configured customer/version.');
  const click=['gclid','wbraid','gbraid'].find(key=>typeof payload.attribution?.[key]==='string'&&payload.attribution[key]);if(!click||payload.attribution[click].length>2048||identity.attribution?.[click]!==payload.attribution[click])throw Error('A captured Google click identifier is required.');
  const conversion={conversionAction:'customers/'+c.customerId+'/conversionActions/'+c.conversionActionId,conversionDateTime:new Date(created).toISOString().slice(0,19).replace('T',' ')+'+00:00',conversionValue:value,currencyCode:'USD',orderId:'ringonyx:'+event,[click]:payload.attribution[click],consent:{adUserData:'GRANTED',adPersonalization:c.adPersonalization===true?'GRANTED':'DENIED'}};
  const headers={'Content-Type':'application/json',Authorization:'Bearer '+text(c.accessToken,'Google access token'),'developer-token':text(c.developerToken,'Google developer token')};if(c.loginCustomerId){if(!/^\d{10}$/.test(c.loginCustomerId))throw Error('Invalid Google manager customer ID.');headers['login-customer-id']=c.loginCustomerId;}
  return {url,method:'POST',headers,body:JSON.stringify({partialFailure:true,conversions:[conversion]}),response:'json',result:'google-ads-conversion',conversion,adMetadata:{...metadata,proof:{endpoint:url,conversionAction:conversion.conversionAction,orderId:conversion.orderId}}};
 }
 if(c.service!=='meta-conversions'||!/^v[1-9]\d{0,2}\.\d{1,2}$/.test(c.apiVersion||'')||!/^\d{1,30}$/.test(c.pixelId||''))throw Error('Invalid Meta native configuration.');
 if(created<at-7*86400000)throw Error('Meta conversion is outside the seven-day upload window.');
 const url='https://graph.facebook.com/'+c.apiVersion+'/'+c.pixelId+'/events';if(new URL(endpoint).href!==url)throw Error('Meta endpoint must match the configured pixel/version.');
 if(!/^\+[1-9]\d{7,14}$/.test(identity.caller||''))throw Error('A valid signed-carrier caller number is required for Meta matching.');
 const conversion={event_name:'Lead',event_time:Math.floor(created/1000),event_id:'ringonyx:'+event,action_source:'phone_call',user_data:{ph:[hash(identity.caller.slice(1))]},custom_data:{currency:'USD',value}};
 return {url,method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({data:JSON.stringify([conversion]),access_token:text(c.accessToken,'Meta access token')}).toString(),response:'json',result:'meta-conversion',adMetadata:metadata};
}
export function adResult(request,body){
 if(!['google-ads-conversion','meta-conversion'].includes(request.result))return null;
 if(!body||typeof body!=='object'||Array.isArray(body))throw Error('Invalid ad conversion response.');
 let receipt='';if(request.result==='google-ads-conversion'){
  if(body.partialFailureError&&(body.partialFailureError.code??0)!==0)throw Error('Google Ads rejected the conversion in a partial-failure response.');const result=body.results?.[0],expected=request.conversion,click=['gclid','wbraid','gbraid'].find(key=>expected[key]);
  if(!Array.isArray(body.results)||body.results.length!==1||!result||result.conversionAction!==expected.conversionAction||result.conversionDateTime!==expected.conversionDateTime||result[click]!==expected[click])throw Error('Google Ads did not confirm the exact conversion identity.');
  receipt=body.jobId===undefined?'':String(body.jobId);
 }else{if(body.error||body.events_received!==1)throw Error('Meta did not acknowledge one conversion event.');receipt=typeof body.fbtrace_id==='string'?body.fbtrace_id:'';}
 return {type:'ad-conversion',...request.adMetadata,receipt:receipt.slice(0,200)};
}
export function adConversions(db,{query,run,fail,now}){
 db.exec(`CREATE TABLE IF NOT EXISTS ad_conversion_receipts(job TEXT PRIMARY KEY REFERENCES delivery_jobs(id),account TEXT NOT NULL REFERENCES accounts(id),provider TEXT NOT NULL,event TEXT NOT NULL,call TEXT NOT NULL REFERENCES calls(id),event_time TEXT NOT NULL,receipt TEXT NOT NULL,created TEXT NOT NULL,UNIQUE(account,provider,event));`);
 if(!query('PRAGMA table_info(ad_conversion_receipts)').some(c=>c.name==='proof'))db.exec('ALTER TABLE ad_conversion_receipts ADD COLUMN proof TEXT');
 return {
 accept(account,result){const job=query('SELECT provider,payload FROM delivery_jobs WHERE account=? AND id=?',account,result.job)[0];if(!job||!['google-ads','meta'].includes(job.provider)||job.provider!==result.provider)fail('Unknown conversion job.',404);const payload=JSON.parse(job.payload);if(payload.type!=='call.completed'||payload.id!==result.event||payload.call?.id!==result.call||payload.created!==result.eventTime)fail('Conversion receipt identity conflict.',409);const prior=query('SELECT * FROM ad_conversion_receipts WHERE account=? AND provider=? AND event=?',account,result.provider,result.event)[0];if(prior){if(prior.job!==result.job||prior.call!==result.call)fail('Conversion receipt replay conflict.',409);return {duplicate:true};}run('INSERT INTO ad_conversion_receipts(job,account,provider,event,call,event_time,receipt,created,proof) VALUES (?,?,?,?,?,?,?,?,?)',result.job,account,result.provider,result.event,result.call,result.eventTime,result.receipt,now(),result.provider==='google-ads'&&result.proof?JSON.stringify(result.proof):null);return {accepted:true};},
 read(account){return {connections:query("SELECT c.provider,c.enabled,c.updated,COALESCE(m.mode,'gateway') AS mode FROM integration_connections c LEFT JOIN integration_modes m ON m.account=c.account AND m.provider=c.provider WHERE c.account=? AND c.provider IN ('google-ads','meta')",account),receipts:query('SELECT job,provider,event,call,event_time,receipt,created,CASE WHEN proof IS NULL THEN 0 ELSE 1 END AS adjustable FROM ad_conversion_receipts WHERE account=? ORDER BY created DESC LIMIT 100',account),jobs:query("SELECT id,provider,reference,state,attempts,error,created FROM delivery_jobs WHERE account=? AND provider IN ('google-ads','meta') ORDER BY created DESC LIMIT 100",account)};}
 };
}
