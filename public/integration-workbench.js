export async function renderIntegrationWorkbench({request,escape:e,session,form,field}){
  if(!['/settings/tracking-pixels','/settings/logins'].includes(location.pathname))return false;
  const root=document.getElementById('dashboard'),owner=session.role==='owner',id=new URLSearchParams(location.search).get('id');
  const input=(name,label,value='',options='')=>'<label>'+label+'<input name="'+name+'" value="'+e(value)+'" '+options+'></label>';
  const choice=(name,label,values,value)=>'<label>'+label+'<select name="'+name+'">'+values.map(v=>'<option value="'+v+'" '+(v===value?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';
  const table=(headers,rows)=>'<div class="console-table"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+(!rows.length?'<div class="console-empty">No records yet.</div>':'')+'</div>';
  root.innerHTML='<h1>Settings</h1><nav class="settings-tabs"><a href="/settings">General</a><a href="/settings?tab=team">Team</a><a href="/settings?tab=billing">Billing</a><a href="/settings?tab=integrations">Integrations</a><a href="/settings?tab=login">Your login</a></nav><nav class="settings-tabs"><a href="/workspace-tools?tab=delivery">Apps</a><a href="/settings/tracking-pixels">Tracking pixels</a><a href="/settings/logins">Saved logins</a><a href="/settings/developers">API &amp; webhooks</a><a href="/settings/move-from-ringba">Move from Ringba</a><a href="/settings/telephony">Telephony</a></nav>';
  if(location.pathname==='/settings/logins'){
    const data=(await request('workspace-tools')).delivery,item=data.credentials.find(x=>x.id===id);
    root.innerHTML+='<h2>Saved logins</h2><p>Reuse encrypted partner credentials on native bidder and lead-delivery connections. Secrets are never returned to the browser after saving.</p><section>'+table(['Login','Type','Allowed hosts','Updated','Action'],data.credentials.map(c=>[e(c.name),e(c.kind),e(c.hosts.join(', ')),e(c.updated),owner?'<a href="/settings/logins?id='+e(c.id)+'">Edit</a>':'Read only']))+'</section>';
    if(owner)root.innerHTML+=form(item?'Edit saved login':'New saved login','workspace-tools/delivery/credential',
      '<input type="hidden" name="id" value="'+e(item?.id||'')+'">'+field('name','Name','value="'+e(item?.name||'')+'"')+
      choice('kind','Authentication type',['header','bearer','basic','query'],item?.kind||'header')+input('field','Header or query field',item?.field||'X-Api-Key')+
      input('hosts','Allowed destination hosts',item?.hosts.join(', ')||'','required placeholder="buyer.example.com"')+
      input('username','Username (Basic authentication only)','','autocomplete="off"')+
      input('secret',item?'New secret (leave blank to retain)':'Secret','','type="password" autocomplete="new-password" '+(!item?'required':''))+
      '<p>Use exact hostnames. The server delivery allowlist must also permit the destination. Basic authentication changes require re-entering the username and secret.</p>','Save login');
  }else{
    const data=await request('tracking-pixels'),sites=await request('sites'),item=data.pixels.find(p=>p.id===id);
    root.innerHTML+='<h2>Tracking pixels</h2><p>Send incoming, answered and billable call events to an HTTPS destination. Caller phone numbers and caller profiles are excluded from the available tokens.</p><section>'+table(['Pixel','Event','Method','Sites','Enabled','Action'],data.pixels.map(p=>[e(p.name),e(p.event),e(p.method),p.sites.length,p.enabled?'On':'Off',owner?'<a href="/settings/tracking-pixels?id='+e(p.id)+'">Edit</a>':'Read only']))+'</section>';
    if(owner)root.innerHTML+=form(item?'Edit tracking pixel':'New tracking pixel','tracking-pixels',
      '<input type="hidden" name="id" value="'+e(item?.id||'')+'">'+field('name','Name','value="'+e(item?.name||'')+'"')+
      choice('event','Fire on',['incoming','connected','converted'],item?.event||'converted')+choice('method','Method',['GET','POST'],item?.method||'GET')+
      field('url','HTTPS URL template','value="'+e(item?.url||'')+'" placeholder="https://tracker.example.com/event?call={call_id}&revenue={revenue}"')+
      '<label>POST body (JSON)<textarea name="body" rows="6">'+e(item?.body||'{"call":"{call_id}","event":"{event}","revenue_cents":"{revenue_cents}"}')+'</textarea></label>'+
      choice('enabled','Enabled',['false','true'],item?.enabled?'true':'false')+'<fieldset><legend>Tracking sites</legend>'+sites.map(s=>'<label class="workbench-check"><input type="checkbox" name="sites" value="'+e(s.id)+'" '+(item?.sites.includes(s.id)?'checked':'')+'>'+e(s.name)+'</label>').join('')+'</fieldset><p>Dispatch needs an enabled native pixels connection plus allowed destination hosts. Answered events currently fire when the call completion is received.</p>','Save pixel');
    if(owner)root.innerHTML+=form('Register custom business tag','tracking-pixels/tag',field('key','Tag key','pattern="[a-z][a-z0-9_-]{0,39}"')+'<p>Register a non-identifying business key, then supply it in tracking lease or call simulator tags. Values are included only when the template uses that token.</p>','Register tag');
    root.innerHTML+='<section><h3>Available tokens</h3><p>'+data.tokens.map(token=>'<code>{'+e(token)+'}</code>').join(' · ')+'</p><a href="/workspace-tools?tab=delivery">Delivery jobs and retry history</a></section>';
    root.innerHTML+='<section><h3>Template queue errors</h3>'+table(['Pixel','Call','Event','Error','Action'],data.errors.map(error=>[e(error.name),e(error.call),e(error.event),e(error.error),owner?'<button type="button" data-retry-call="'+e(error.call)+'" data-retry-event="'+e(error.event)+'">Retry template</button>':'Read only']))+'</section>';
    for(const button of root.querySelectorAll('[data-retry-call]'))button.onclick=async()=>{button.disabled=true;try{await request('tracking-pixels/retry',{call:button.dataset.retryCall,event:button.dataset.retryEvent});await renderIntegrationWorkbench({request,escape:e,session,form,field});}catch(error){document.getElementById('status').textContent=error.message;button.disabled=false;}};
  }
  for(const f of root.querySelectorAll('form'))f.addEventListener('submit',async event=>{
    event.preventDefault();event.stopPropagation();const fd=new FormData(f),body=Object.fromEntries(fd),button=f.querySelector('button');button.disabled=true;
    try{if(f.dataset.action==='tracking-pixels'){body.enabled=body.enabled==='true';body.sites=fd.getAll('sites');}
      await request(f.dataset.action,body);location.assign(location.pathname);
    }catch(error){document.getElementById('status').textContent=error.message;}finally{button.disabled=false;}
  });
  return true;
}
