export function timelineChart(days,e){
 if(!days.length)return '<p>No calls in this range.</p>';
 const width=Math.max(560,days.length*30),height=250,left=38,top=45,bottom=210,plot=width-left-15,max=Math.max(1,...days.map(d=>d.calls)),step=plot/days.length;
 const bars=days.map((d,i)=>{const x=left+i*step+step*.18,h=(bottom-top)*d.calls/max,bill=(bottom-top)*d.billable/max;const label=d.values[0]+': '+d.calls+' calls, '+d.billable+' billable'+(Number.isFinite(d.revenue)?', $'+(d.revenue/100).toFixed(2)+' revenue':'');return '<g class="timeline-day" tabindex="'+(i===0?'0':'-1')+'" role="img" aria-label="'+e(label)+'"><title>'+e(label)+'</title><rect class="timeline-hit" x="'+(left+i*step)+'" y="'+top+'" width="'+step+'" height="'+(bottom-top)+'" fill="transparent"/><text class="timeline-detail" x="'+left+'" y="22" fill="currentColor" font-size="12">'+e(label)+'</text><rect x="'+x+'" y="'+(bottom-h)+'" width="'+step*.64+'" height="'+h+'" fill="#719bd0"/><rect x="'+x+'" y="'+(bottom-bill)+'" width="'+step*.64+'" height="'+bill+'" fill="#fb7916"/>'+(i%Math.max(1,Math.ceil(days.length/7))===0?'<text x="'+x+'" y="232" fill="currentColor" font-size="11">'+e(d.values[0].slice(5))+'</text>':'')+'</g>';}).join('');
 return '<div class="report-legend"><span>● All calls</span><span>● Billable</span></div><p class="console-muted">Hover or focus a day for details. Use Left/Right arrows, Home or End to explore.</p><div class="report-chart-scroll"><svg role="group" aria-label="Daily call volume and billable calls" viewBox="0 0 '+width+' '+height+'" style="min-width:'+width+'px">'+[0,.5,1].map(n=>'<line x1="'+left+'" x2="'+(width-10)+'" y1="'+(bottom-(bottom-top)*n)+'" y2="'+(bottom-(bottom-top)*n)+'" stroke="currentColor" opacity=".15"/><text x="2" y="'+(bottom-(bottom-top)*n+4)+'" fill="currentColor" font-size="11">'+Math.round(max*n)+'</text>').join('')+bars+'</svg></div>';
}
export function callHeatmap(rows,timezone,e,aggregated=false){
 const counts=Array.from({length:7},()=>Array(24).fill(0)),format=new Intl.DateTimeFormat('en-US',{timeZone:timezone,weekday:'short',hour:'2-digit',hourCycle:'h23'}),names=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
 if(aggregated){for(const row of rows){const day=names.indexOf(row.weekday);if(day>=0&&row.hour>=0&&row.hour<24)counts[day][row.hour]+=row.count;}}else for(const row of rows){const parts=format.formatToParts(new Date(row.created)),day=names.indexOf(parts.find(p=>p.type==='weekday').value),hour=Number(parts.find(p=>p.type==='hour').value);if(day>=0&&hour>=0&&hour<24)counts[day][hour]++;}const max=Math.max(1,...counts.flat());
 return '<h2>When people call</h2><p>Calls by day and hour in '+e(timezone)+'. Select a cell to filter the call log; select it again to clear.</p><div class="report-chart-scroll"><div class="call-heatmap"><span></span>'+Array.from({length:24},(_,hour)=>'<small>'+(hour%3===0?hour+':00':'')+'</small>').join('')+counts.map((hours,day)=>'<span>'+names[day]+'</span>'+hours.map((count,hour)=>'<button type="button" data-heat-day="'+names[day]+'" data-heat-hour="'+hour+'" aria-label="'+names[day]+' '+hour+':00: '+count+' calls" title="'+names[day]+' '+hour+':00: '+count+' calls" style="background:rgba(251,121,22,'+(count?.18+.82*count/max:.03)+')">'+(count||'')+'</button>').join('')).join('')+'</div></div>';
}

export function bindTimelineCharts(root){
 for(const svg of root.querySelectorAll('.report-chart-scroll svg')){
  const days=[...svg.querySelectorAll('.timeline-day')];
  for(const [index,day] of days.entries()){
   day.onfocus=()=>{for(const item of days)item.setAttribute('tabindex',item===day?'0':'-1');};
   day.onkeydown=event=>{const target=event.key==='ArrowRight'?Math.min(days.length-1,index+1):event.key==='ArrowLeft'?Math.max(0,index-1):event.key==='Home'?0:event.key==='End'?days.length-1:null;if(target===null)return;event.preventDefault();days[target].focus();days[target].scrollIntoView({block:'nearest',inline:'nearest'});};
  }
 }
}
