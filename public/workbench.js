const defaults={timezone:'America/Los_Angeles',allDay:false,hours:[1,2,3,4,5].map(day=>({day,open:'08:00',close:'17:00'})),holidays:[],limits:{},coverage:{},rules:[],timeout:20,countOn:'connected',callerId:'campaign',pressOne:false};
export async function renderWorkbench({request,escape:e,session,form,field,select}){
  const path=location.pathname;
  if(!['/targets','/targets/new','/targets/groups','/value-lists'].includes(path))return false;
  const root=document.getElementById('dashboard'),data=await request('routing-workbench'),sites=await request('sites'),writable=['owner','operator'].includes(session.role);
  const table=(headers,rows,empty)=>'<div class="console-table"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+(!rows.length?'<div class="console-empty">'+empty+'</div>':'')+'</div>';
  const input=(name,label,value='',extra='')=>'<label>'+label+'<input name="'+name+'" value="'+e(value)+'" '+extra+'></label>';
  const choice=(name,label,values,value)=>'<label>'+label+'<select name="'+name+'">'+values.map(v=>'<option '+(v===value?'selected':'')+' value="'+e(v)+'">'+e(v)+'</option>').join('')+'</select></label>';
  const nav='<nav class="settings-tabs">'+[['Routing rules','/handling'],['Targets','/targets'],['Target groups','/targets/groups'],['Call flows','/flows'],['Live bidding','/workspace-tools?tab=auctions'],['TCPA Shield','/tcpa'],['Blocked callers','/handling?tab=lists'],['Value lists','/value-lists']].map(([name,url])=>'<a href="'+url+'" class="'+(path===url?'active':'')+'">'+name+'</a>').join('')+'</nav>';
  root.innerHTML=nav;
  if(path==='/value-lists'){
    const id=new URLSearchParams(location.search).get('id'),item=data.lists.find(x=>x.id===id);
    root.innerHTML+='<h1>Value lists</h1><p>Keep reusable ZIP codes, area codes and campaign values in one place. Matching ignores letter case and duplicate entries.</p><section>'+table(['List','Description','Values','Updated','Actions'],data.lists.map(l=>[e(l.name),e(l.description),l.count,e(l.updated),'<a href="/value-lists?id='+e(l.id)+'">Edit</a> <button type="button" data-export="'+e(l.id)+'">CSV</button>']),'No value lists yet. Create a list below to use it in target eligibility rules.')+'</section>';
    if(writable)root.innerHTML+=form(item?'Edit value list':'New value list','routing-workbench/list-save',
      '<input type="hidden" name="id" value="'+e(item?.id||'')+'">'+field('name','Name','value="'+e(item?.name||'')+'"')+input('description','Description',item?.description||'')+
      choice('operation','Update values',['replace','add','remove'],'replace')+'<label>Values<textarea name="values" rows="10" maxlength="2000000" placeholder="One per line, or separated by commas"></textarea></label><label>Load CSV or text<input type="file" id="value-file" accept=".csv,.txt,text/plain,text/csv"></label><p>Up to 100,000 values. Editing an existing list updates every target rule that refers to it.</p>','Save list');
    if(item&&writable)root.querySelector('textarea').value=(await request('routing-workbench/values?id='+encodeURIComponent(item.id))).join('\n');
    root.querySelector('#value-file')?.addEventListener('change',async event=>{const file=event.target.files[0];if(!file)return;if(file.size>2000000){document.getElementById('status').textContent='File must be at most 2 MB.';return;}root.querySelector('textarea').value=await file.text();});
    for(const button of root.querySelectorAll('[data-export]'))button.onclick=async()=>{
      try{const values=await request('routing-workbench/values?id='+encodeURIComponent(button.dataset.export));
        const blob=new Blob([values.map(v=>'"'+v.replaceAll('"','""').replace(/^([=+@-])/,'\'$1')+'"').join('\r\n')],{type:'text/csv'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ringonyx-values.csv';a.click();URL.revokeObjectURL(url);
      }catch(error){document.getElementById('status').textContent=error.message;}
    };
  }else if(path==='/targets/groups'){
    const id=new URLSearchParams(location.search).get('id'),group=data.groups.find(g=>g.id===id);
    root.innerHTML+='<h1>Target groups</h1><p>Reuse sets of destinations across tracking numbers.</p><section>'+table(['Group','Targets','Action'],data.groups.map(g=>[e(g.name),g.members.length,'<a href="/targets/groups?id='+e(g.id)+'">Edit</a>']),'No target groups yet.')+'</section>';
    if(writable)root.innerHTML+=form(group?'Edit group':'New group','routing-workbench/group-save','<input type="hidden" name="id" value="'+e(group?.id||'')+'">'+field('name','Group name','value="'+e(group?.name||'')+'"')+'<fieldset><legend>Members</legend>'+data.targets.map(t=>'<label class="workbench-check"><input type="checkbox" name="members" value="'+e(t.id)+'" '+(group?.members.includes(t.id)?'checked':'')+'>'+e(t.name)+' · '+e(t.destination)+'</label>').join('')+'</fieldset>','Save group')+
      form('Attach group to a tracking number','routing-workbench/attach',select('site','Tracking number',sites,'id','name')+select('group','Group',data.groups,'id','name'),'Add destinations');
  }else if(path==='/targets/new'){
    if(!writable){root.innerHTML+='<p>Read-only access.</p>';return true;}
    const id=new URLSearchParams(location.search).get('id'),target=data.targets.find(t=>t.id===id),c=target?.config||structuredClone(defaults);
    root.innerHTML+='<h1>'+(target?'Edit target':'New target')+'</h1><p>Choose a destination, its hours, limits and caller eligibility. These settings are enforced by the local routing simulator. Live carrier execution remains pending.</p>'+
      form('Target settings','routing-workbench/target-save','<input type="hidden" name="id" value="'+e(target?.id||'')+'">'+
        '<div class="workbench-grid"><section><h3>Phone</h3>'+field('name','Name','value="'+e(target?.name||'')+'"')+field('destination','Phone number','placeholder="+12145550100" value="'+e(target?.destination||'')+'" '+(target?'readonly':''))+
        choice('state','Status',['active','paused','archived'],target?.status||'active')+input('timezone','Time zone',c.timezone,'required')+'</section><section><h3>Hours</h3><label class="workbench-check"><input type="checkbox" name="allDay" '+(c.allDay?'checked':'')+'>Open 24/7</label>'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((day,index)=>{
          const h=c.hours.find(h=>h.day===index);return '<div class="workbench-hours"><label class="workbench-check"><input type="checkbox" name="day'+index+'" '+(h?'checked':'')+'>'+day+'</label>'+input('open'+index,day+' opens',h?.open||'08:00','type="time"')+input('close'+index,day+' closes',h?.close||'17:00','type="time"')+'</div>';
        }).join('')+'<p>An earlier closing time means the shift continues past midnight.</p>'+input('holidays','Closed dates (YYYY-MM-DD, comma separated)',c.holidays.join(', '))+'</section></div>'+
        '<section><h3>Limits</h3><p>Leave blank for no limit. Pending calls reserve capacity. Periods follow the target time zone; weeks begin Monday.</p><div class="workbench-grid">'+['hour','day','week','month','total','concurrency'].map(key=>input('limit_'+key,({hour:'Per hour',day:'Per day',week:'Per week',month:'Per month',total:'Total',concurrency:'Max calls at once'}[key]),c.limits[key]??'','type="number" min="1" max="1000000"')).join('')+'</div>'+choice('countOn','Limits count',['connected','billable'],c.countOn)+input('timeout','Ring for (seconds)',c.timeout,'type="number" min="5" max="120"')+'</section>'+
        '<details><summary>Who can call</summary>'+input('areaCodes','Area codes',c.coverage.areaCodes?.join(', ')||'')+input('states','US/Canadian region codes',c.coverage.states?.join(', ')||'')+input('zips','ZIP / postal codes',c.coverage.zips?.join(', ')||'')+
        '<h3>Tag rules</h3><p>All rules must match. Caller region and line type require supplied lookup context. Missing values fail positive rules.</p><div id="target-rules"></div><button type="button" id="add-target-rule">Add tag rule</button></details>'+
        '<details><summary>Advanced call preferences</summary>'+choice('callerId','Caller ID preference',['campaign','caller','tracking'],c.callerId)+'<label class="workbench-check"><input type="checkbox" name="pressOne" '+(c.pressOne?'checked':'')+'>Press 1 before connecting</label><p>Ring timeout, caller ID and press-1 preferences are saved for carrier execution. They do not activate live dialing.</p></details>','Save target');
    const addRule=(rule={field:'zip',operator:'in-list',value:''})=>{
      const row=document.createElement('div');row.className='workbench-rule';row.innerHTML=choice('ruleField','Field',['source','campaign','zip','state','areaCode','lineType','numberLabel','gclid','fbclid','medium','term','content'],rule.field)+choice('ruleOperator','Match',['equals','not-equals','in-list','not-in-list'],rule.operator)+'<label>Value or list<select name="ruleList"><option value="">Choose list</option>'+data.lists.map(l=>'<option value="'+e(l.id)+'" '+(l.id===rule.value?'selected':'')+'>'+e(l.name)+'</option>').join('')+'</select><input name="ruleValue" aria-label="Literal rule value" value="'+e(rule.operator.endsWith('in-list')?'':rule.value)+'"></label><button type="button">Remove</button>';
      row.querySelector('button').onclick=()=>row.remove();document.getElementById('target-rules').append(row);
    };
    c.rules.forEach(addRule);document.getElementById('add-target-rule').onclick=()=>{if(root.querySelectorAll('.workbench-rule').length<20)addRule();};
  }else{
    root.innerHTML+='<div class="console-toolbar"><div><h1>Targets</h1><p>Reusable phones, business hours, caller filters and capacity.</p></div>'+(writable?'<a class="console-button" href="/targets/new">New target</a>':'')+'</div><section><div class="console-toolbar"><input id="target-search" aria-label="Search targets" placeholder="Search by name or phone"><select id="target-state" aria-label="Target status"><option value="">All</option><option>active</option><option>paused</option><option>archived</option></select></div><div id="target-list"></div></section>';
    const draw=()=>{const term=document.getElementById('target-search').value.toLowerCase(),state=document.getElementById('target-state').value;document.getElementById('target-list').innerHTML=table(['Name','Phone','Time zone','Status','Actions'],data.targets.filter(t=>(t.name+t.destination).toLowerCase().includes(term)&&(!state||t.status===state)).map(t=>[e(t.name),e(t.destination),e(t.config.timezone),e(t.status),writable?'<a href="/targets/new?id='+e(t.id)+'">Edit</a>':'Read only']),'No matching targets. Add a destination to begin.');};
    document.getElementById('target-search').value=new URLSearchParams(location.search).get('q')||'';draw();
    if(writable)root.innerHTML+=form('Attach target to a tracking number','routing-workbench/attach',select('site','Tracking number',sites,'id','name')+select('target','Target',data.targets,'id','name'),'Add destination')+
      form('Test target eligibility','routing-workbench/evaluate',select('target','Target',data.targets,'id','name')+input('caller','Caller number')+input('zip','ZIP / postal code')+input('state','Caller region')+input('source','Source')+input('at','Evaluation time','', 'type="datetime-local"'),'Check eligibility')+'<section id="eligibility-result" aria-live="polite"></section>';
    document.getElementById('target-search').oninput=draw;document.getElementById('target-state').onchange=draw;
  }
  for(const f of root.querySelectorAll('form[data-action^="routing-workbench/"]'))f.addEventListener('submit',async event=>{
    event.preventDefault();event.stopPropagation();const button=f.querySelector('button[type="submit"],button:not([type])');if(button)button.disabled=true;
    try{
      const fd=new FormData(f),body=Object.fromEntries(fd),action=f.dataset.action;
      if(action.endsWith('target-save')){
        const config={timezone:body.timezone,allDay:fd.has('allDay'),hours:[],holidays:body.holidays.split(',').map(v=>v.trim()).filter(Boolean),limits:{},coverage:{},rules:[],timeout:Number(body.timeout),countOn:body.countOn,callerId:body.callerId,pressOne:fd.has('pressOne')};
        for(let day=0;day<7;day++)if(fd.has('day'+day))config.hours.push({day,open:body['open'+day],close:body['close'+day]});
        for(const key of ['hour','day','week','month','total','concurrency'])config.limits[key]=body['limit_'+key]?Number(body['limit_'+key]):null;
        for(const key of ['areaCodes','states','zips'])config.coverage[key]=body[key].split(',').map(v=>v.trim().toUpperCase()).filter(Boolean);
        for(const row of f.querySelectorAll('.workbench-rule')){const operator=row.querySelector('[name="ruleOperator"]').value;config.rules.push({field:row.querySelector('[name="ruleField"]').value,operator,value:row.querySelector('[name="'+(operator.endsWith('in-list')?'ruleList':'ruleValue')+'"]').value});}
        body.config=config;
      }
      if(action.endsWith('group-save'))body.members=fd.getAll('members');
      if(action.endsWith('evaluate')&&body.at)body.at=new Date(body.at).toISOString();
      const result=await request(action,body);
      if(action.endsWith('evaluate')){document.getElementById('eligibility-result').innerHTML='<h3>'+(result.eligible?'Eligible':'Not eligible')+'</h3><p>'+e(result.reasons.join(' · ')||'All configured checks passed')+'</p><pre>'+e(JSON.stringify(result.counts,null,2))+'</pre>';}
      else{document.getElementById('status').textContent='Saved.';location.assign(action.endsWith('target-save')?'/targets':action.endsWith('list-save')?'/value-lists':action.endsWith('group-save')?'/targets/groups':'/targets');}
    }catch(error){document.getElementById('status').textContent=error.message;}finally{if(button)button.disabled=false;}
  });
  return true;
}
