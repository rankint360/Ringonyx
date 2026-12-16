import {renderAIInsights} from './ai-insights.js';
import {businessDay} from './dates.js';
export async function renderDiagnostics({request,escape:e,session}){
  const path=location.pathname;
  if(!['/live','/reports/dial-insights','/reports/number-pools','/insights'].includes(path))return false;
  const root=document.getElementById('dashboard'),settings=await request('management'),timezone=settings.business.timezone;
  if(path==='/insights')return renderAIInsights({request,escape:e,timezone});
  let native=path==='/live'?await request('voice/telnyx'):null;
  const canControl=session?.capabilities?session.capabilities.includes('calls'):['owner','operator'].includes(session?.role);
  let [data,calls]=await Promise.all([request(path==='/reports/dial-insights'?'diagnostics?carrier=true':'diagnostics'),request('calls')]);
  const table=(headers,rows,empty)=>'<div class="console-table"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(value=>'<td>'+value+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+(!rows.length?'<div class="console-empty">'+empty+'</div>':'')+'</div>';
  const reports='<nav class="settings-tabs"><a href="/reports">Reporting</a><a href="/reports/dial-insights">Dial insights</a><a href="/reports/number-pools">Number pools</a><a href="/insights">AI insights</a></nav>';
  const today=businessDay(new Date(),timezone),week=new Date(today+'T12:00:00Z');week.setUTCDate(week.getUTCDate()-6);
  root.innerHTML=path==='/live'?'<nav class="settings-tabs"><a href="/calls">Call log</a><a href="/live">Live now</a><a href="/dialer">Dialer</a></nav><h1>Live calls</h1><p>Pending calls and target availability. Refreshes every 15 seconds while this page is visible.</p>':reports+'<h1>'+({'/reports/dial-insights':'Dial insights','/reports/number-pools':'Number pools','/insights':'AI insights'}[path])+'</h1><div class="console-toolbar"><label>From<input type="date" id="diagnostic-from" value="'+week.toISOString().slice(0,10)+'"></label><label>Through<input type="date" id="diagnostic-through" value="'+today+'"></label><button type="button" id="diagnostic-csv">Export CSV</button></div><p>Call periods follow '+e(timezone)+'.</p>';
  root.innerHTML+='<div id="diagnostic-results"></div>';let exportRows=[];
  const draw=()=>{
    const result=document.getElementById('diagnostic-results');
    const from=document.getElementById('diagnostic-from')?.value,to=document.getElementById('diagnostic-through')?.value;
    if(from&&to&&from>to){result.innerHTML='<p>Choose an end date after the start.</p>';return;}
    const filtered=path==='/live'?calls:calls.filter(c=>{const day=businessDay(c.created,timezone);return (!from||day>=from)&&(!to||day<=to);});
    if(path==='/live'){
      const pending=filtered.filter(c=>c.outcome==='pending');exportRows=pending;
      result.innerHTML='<section><h3>'+pending.length+' calls in progress</h3>'+table(['Caller','Tracking site','Started','Action'],pending.map(c=>[e(c.caller_number||'Unknown'),e(c.site_name),e(new Date(c.created).toLocaleString()),'<a href="/call?id='+e(c.id)+'">Call details</a>'+(()=>{const row=native?.active.find(n=>n.call===c.id);return row&&!row.ended&&!row.settled&&canControl?(row.hangup_state?' · Hang-up '+e(row.hangup_state):native.configured?' <button type="button" data-native-hangup="'+e(c.id)+'">Request hang-up</button>':' · Carrier paused'):'';})()]),'No calls right now.')+'</section><section><h3>Targets right now</h3>'+table(['Target','Status / eligibility','In progress','Limits'],[...data.targets].sort((a,b)=>Number(a.eligible)-Number(b.eligible)).map(t=>[e(t.name),e(t.reasons.join(' · ')||'Available for an unfiltered caller'),t.counts.concurrency,'<details><summary>Usage</summary><pre>'+e(JSON.stringify(t.counts,null,2))+'</pre></details>']),'No reusable targets yet.')+'</section>';
      for(const button of result.querySelectorAll('[data-native-hangup]'))button.onclick=async()=>{button.disabled=true;try{await request('voice/telnyx-hangup',{call:button.dataset.nativeHangup});native=await request('voice/telnyx');draw();document.getElementById('status').textContent='Hang-up requested. Waiting for signed carrier completion.';}catch(error){document.getElementById('status').textContent=error.message;button.disabled=false;}};
    }else if(path==='/reports/dial-insights'){
      const ids=new Set(filtered.map(c=>c.id)),groups=new Map();
      for(const call of data.attempts.filter(c=>ids.has(c.id))){
        const steps=JSON.parse(call.steps);
        for(const step of steps){
          const g=groups.get(step.destination)||{target:step.label,phone:step.destination,selected:0,answered:0,missed:0,skipped:0,seconds:0};
          if(step.destination===call.destination){g.selected++;if(call.outcome==='answered'){g.answered++;g.seconds+=call.duration||0;}if(call.outcome==='missed')g.missed++;}
          if(step.attempted)g.skipped++;groups.set(step.destination,g);
        }
      }
      exportRows=[...groups.values()];result.innerHTML='<p>Local routing evidence for up to 5,000 recent simulated calls. Skipped candidates are separate from actual dial attempts; signed carrier attempts are reported separately below.</p><section>'+table(['Target','Phone','Selected','Answered','Missed','Skipped','Answer rate','Avg talk'],exportRows.map(g=>[e(g.target),e(g.phone),g.selected,g.answered,g.missed,g.skipped,g.selected?(100*g.answered/g.selected).toFixed(1)+'%':'—',g.answered?Math.round(g.seconds/g.answered)+' sec':'—']),'No destination evidence in this period.')+'</section>';
      const actual=(data.nativeAttempts||[]).filter(row=>{const day=businessDay(row.call_created,timezone);return (!from||day>=from)&&(!to||day<=to);}),carrierGroups=new Map();for(const row of actual){const g=carrierGroups.get(row.destination)||{phone:row.destination,attempts:0,pickedUp:0,bridged:0,busy:0,missed:0,timed:0,ringMs:0,reportedSeconds:0,conflicts:0};g.attempts++;if(row.answered)g.pickedUp++;if(row.bridgedAccepted){g.bridged++;g.reportedSeconds+=row.duration||0;}if(row.status==='busy')g.busy++;if(['no-answer','failed','declined','not-bridged','canceled','unconfirmed-parent-ended'].includes(row.status))g.missed++;if(row.ringMs!==null){g.timed++;g.ringMs+=row.ringMs;}if(row.timingConflict)g.conflicts++;carrierGroups.set(row.destination,g);}const nativeRows=[...carrierGroups.values()];exportRows=[...exportRows.map(row=>({source:'simulation',...row})),...nativeRows.map(row=>({source:'signed-twilio',...row}))];result.innerHTML+='<section><h2>Signed Twilio attempts</h2><p>Latest 5,000 supported sequential or opted-in basic dial plans, filtered by original call date. A basic plan may still await a caller challenge; no event means dialing is unconfirmed. Basic progress never proves accepted bridging. Ringing uses provider progress timestamps, when available. Destination pickup includes a possible whisper and is separate from accepted bridging. Missing events stay unknown; timing conflicts are excluded from averages. Reported dial duration may include whisper time and is not a measured conversation-only duration.</p>'+table(['Destination','Dial plans','Destination pickup','Accepted bridge evidence','Busy','Failed / unbridged','Avg ringing','Avg reported dial','Timing conflicts'],nativeRows.map(row=>[e(row.phone),row.attempts,row.pickedUp,row.bridged,row.busy,row.missed,row.timed?(row.ringMs/row.timed/1000).toFixed(1)+' sec':'—',row.bridged?(row.reportedSeconds/row.bridged).toFixed(1)+' sec':'—',row.conflicts]),'No signed carrier attempt evidence in this period.')+'</section>';
      const telnyx=(data.telnyxAttempts||[]).filter(row=>{const day=businessDay(row.call_created,timezone);return (!from||day>=from)&&(!to||day<=to);});exportRows.push(...telnyx.map(row=>({source:'signed-telnyx',...row})));result.innerHTML+='<section><h2>Signed Telnyx destination progress</h2><p>Latest 5,000 basic destination legs, filtered by original call date. Initiation-to-pickup is not measured ringing. Missing events remain unknown; conflicting order is excluded from intervals. Parent bridge observation is separate from pickup and does not itself establish a charge.</p>'+table(['Destination','Original call','Progress events','Destination pickup','Initiation to pickup','Parent bridge','Timing conflicts'],telnyx.map(row=>[e(row.destination),e(row.call_created),row.events,e(row.answered||'Unknown'),row.pickupMs===null?'Unknown':(row.pickupMs/1000).toFixed(1)+' sec',row.bridgeObserved?'Observed':'Not confirmed',row.timingConflict?'Yes':'No']),'No signed Telnyx destination evidence in this period.')+'</section>';
    }else if(path==='/reports/number-pools'){
      exportRows=data.pools.filter(p=>p.numbers).map(p=>{
        const events=data.poolEvents.filter(event=>event.site===p.id&&event.day>=from&&event.day<=to);
        const sum=kind=>events.filter(event=>event.outcome===kind).reduce((a,b)=>a+b.count,0);
        return {site:p.name,numbers:p.numbers,leased:p.leased,free:p.numbers-p.leased,newLeases:sum('assigned'),reused:sum('reused'),fallbacks:sum('exhausted')};
      });
      result.innerHTML='<p>Lease event dates use UTC. Availability shows the current pool, independent of the selected historical period. Event history starts with this release.</p><section>'+table(['Website','Numbers','Leased now','Free now','New leases','Reused requests','Fallbacks'],exportRows.map(p=>[e(p.site),p.numbers,p.leased,p.free,p.newLeases,p.reused,p.fallbacks]),'No website has a number pool yet. Configure a pool under Rentals and billing.')+'</section>';
    }else{result.innerHTML='<p>Choose a diagnostic report.</p>';
    }
  };
  draw();for(const id of ['diagnostic-from','diagnostic-through'])document.getElementById(id)?.addEventListener('change',draw);
  document.getElementById('diagnostic-csv')?.addEventListener('click',()=>{const keys=[...new Set(exportRows.flatMap(row=>Object.keys(row)))],cell=v=>'"'+String(v??'').replaceAll('"','""').replace(/^([=+@-])/,'\'$1')+'"',text=[keys,...exportRows.map(r=>keys.map(k=>r[k]))].map(row=>row.map(cell).join(',')).join('\r\n'),url=URL.createObjectURL(new Blob([text],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download='ringonyx-diagnostics.csv';a.click();URL.revokeObjectURL(url);});
  if(path==='/live'){
    const timer=setInterval(async()=>{if(document.hidden||!document.getElementById('diagnostic-results'))return;try{native=await request('voice/telnyx');[data,calls]=await Promise.all([request(path==='/reports/dial-insights'?'diagnostics?carrier=true':'diagnostics'),request('calls')]);draw();}catch(error){document.getElementById('status').textContent=error.message;}},15000);
    window.addEventListener('pagehide',()=>clearInterval(timer),{once:true});
  }
  return true;
}
