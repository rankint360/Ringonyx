export async function renderCallImport({request,escape:e,session,form,select}){
  if(location.pathname!=='/calls/import')return false;
  const root=document.getElementById('dashboard'),sites=await request('sites'),imports=await request('call-import');
  const table=(headers,rows)=>'<div class="console-table"><table><thead><tr>'+headers.map(h=>'<th>'+e(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+e(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  root.innerHTML='<a href="/calls">Call log</a><h1>Import call history</h1><p>Upload CSV, match the columns and review a preview before importing. Historical calls appear in the call log. Historical revenue is preserved as evidence and does not create invoices or wallet charges. Recording URLs remain metadata until a separate private import is authorized from the call detail page.</p>';
  if(session.role==='owner')root.innerHTML+=form('Upload an export','call-import/inspect','<label>CSV file<input id="call-import-file" type="file" accept=".csv,text/csv"></label><label>CSV text<textarea name="csv" rows="8" required maxlength="2000000"></textarea></label>','Read columns')+'<div id="import-mapping"></div><section id="import-preview" aria-live="polite"></section>';
  root.innerHTML+='<section><h3>Imports</h3>'+table(['Source','State','Imported calls','Created'],imports.map(r=>[r.provider,r.state,r.imported,r.created]))+'</section>';
  const status=document.getElementById('status');let csv='',stage;
  root.querySelector('#call-import-file')?.addEventListener('change',async event=>{const file=event.target.files[0];if(!file)return;if(file.size>2000000){status.textContent='Use a CSV of at most 2 MB.';return;}root.querySelector('textarea').value=await file.text();});
  const formElement=root.querySelector('form');
  formElement?.addEventListener('submit',async event=>{
    event.preventDefault();event.stopPropagation();
    try{
      csv=new FormData(formElement).get('csv');const inspected=await request('call-import/inspect',{csv});
      const fields=['date','outcome','caller','duration','externalId','revenue','recording','source'];
      const guesses={date:['date','created','timestamp','start_time'],outcome:['status','outcome','result'],caller:['caller','caller_number','from'],duration:['duration','talk','seconds'],externalId:['id','call_id','callid'],revenue:['revenue','amount'],recording:['recording','recording_url'],source:['source','campaign']};
      document.getElementById('import-mapping').innerHTML=form('Match columns','call-import/preview',select('site','Tracking site',sites,'id','name')+'<label>Source system<input name="provider" required value="CSV import"></label><p>Dates need ISO format with a time zone, for example 2026-11-01T10:30:00-08:00. Duration is seconds, revenue is dollars, callers use +1 format.</p>'+fields.map(field=>'<label>'+field+'<select name="'+field+'" '+(['date','outcome'].includes(field)?'required':'')+'><option value="">Not mapped</option>'+inspected.headers.map(header=>'<option value="'+e(header)+'" '+(guesses[field].includes(header.toLowerCase())?'selected':'')+'>'+e(header)+'</option>').join('')+'</select></label>').join('')+'<h3>File preview</h3>'+table(inspected.headers,inspected.sample)+'<p>'+inspected.count+' rows</p>','Validate and preview');
      const mappingForm=document.querySelector('#import-mapping form');
      mappingForm.addEventListener('submit',async event=>{
        event.preventDefault();event.stopPropagation();
        try{
          const values=Object.fromEntries(new FormData(mappingForm)),mapping=Object.fromEntries(fields.map(field=>[field,values[field]]));
          stage=await request('call-import/preview',{csv,site:values.site,provider:values.provider,mapping});
          document.getElementById('import-preview').innerHTML='<h3>Ready to import '+stage.count+' calls</h3><p>Historical revenue $'+(stage.historicalRevenue/100).toFixed(2)+' is evidence only.</p>'+table(['Date','Outcome','Caller','Seconds','Historical cents'],stage.sample.map(r=>[r.created,r.outcome,r.caller,r.duration,r.revenue]))+'<button type="button" id="commit-call-import">Import reviewed history</button>';
          document.getElementById('commit-call-import').onclick=async event=>{event.target.disabled=true;try{const result=await request('call-import/commit',{id:stage.id});status.textContent=result.imported+' calls imported. '+(result.duplicates||0)+' duplicates skipped.';await renderCallImport({request,escape:e,session,form,select});}catch(error){status.textContent=error.message;event.target.disabled=false;}};
        }catch(error){status.textContent=error.message;}
      });
    }catch(error){status.textContent=error.message;}
  });return true;
}
