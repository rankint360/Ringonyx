import {randomUUID,createHash} from 'node:crypto';
const kinds=['play','menu','question','branch','split','target','group','voicemail','hangup','webhook','profile'];
const fields=['source','campaign','zip','state','areaCode','lineType','answer','gclid','fbclid','medium','term','content'];
export function flows(db,{query,run,transaction,fail,required,now,workbench}){
  db.exec(`CREATE TABLE IF NOT EXISTS call_flows(id TEXT PRIMARY KEY,account TEXT NOT NULL REFERENCES accounts(id),name TEXT NOT NULL,revision TEXT NOT NULL,updated TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS flow_versions(id TEXT PRIMARY KEY,flow TEXT NOT NULL REFERENCES call_flows(id),definition TEXT NOT NULL,created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS site_flows(site TEXT PRIMARY KEY REFERENCES sites(id),flow TEXT NOT NULL REFERENCES call_flows(id));
    CREATE TABLE IF NOT EXISTS flow_evidence(call TEXT PRIMARY KEY REFERENCES calls(id),revision TEXT NOT NULL REFERENCES flow_versions(id),trace TEXT NOT NULL,terminal TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS flow_audio(id TEXT PRIMARY KEY,account TEXT NOT NULL REFERENCES accounts(id),name TEXT NOT NULL,mime TEXT NOT NULL,bytes BLOB,created TEXT NOT NULL,archived INTEGER NOT NULL DEFAULT 0);`);
  const own=(table,account,id)=>{const row=query('SELECT * FROM '+table+' WHERE id=? AND account=?',id,account)[0];if(!row)fail('Unknown workspace record.',404);return row;};
  const parse=value=>{if(typeof value!=='string')return value;try{return JSON.parse(value);}catch{fail('Enter a valid flow definition.');}};
  const edge=value=>value||null;
  function validate(account,input,lookup=(table,id)=>own(table,account,id)){
    const value=parse(input);
    if(!value||typeof value!=='object'||!Array.isArray(value.nodes)||!value.nodes.length||value.nodes.length>100)fail('Use one to 100 flow steps.');
    const ids=new Set();
    const nodes=value.nodes.map(raw=>{
      if(!raw||typeof raw!=='object'||!kinds.includes(raw.type)||typeof raw.id!=='string'||!/^[\w-]{1,64}$/.test(raw.id)||ids.has(raw.id))fail('Use distinct step IDs and supported types.');
      ids.add(raw.id);
      const n={id:raw.id,type:raw.type,label:required(raw.label,'step label').slice(0,120),next:edge(raw.next)};
      if(['play','menu','question','voicemail','hangup'].includes(n.type)){
        n.text=typeof raw.text==='string'?raw.text.slice(0,2000):'';n.audio=raw.audio||'';
        if(n.audio){const audio=lookup('flow_audio',n.audio);if(audio.archived)fail('Choose an active audio prompt.');}
      }
      if(n.type==='menu'){
        if(!raw.options||typeof raw.options!=='object'||Array.isArray(raw.options)||Object.keys(raw.options).length>12)fail('Use at most twelve keypad choices.');
        n.options={};for(const [digit,destination] of Object.entries(raw.options)){if(!/^[0-9*#]$/.test(digit)||typeof destination!=='string')fail('Invalid keypad choice.');n.options[digit]=destination;}
        n.otherwise=edge(raw.otherwise);
      }
      if(n.type==='question'){
        n.key=raw.key||'answer';if(!/^[a-zA-Z][\w-]{0,49}$/.test(n.key))fail('Use a short answer field name.');
        n.mode=raw.mode||'keypad';if(!['keypad','speech'].includes(n.mode))fail('Choose keypad or speech input.');
        n.otherwise=edge(raw.otherwise);
      }
      if(n.type==='branch'){
        n.field=raw.field;n.operator=raw.operator;n.value=typeof raw.value==='string'?raw.value.slice(0,500):'';
        if(!fields.includes(n.field)&&!/^answer\.[a-zA-Z][\w-]{0,49}$/.test(n.field||''))fail('Unsupported branch field.');
        if(!['equals','not-equals','contains','in-list','not-in-list','present'].includes(n.operator))fail('Unsupported branch comparison.');
        if(n.operator.endsWith('in-list'))lookup('reusable_lists',n.value);
        n.yes=edge(raw.yes);n.no=edge(raw.no);
      }
      if(n.type==='split'){
        if(!Array.isArray(raw.paths)||raw.paths.length<2||raw.paths.length>10)fail('Use two to ten split paths.');
        n.paths=raw.paths.map(path=>{if(!Number.isInteger(path.weight)||path.weight<1||path.weight>100||typeof path.next!=='string')fail('Split weights must be from 1 to 100.');return {weight:path.weight,next:path.next};});
      }
      if(n.type==='group'){lookup('target_groups',raw.group);n.group=raw.group;n.otherwise=edge(raw.otherwise);}
      if(n.type==='target'){lookup('reusable_targets',raw.target);n.target=raw.target;n.otherwise=edge(raw.otherwise);}
      if(n.type==='webhook'){
        let url;try{url=new URL(raw.url);}catch{fail('Enter an HTTPS webhook URL.');}
        if(url.protocol!=='https:'||url.username||url.password||url.hash||url.port||url.href.length>2000)fail('Use a standard HTTPS webhook URL.');
        n.url=url.href;n.login=raw.login||'';
        if(n.login)lookup('saved_credentials',n.login);
      }
      if(n.type==='profile')n.provider='caller-profiles';
      return n;
    });
    const start=value.start||nodes[0].id;if(!ids.has(start))fail('Choose an existing start step.');
    for(const n of nodes){for(const destination of [n.next,n.otherwise,n.yes,n.no,...Object.values(n.options||{}),...(n.paths||[]).map(p=>p.next)])if(destination&&!ids.has(destination))fail('Step '+n.id+' points to an unknown step.');}
    return {start,nodes};
  }
  function readFlow(account,id,revision){
    const flow=own('call_flows',account,id),version=query('SELECT * FROM flow_versions WHERE flow=? AND id=?',id,revision||flow.revision)[0];
    if(!version)fail('Unknown flow version.',404);return {...flow,version:version.id,definition:JSON.parse(version.definition)};
  }
  function evaluate(account,id,context={}){
    const flow=readFlow(account,id,context.revision),graph=flow.definition,steps=[],trace=[],answers=Object.assign(Object.create(null),context.answers||{});
    const tags={...(context.tags||{}),source:context.source||'',campaign:context.campaign||'',zip:context.zip||'',state:context.state||'',areaCode:context.caller?.startsWith('+1')?context.caller.slice(2,5):'',lineType:context.lineType||''};
    let current=graph.start,terminal='ended',chosenGroup=null;
    for(let iteration=0;current&&iteration<100;iteration++){
      const node=graph.nodes.find(n=>n.id===current);if(!node)fail('Flow has an invalid edge.',409);
      const entry={step:node.id,type:node.type,label:node.label};trace.push(entry);
      let next=node.next;
      if(node.type==='play')entry.prompt=node.text;
      if(node.type==='menu'){
        const digit=String(context.inputs?.[node.id]??context.digit??'');
        entry.choice=digit;entry.prompt=node.text;next=node.options[digit]||node.otherwise;
        if(!next){terminal='waiting-for-keypad';current=null;break;}
      }
      if(node.type==='question'){
        const answer=context.inputs?.[node.id]??answers[node.key];entry.prompt=node.text;
        if(answer==null||String(answer).trim()===''){next=node.otherwise;if(!next){terminal='waiting-for-answer';current=null;break;}}
        else {answers[node.key]=String(answer).slice(0,1000);entry.answer=answers[node.key];}
      }
      if(node.type==='branch'){
        const value=String(node.field.startsWith('answer.')?answers[node.field.slice(7)]||'':node.field==='answer'?answers.answer||'':tags[node.field]||'').trim().toLowerCase();
        let match=node.operator==='present'?Boolean(value):node.operator==='contains'?value.includes(node.value.toLowerCase()):node.operator.endsWith('in-list')?Boolean(query('SELECT value FROM reusable_values WHERE list=? AND value=?',node.value,value).length):value===node.value.toLowerCase();
        if(node.operator.startsWith('not-'))match=!match;entry.matched=match;next=match?node.yes:node.no;
      }
      if(node.type==='split'){
        const seed=String(context.seed||context.caller||'preview')+':'+node.id;
        const total=node.paths.reduce((sum,p)=>sum+p.weight,0);let slot=createHash('sha256').update(seed).digest().readUInt32BE(0)%total;
        const chosen=node.paths.find(p=>{slot-=p.weight;return slot<0;});next=chosen.next;entry.path=next;
      }
      if(node.type==='group'){const decision=workbench.groupPreview(account,null,context,node.group);steps.push(...decision.steps);entry.group=node.group;entry.eligibility=decision.groupEvidence;entry.strategy=decision.strategy;if(decision.next){terminal='target';chosenGroup=decision;current=null;break;}next=node.otherwise||next;}
      if(node.type==='target'){
        const target=own('reusable_targets',account,node.target),tested=workbench.write({account,role:'operator'},'evaluate',{...context,target:node.target});
        const failed=(context.failed||[]).includes(target.destination);
        steps.push({label:target.name,destination:target.destination,target:target.id,attempted:!tested.eligible||failed,reason:failed?'Failed destination':tested.reasons.join('; ')||null});
        entry.eligible=tested.eligible&&!failed;
        if(entry.eligible){terminal='target';current=null;break;}
        next=node.otherwise||next;
      }
      if(node.type==='webhook'||node.type==='profile')entry.externalAction='Not executed in simulation';
      if(node.type==='hangup'||node.type==='voicemail'){terminal=node.type;current=null;break;}
      current=next;
    }
    if(current)terminal='step-limit';
    return {...(chosenGroup?{group:chosenGroup.group,groupEvidence:chosenGroup.groupEvidence,strategy:chosenGroup.strategy,ringGroup:chosenGroup.ringGroup}:{}),flow:flow.id,revision:flow.version,trace,answers,terminal,steps,next:steps.find(s=>!s.attempted)||null,menuStatus:'flow:'+terminal,prompt:trace.find(s=>s.prompt)?.prompt||null};
  }
  return {
    validateImport:(account,definition,lookup)=>validate(account,definition,lookup),
    read(account){return {kinds,fields,flows:query('SELECT * FROM call_flows WHERE account=? ORDER BY name',account).map(row=>({...row,sites:query('SELECT site FROM site_flows WHERE flow=?',row.id).map(s=>s.site)})),
      versions:query('SELECT v.id,v.flow,v.created FROM flow_versions v JOIN call_flows f ON f.id=v.flow WHERE f.account=? ORDER BY v.created DESC LIMIT 200',account),
      audio:query('SELECT id,name,mime,length(bytes) AS size,created,archived FROM flow_audio WHERE account=? ORDER BY created DESC',account)};},
    detail:readFlow,evaluate,
    forSite(account,site,context){const linked=query('SELECT f.id FROM site_flows s JOIN call_flows f ON f.id=s.flow WHERE s.site=? AND f.account=?',site,account)[0];return linked?evaluate(account,linked.id,context):null;},
    snapshot(call,result){if(result?.revision)run('INSERT INTO flow_evidence VALUES (?,?,?,?)',call,result.revision,JSON.stringify({trace:result.trace,answers:result.answers}),result.terminal);},
    write(user,action,data){
      if(!['owner','operator'].includes(user.role))fail('Operator access required.',403);const account=user.account;
      if(action==='save')return transaction(()=>{
        const id=data.id||randomUUID();if(data.id)own('call_flows',account,id);
        const definition=validate(account,data.definition),version=randomUUID(),created=now();
        if(data.id&&data.expectedRevision&&own('call_flows',account,id).revision!==data.expectedRevision)fail('Flow changed in another session. Reload before saving.',409);
        run('INSERT INTO call_flows VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,revision=excluded.revision,updated=excluded.updated',id,account,required(data.name,'flow name').slice(0,200),version,created);
        run('INSERT INTO flow_versions VALUES (?,?,?,?)',version,id,JSON.stringify(definition),created);return {id,revision:version,saved:true};
      });
      if(action==='restore'){
        const old=readFlow(account,data.id,data.revision);return this.write(user,'save',{id:old.id,name:old.name,definition:old.definition,expectedRevision:data.expectedRevision});
      }
      if(action==='attach'){
        own('sites',account,data.site);if(data.flow&&query('SELECT site FROM site_routing_rules WHERE site=?',data.site).length)fail('Detach the routing rule before attaching a call flow.',409);if(data.flow){own('call_flows',account,data.flow);run('INSERT INTO site_flows VALUES (?,?) ON CONFLICT(site) DO UPDATE SET flow=excluded.flow',data.site,data.flow);}else run('DELETE FROM site_flows WHERE site=?',data.site);
        return {saved:true};
      }
      if(action==='simulate')return evaluate(account,data.id,data.context||{});
      if(action==='audio-archive'){
        own('flow_audio',account,data.id);if(typeof data.archived!=='boolean')fail('Choose an audio state.');
        run('UPDATE flow_audio SET archived=? WHERE id=?',Number(data.archived),data.id);return {saved:true};
      }
      fail('Unknown flow operation.',404);
    },
    upload(user,name,mime,bytes){
      if(!['owner','operator'].includes(user.role))fail('Operator access required.',403);
      if(!['audio/mpeg','audio/wav','audio/ogg','audio/webm','audio/mp4'].includes(mime))fail('Choose a supported audio format.',415);
      if(!bytes.length||bytes.length>10*1024*1024)fail('Audio must be between 1 byte and 10 MB.',413);
      const total=query('SELECT COALESCE(SUM(length(bytes)),0) AS size FROM flow_audio WHERE account=?',user.account)[0].size;
      if(total+bytes.length>100*1024*1024)fail('Prompt library has reached its 100 MB limit.',409);
      const id=randomUUID();run('INSERT INTO flow_audio VALUES (?,?,?,?,?,?,0)',id,user.account,required(name,'audio name').slice(0,200),mime,bytes,now());return {id};
    },
    audio(account,id){return own('flow_audio',account,id);}
  };
}
