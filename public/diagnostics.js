import {businessDay} from './dates.js';
export async function renderDiagnostics({request,escape:e,session}){
  const path=location.pathname;
  if(!['/live','/reports/dial-insights','/reports/number-pools','/insights'].includes(path))return false;
  const root=document.getElementById('dashboard'),settings=await request('management'),timezone=settings.business.timezone;
  let native=path==='/live'?await request('voice/telnyx'):null;
  const canControl=session?.capabilities?session.capabilities.includes('calls'):['owner','operator'].includes(session?.role);
  let [data,calls]=await Promise.all([request('diagnostics'),request('calls')]);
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
      exportRows=[...groups.values()];result.innerHTML='<p>Local routing evidence for up to 5,000 recent simulated calls. Skipped candidates are separate from actual dial attempts; carrier attempt timing is not available yet.</p><section>'+table(['Target','Phone','Selected','Answered','Missed','Skipped','Answer rate','Avg talk'],exportRows.map(g=>[e(g.target),e(g.phone),g.selected,g.answered,g.missed,g.skipped,g.selected?(100*g.answered/g.selected).toFixed(1)+'%':'—',g.answered?Math.round(g.seconds/g.answered)+' sec':'—']),'No destination evidence in this period.')+'</section>';
    }else if(path==='/reports/number-pools'){
      exportRows=data.pools.filter(p=>p.numbers).map(p=>{
        const events=data.poolEvents.filter(event=>event.site===p.id&&event.day>=from&&event.day<=to);
        const sum=kind=>events.filter(event=>event.outcome===kind).reduce((a,b)=>a+b.count,0);
        return {site:p.name,numbers:p.numbers,leased:p.leased,free:p.numbers-p.leased,newLeases:sum('assigned'),reused:sum('reused'),fallbacks:sum('exhausted')};
      });
      result.innerHTML='<p>Lease event dates use UTC. Availability shows the current pool, independent of the selected historical period. Event history starts with this release.</p><section>'+table(['Website','Numbers','Leased now','Free now','New leases','Reused requests','Fallbacks'],exportRows.map(p=>[e(p.site),p.numbers,p.leased,p.free,p.newLeases,p.reused,p.fallbacks]),'No website has a number pool yet. Configure a pool under Rentals and billing.')+'</section>';
    }else{
      const ids=new Set(filtered.map(c=>c.id)),analyses=[...new Map(data.intelligence.requests.filter(r=>r.kind==='analysis'&&r.state==='complete'&&ids.has(r.call)).map(r=>[r.call,r]).reverse()).values()],groups=new Map();
      for(const row of analyses){const key=row.result.intent||'Unspecified',g=groups.get(key)||{intent:key,calls:0,score:0};g.calls++;g.score+=row.result.score||0;groups.set(key,g);}
      exportRows=[...groups.values()].map(g=>({...g,score:Math.round(g.score/g.calls)}));
      const places=new Map();for(const analysis of analyses)for(const place of new Set(analysis.result.places||[]))places.set(place,(places.get(place)||0)+1);const bookingRows=field=>{const groups=new Map();for(const call of filtered){const key=call[field]||'Unassigned',g=groups.get(key)||{name:key,calls:0,booked:0};g.calls++;g.booked+=Number(call.bookings>0);groups.set(key,g);}return [...groups.values()].map(g=>[e(g.name),g.calls,g.booked,(g.calls?100*g.booked/g.calls:0).toFixed(1)+'%']);};
      result.innerHTML='<section><h3>Top caller intents</h3>'+table(['Intent','Analyzed calls','Average score'],exportRows.sort((a,b)=>b.calls-a.calls).map(g=>[e(g.intent),g.calls,g.score]),'No completed AI analysis in this period.')+'</section><section><h3>Conversation evidence</h3>'+table(['Call','Sentiment','Urgency','Summary'],analyses.map(r=>['<a href="/call?id='+e(r.call)+'">'+e(r.call.slice(0,8))+'</a>',e(r.result.sentiment),e(r.result.urgency),e(r.result.summary)]),'Submit an analysis request from Conversation and caller data.')+'</section><section><h3>Mentioned places</h3>'+table(['Place','Analyzed calls'],[...places].sort((a,b)=>b[1]-a[1]).map(([place,count])=>[e(place),count]),'No explicit places returned in these analyses.')+'</section><section><h3>Verified booking rate by tenant</h3>'+table(['Tenant','Calls','Calls with confirmed bookings','Rate'],bookingRows('renter_name'),'No calls.')+'</section><section><h3>Verified booking rate by destination</h3>'+table(['Destination','Calls','Calls with confirmed bookings','Rate'],bookingRows('simulated_destination'),'No calls.')+'</section><p>Analysis shows the most recent 100 processing requests, deduplicated by call. Booking rates use verified booking charges across filtered local calls. Human review and verified bookings remain separate from model suggestions.</p>';
    }
  };
  draw();for(const id of ['diagnostic-from','diagnostic-through'])document.getElementById(id)?.addEventListener('change',draw);
  document.getElementById('diagnostic-csv')?.addEventListener('click',()=>{const keys=Object.keys(exportRows[0]||{}),cell=v=>'"'+String(v??'').replaceAll('"','""').replace(/^([=+@-])/,'\'$1')+'"',text=[keys,...exportRows.map(r=>keys.map(k=>r[k]))].map(row=>row.map(cell).join(',')).join('\r\n'),url=URL.createObjectURL(new Blob([text],{type:'text/csv'})),a=document.createElement('a');a.href=url;a.download='ringonyx-diagnostics.csv';a.click();URL.revokeObjectURL(url);});
  if(path==='/live'){
    const timer=setInterval(async()=>{if(document.hidden||!document.getElementById('diagnostic-results'))return;try{native=await request('voice/telnyx');[data,calls]=await Promise.all([request('diagnostics'),request('calls')]);draw();}catch(error){document.getElementById('status').textContent=error.message;}},15000);
    window.addEventListener('pagehide',()=>clearInterval(timer),{once:true});
  }
  return true;
}
