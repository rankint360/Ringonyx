import {randomUUID,createHash} from 'node:crypto';

export function routingWorkbench(db,{query,run,transaction,fail,now,routes}) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS reusable_lists (id TEXT PRIMARY KEY,account TEXT NOT NULL REFERENCES accounts(id),name TEXT NOT NULL,description TEXT NOT NULL,updated TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS reusable_values (list TEXT NOT NULL REFERENCES reusable_lists(id) ON DELETE CASCADE,value TEXT NOT NULL,PRIMARY KEY(list,value));
    CREATE TABLE IF NOT EXISTS reusable_targets (id TEXT PRIMARY KEY,account TEXT NOT NULL REFERENCES accounts(id),name TEXT NOT NULL,destination TEXT NOT NULL,status TEXT NOT NULL,config TEXT NOT NULL,updated TEXT NOT NULL,UNIQUE(account,destination));
    CREATE TABLE IF NOT EXISTS target_groups (id TEXT PRIMARY KEY,account TEXT NOT NULL REFERENCES accounts(id),name TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS target_group_members (group_id TEXT NOT NULL REFERENCES target_groups(id),target TEXT NOT NULL REFERENCES reusable_targets(id),PRIMARY KEY(group_id,target));
    CREATE TABLE IF NOT EXISTS target_group_children(group_id TEXT NOT NULL REFERENCES target_groups(id),child TEXT NOT NULL REFERENCES target_groups(id),PRIMARY KEY(group_id,child));
    CREATE TABLE IF NOT EXISTS nested_group_reservations(call TEXT NOT NULL REFERENCES calls(id),group_id TEXT NOT NULL REFERENCES target_groups(id),created TEXT NOT NULL,PRIMARY KEY(call,group_id));
    CREATE TABLE IF NOT EXISTS target_group_settings (group_id TEXT PRIMARY KEY REFERENCES target_groups(id),config TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS site_target_groups (site TEXT PRIMARY KEY REFERENCES sites(id),group_id TEXT NOT NULL REFERENCES target_groups(id));
    CREATE TABLE IF NOT EXISTS group_call_evidence (call TEXT PRIMARY KEY REFERENCES calls(id),group_id TEXT NOT NULL REFERENCES target_groups(id),created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS group_call_details (call TEXT PRIMARY KEY REFERENCES calls(id),config TEXT NOT NULL,decision TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS target_call_evidence (call TEXT PRIMARY KEY REFERENCES calls(id),target TEXT NOT NULL REFERENCES reusable_targets(id),created TEXT NOT NULL);
  `);
  db.exec('CREATE TABLE IF NOT EXISTS simultaneous_target_reservations(call TEXT NOT NULL REFERENCES calls(id),target TEXT NOT NULL REFERENCES reusable_targets(id),created TEXT NOT NULL,PRIMARY KEY(call,target));');
  db.exec('CREATE TABLE IF NOT EXISTS simultaneous_group_reservations(call TEXT NOT NULL REFERENCES calls(id),group_id TEXT NOT NULL REFERENCES target_groups(id),created TEXT NOT NULL,PRIMARY KEY(call,group_id));');
  const text=(value,label,max=200)=>{
    if(typeof value!=='string'||!value.trim()||value.length>max)fail('Enter '+label+'.');
    return value.trim();
  };
  const own=(table,account,id)=>{
    const row=query('SELECT * FROM '+table+' WHERE id=? AND account=?',id,account)[0];
    if(!row)fail('Unknown workspace record.',404);
    return row;
  };
  const parse=value=>{
    if(typeof value==='string'){try{return JSON.parse(value);}catch{fail('Enter valid JSON.');}}
    return value;
  };
  function values(raw){
    if(typeof raw!=='string'||raw.length>2000000)fail('List input must be at most 2 MB.');
    raw=raw.replace(/^\uFEFF/,'');
    const cells=[];let value='',quoted=false;
    for(let index=0;index<raw.length;index++){
      const char=raw[index];
      if(char==='"'){
        if(quoted&&raw[index+1]==='"'){value+='"';index++;}
        else quoted=!quoted;
      }else if(!quoted&&/[\r\n,]/.test(char)){cells.push(value);value='';}
      else value+=char;
    }
    if(quoted)fail('CSV contains an unfinished quoted value.');
    cells.push(value);
    const items=[...new Set(cells.map(v=>v.trim().toLowerCase()).filter(Boolean))];
    if(items.length>100000||items.some(v=>v.length>200||/[\r\n\x00]/.test(v)))fail('Use at most 100,000 single-line values of 200 characters each.');
    return items;
  }
  function validate(account,input){
    const c=parse(input);
    if(!c||typeof c!=='object'||Array.isArray(c))fail('Enter target settings.');
    const timezone=c.timezone||'America/Los_Angeles';
    try{new Intl.DateTimeFormat('en',{timeZone:timezone});}catch{fail('Invalid target time zone.');}
    const hours=c.hours??[1,2,3,4,5].map(day=>({day,open:'08:00',close:'17:00'}));
    const validTime=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
    if(!Array.isArray(hours)||hours.length>7||new Set(hours.map(h=>h.day)).size!==hours.length||hours.some(h=>!Number.isInteger(h.day)||h.day<0||h.day>6||!validTime(h.open)||!validTime(h.close)||h.open===h.close))fail('Enter distinct weekdays with valid opening and closing times.');
    const holidays=c.holidays||[];
    if(!Array.isArray(holidays)||holidays.length>500||holidays.some(v=>typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v))fail('Use valid YYYY-MM-DD holidays.');
    const limits={};
    for(const key of ['hour','day','week','month','total','concurrency']){
      const n=c.limits?.[key];
      if(n!=null&&(!Number.isSafeInteger(n)||n<1||n>1000000))fail('Limits must be positive whole numbers or null.');
      limits[key]=n??null;
    }
    const coverage={};
    for(const [key,regex] of [['areaCodes',/^[2-9]\d{2}$/],['states',/^[A-Z]{2}$/],['zips',/^(?:\d{5}|[A-Z]\d[A-Z] ?\d[A-Z]\d)$/]]){
      const items=c.coverage?.[key]||[];
      if(!Array.isArray(items)||items.length>500||items.some(v=>typeof v!=='string'||!regex.test(v)))fail('Invalid '+key+' coverage.');
      coverage[key]=[...new Set(items)];
    }
    const rules=c.rules||[];
    if(!Array.isArray(rules)||rules.length>20)fail('Use at most 20 tag rules.');
    const fields=['source','campaign','zip','state','areaCode','lineType','numberLabel','gclid','fbclid','medium','term','content'];
    for(const rule of rules){
      if(!fields.includes(rule.field)||!['equals','not-equals','in-list','not-in-list'].includes(rule.operator)||typeof rule.value!=='string'||rule.value.length>200)fail('Invalid tag rule.');
      if(rule.operator.endsWith('in-list'))own('reusable_lists',account,rule.value);
    }
    const timeout=c.timeout??20;
    if(!Number.isInteger(timeout)||timeout<5||timeout>120)fail('Ring timeout must be 5–120 seconds.');
    if(c.countOn&&!['connected','billable'].includes(c.countOn))fail('Choose connected or billable call counting.');
    if(c.callerId&&!['campaign','caller','tracking'].includes(c.callerId))fail('Invalid caller ID setting.');
    return {timezone,allDay:c.allDay===true,hours,holidays,limits,coverage,rules,timeout,countOn:c.countOn||'connected',callerId:c.callerId||'campaign',pressOne:c.pressOne===true};
  }
  function clock(iso,timezone){
    const date=new Date(iso);
    if(!Number.isFinite(date.valueOf()))fail('Invalid evaluation date.');
    const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date).map(x=>[x.type,x.value]));
    const day=p.year+'-'+p.month+'-'+p.day;
    const d=new Date(day+'T00:00:00Z'),weekday=d.getUTCDay();
    d.setUTCDate(d.getUTCDate()-((weekday+6)%7));
    return {day,month:day.slice(0,7),week:d.toISOString().slice(0,10),hour:day+'T'+p.hour,weekday,minute:Number(p.hour)*60+Number(p.minute)};
  }
  function evaluate(account,target,context={},kind='target'){
    const c=JSON.parse(target.config),at=context.at||now(),time=clock(at,c.timezone),reasons=[];
    if(target.status!=='active')reasons.push('Target '+target.status);
    if(c.holidays.includes(time.day))reasons.push('Holiday closure');
    const mins=v=>Number(v.slice(0,2))*60+Number(v.slice(3));
    if(!c.allDay&&!c.hours.some(h=>{
      const start=mins(h.open),end=mins(h.close);
      return end>start ? h.day===time.weekday&&time.minute>=start&&time.minute<end :
        (h.day===time.weekday&&time.minute>=start)||((h.day+1)%7===time.weekday&&time.minute<end);
    }))reasons.push('Outside target hours');
    const caller=context.caller||'',tags=context.tags||{};
    const fields={...tags,source:context.source||tags.source||'',campaign:context.campaign||tags.campaign||'',zip:context.zip||tags.zip||'',state:context.state||tags.state||'',areaCode:caller.startsWith('+1')?caller.slice(2,5):'',lineType:context.lineType||tags.lineType||'',numberLabel:context.numberLabel||''};
    for(const [key,field] of [['areaCodes','areaCode'],['states','state'],['zips','zip']])if(c.coverage[key].length&&!c.coverage[key].includes(fields[field]))reasons.push('Outside '+key+' coverage');
    for(const rule of c.rules){
      const value=String(fields[rule.field]||'').trim().toLowerCase();
      let match=rule.operator.endsWith('in-list')?Boolean(query('SELECT value FROM reusable_values WHERE list=? AND value=?',rule.value,value).length):value===rule.value.trim().toLowerCase();
      if(rule.operator.startsWith('not-'))match=!match;
      if(!match)reasons.push('Tag rule failed: '+rule.field+' '+rule.operator);
    }
    const evidence=kind==='group'?`(SELECT call,group_id,created FROM group_call_evidence UNION SELECT call,group_id,created FROM nested_group_reservations UNION SELECT r.call,r.group_id,r.created FROM simultaneous_group_reservations r JOIN calls c ON c.id=r.call WHERE c.outcome='pending')`:`(SELECT call,target,created FROM target_call_evidence UNION SELECT r.call,r.target,r.created FROM simultaneous_target_reservations r JOIN calls c ON c.id=r.call WHERE c.outcome='pending')`,column=kind==='group'?'group_id':'target';
    const calls=query(`SELECT e.created,c.outcome,COALESCE(ch.cents,0)+(SELECT COALESCE(SUM(n.revenue),0) FROM local_network_calls l JOIN network_calls n ON n.id=l.network_call WHERE l.call=c.id) AS cents FROM ${evidence} e JOIN calls c ON c.id=e.call LEFT JOIN charges ch ON ch.call=c.id WHERE e.${column}=?`,target.id);
    const counts={hour:0,day:0,week:0,month:0,total:0,concurrency:0};
    for(const call of calls){
      if(call.outcome==='pending')counts.concurrency++;
      if(call.created>at)continue;
      // Pending calls reserve capacity, preventing bursts from overrunning the limits.
      if(call.outcome!=='pending'&&(c.countOn==='billable'?call.cents<=0:call.outcome!=='answered'))continue;
      const t=clock(call.created,c.timezone);counts.total++;
      for(const key of ['hour','day','week','month'])if(t[key]===time[key])counts[key]++;
    }
    for(const [key,limit] of Object.entries(c.limits))if(limit!==null&&counts[key]>=limit)reasons.push(key+' limit reached');
    return {eligible:reasons.length===0,reasons,counts,timezone:c.timezone,timeout:c.timeout,callerId:c.callerId,pressOne:c.pressOne};
  }
  const groupConfig=id=>{const saved=query('SELECT config FROM target_group_settings WHERE group_id=?',id)[0];return saved?JSON.parse(saved.config):{strategy:'priority',weights:{},...validate('',{allDay:true})};};
  return {
    groupPreview(account,site,context={},groupId=null){
      const root=groupId?own('target_groups',account,groupId):query('SELECT g.* FROM site_target_groups s JOIN target_groups g ON g.id=s.group_id WHERE s.site=? AND g.account=?',site,account)[0];if(!root)return null;
      const walk=(id,path=[])=>{if(path.includes(id)||path.length>=8)fail('Invalid or too-deep target group hierarchy.',409);const group=own('target_groups',account,id),config=groupConfig(id),groupEvidence=evaluate(account,{id,status:'active',config:JSON.stringify(config)},context,'group'),groupPath=[...path,id];
        let members=[...query('SELECT t.* FROM target_group_members m JOIN reusable_targets t ON t.id=m.target WHERE m.group_id=? ORDER BY m.rowid',id).map(target=>({id:target.id,target})),...query('SELECT child FROM target_group_children WHERE group_id=? ORDER BY rowid',id).map(g=>({id:g.child,child:g.child}))];
        const ordinal=query('SELECT COUNT(*) AS count FROM (SELECT call FROM group_call_evidence WHERE group_id=? UNION SELECT call FROM nested_group_reservations WHERE group_id=?)',id,id)[0].count;
        if(config.strategy==='round-robin'&&members.length){const start=ordinal%members.length;members=[...members.slice(start),...members.slice(0,start)];}
        if(config.strategy==='weighted'&&members.length){const total=members.reduce((sum,m)=>sum+(config.weights[m.id]||1),0);let slot=createHash('sha256').update(String(context.seed||context.caller||ordinal)+':'+id).digest().readUInt32BE(0)%total;const chosen=members.find(m=>(slot-=config.weights[m.id]||1)<0);members=[chosen,...members.filter(m=>m!==chosen)];}
        let steps=members.flatMap(m=>{if(m.child)return walk(m.child,groupPath).steps;const target=m.target,checked=evaluate(account,target,context);return [{target:target.id,label:target.name,destination:target.destination,groupPath,targetEvidence:checked,attempted:!checked.eligible,reason:checked.reasons.join('; ')||null}];});
        if(!groupEvidence.eligible)steps=steps.map(step=>({...step,attempted:true,reason:'Group '+group.name+': '+groupEvidence.reasons.join('; ')}));
        steps=steps.map(step=>({...step,groupChecks:[{group:id,config,evidence:groupEvidence},...(step.groupChecks||[])]}));return {group:id,strategy:config.strategy,groupEvidence,steps};
      };
      const result=walk(root.id),seen=new Set();result.steps=result.steps.filter(step=>{if(seen.has(step.destination))return false;seen.add(step.destination);return true;}).map((step,index)=>{const failed=(context.failed||[]).includes(step.destination)||(index===0&&['busy','no-answer','after-hours'].includes(context.scenario));return {...step,attempted:step.attempted||failed,reason:step.reason||(failed?'Failed destination':null)};});
      const available=result.steps.filter(s=>!s.attempted);return {...result,next:available[0]||null,ringGroup:result.strategy==='ring-all'?available.map(s=>s.destination):[],menuStatus:'group:'+result.strategy};
    },
    status(account){return query('SELECT * FROM reusable_targets WHERE account=? ORDER BY name',account).map(target=>({id:target.id,name:target.name,destination:target.destination,status:target.status,...evaluate(account,target,{})}));},
    read(account){return {
      lists:query('SELECT l.*,COUNT(v.value) AS count FROM reusable_lists l LEFT JOIN reusable_values v ON v.list=l.id WHERE l.account=? GROUP BY l.id ORDER BY l.name',account),
      targets:query('SELECT * FROM reusable_targets WHERE account=? ORDER BY name',account).map(t=>({...t,config:JSON.parse(t.config)})),
      groups:query('SELECT * FROM target_groups WHERE account=? ORDER BY name',account).map(g=>({...g,config:groupConfig(g.id),sites:query('SELECT site FROM site_target_groups WHERE group_id=?',g.id).map(x=>x.site),children:query('SELECT child FROM target_group_children WHERE group_id=? ORDER BY rowid',g.id).map(x=>x.child),members:query('SELECT target FROM target_group_members WHERE group_id=? ORDER BY rowid',g.id).map(x=>x.target)}))
    };},
    values(account,id){own('reusable_lists',account,id);return query('SELECT value FROM reusable_values WHERE list=? ORDER BY value',id).map(x=>x.value);},
    write(user,action,data){
      if(!['owner','operator'].includes(user.role))fail('Operator access required.',403);
      const account=user.account;
      if(action==='list-save')return transaction(()=>{
        const id=data.id||randomUUID(),name=text(data.name,'list name'),description=typeof data.description==='string'?data.description.slice(0,500):'';
        if(data.id)own('reusable_lists',account,id);
        const mode=data.operation||'replace';if(!['replace','add','remove'].includes(mode))fail('Choose replace, add or remove.');
        const items=values(data.values||'');
        run('INSERT INTO reusable_lists VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,description=excluded.description,updated=excluded.updated',id,account,name,description,now());
        if(mode==='replace')run('DELETE FROM reusable_values WHERE list=?',id);
        for(const value of items)mode==='remove'?run('DELETE FROM reusable_values WHERE list=? AND value=?',id,value):run('INSERT OR IGNORE INTO reusable_values VALUES (?,?)',id,value);
        if(query('SELECT COUNT(*) AS count FROM reusable_values WHERE list=?',id)[0].count>100000)fail('List exceeds 100,000 values.');
        return {id,saved:true};
      });
      if(action==='target-save'){
        const id=data.id||randomUUID(),name=text(data.name,'target name'),destination=text(data.destination,'international phone number');
        if(!/^\+[1-9]\d{7,14}$/.test(destination))fail('Use an international phone number. SIP/browser delivery is not connected.');
        if(data.id){const prior=own('reusable_targets',account,id);if(prior.destination!==destination)fail('Create a new target to change its phone number. Existing call evidence must retain the destination.',409);}
        const status=data.state||'active';if(!['active','paused','archived'].includes(status))fail('Invalid target status.');
        const config=validate(account,data.config);
        if(query('SELECT id FROM reusable_targets WHERE account=? AND destination=? AND id<>?',account,destination,id).length)fail('This phone already has a target.',409);
        run('INSERT INTO reusable_targets VALUES (?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,status=excluded.status,config=excluded.config,updated=excluded.updated',id,account,name,destination,status,JSON.stringify(config),now());
        return {id,saved:true};
      }
      if(action==='group-save')return transaction(()=>{
        const id=data.id||randomUUID();if(data.id)own('target_groups',account,id);
        const members=parse(data.members);if(!Array.isArray(members)||members.length>100)fail('Use up to 100 group members.');
        for(const member of members)own('reusable_targets',account,member);
        const children=data.children===undefined?(data.id?query('SELECT child FROM target_group_children WHERE group_id=? ORDER BY rowid',id).map(g=>g.child):[]):parse(data.children);if(!Array.isArray(children)||children.length+members.length>100)fail('Use up to 100 combined targets/groups.');for(const child of children){own('target_groups',account,child);if(child===id)fail('A group cannot contain itself.');}
        const descendants=(current,path=[])=>{if(current===id||path.includes(current)||path.length>=7)fail('Group hierarchy contains a cycle or exceeds eight levels.');for(const g of query('SELECT child FROM target_group_children WHERE group_id=?',current))descendants(g.child,[...path,current]);};for(const child of children)descendants(child);

        const input=data.config?parse(data.config):{strategy:'priority'},strategy=input.strategy||'priority';if(!['priority','round-robin','weighted','ring-all'].includes(strategy))fail('Choose a group strategy.');
        const weights={};for(const [target,weight] of Object.entries(input.weights||{})){if(![...members,...children].includes(target)||!Number.isInteger(weight)||weight<1||weight>100)fail('Use member weights from 1 to 100.');weights[target]=weight;}
        const config={...validate(account,{allDay:true,timezone:input.timezone,limits:input.limits,countOn:input.countOn}),strategy,weights};
        run('INSERT INTO target_groups VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name',id,account,text(data.name,'group name'));
        run('INSERT INTO target_group_settings VALUES (?,?) ON CONFLICT(group_id) DO UPDATE SET config=excluded.config',id,JSON.stringify(config));
        run('DELETE FROM target_group_members WHERE group_id=?',id);
        for(const member of new Set(members))run('INSERT INTO target_group_members VALUES (?,?)',id,member);
        run('DELETE FROM target_group_children WHERE group_id=?',id);for(const child of new Set(children))run('INSERT INTO target_group_children VALUES (?,?)',id,child);
        const checkTree=(root,path=[])=>{if(path.includes(root)||path.length>=8)fail('Group hierarchy contains a cycle or exceeds eight levels.');for(const g of query('SELECT child FROM target_group_children WHERE group_id=?',root))checkTree(g.child,[...path,root]);};for(const group of query('SELECT id FROM target_groups WHERE account=?',account))checkTree(group.id);
        return {id,saved:true};
      });
      if(action==='group-detach'){own('sites',account,data.site);run('DELETE FROM site_target_groups WHERE site=?',data.site);return {saved:true};}
      if(action==='attach')return transaction(()=>{
        own('sites',account,data.site);
        if(query('SELECT site FROM site_routing_rules WHERE site=?',data.site).length)fail('Detach the routing rule before attaching targets or a group.',409);
        if(!data.group&&query('SELECT site FROM site_target_groups WHERE site=?',data.site).length)fail('Edit or detach the active group before attaching an individual target.',409);
        const targets=data.group?query('SELECT t.* FROM reusable_targets t JOIN target_group_members m ON m.target=t.id WHERE m.group_id=? AND t.account=? ORDER BY t.name',own('target_groups',account,data.group).id,account):[own('reusable_targets',account,data.target)];
        const current=routes.list(account).filter(r=>r.site===data.site);
        const next=[...current];for(const target of targets)if(!next.some(r=>r.destination===target.destination))next.push({label:target.name,destination:target.destination});
        routes.save(account,data.site,data.group?next.slice(0,10):next);if(data.group)run('INSERT INTO site_target_groups VALUES (?,?) ON CONFLICT(site) DO UPDATE SET group_id=excluded.group_id',data.site,data.group);else run('DELETE FROM site_target_groups WHERE site=?',data.site);return {saved:true};
      });
      if(action==='evaluate'){
        const target=own('reusable_targets',account,data.target);
        return evaluate(account,target,{...data,tags:data.tags?parse(data.tags):{}});
      }
      fail('Unknown routing workbench operation.',404);
    },
    apply(account,steps,context){return steps.map(step=>{
      const target=query('SELECT * FROM reusable_targets WHERE account=? AND destination=?',account,step.destination)[0];
      if(!target)return step;
      const result=evaluate(account,target,context);
      return {...step,target:target.id,targetEvidence:result,attempted:step.attempted||!result.eligible,reason:step.reason||result.reasons.join('; ')||null};
    });},
    snapshot(account,call,destination,decision){
      if(decision?.group){if(destination){run('INSERT INTO group_call_evidence VALUES (?,?,?)',call,decision.group,now());const path=decision.steps.find(s=>s.destination===destination&&!s.attempted)?.groupPath||[];for(const group of path)if(group!==decision.group)run('INSERT OR IGNORE INTO nested_group_reservations VALUES (?,?,?)',call,group,now());}run('INSERT INTO group_call_details VALUES (?,?,?)',call,JSON.stringify(groupConfig(decision.group)),JSON.stringify({group:decision.group,strategy:decision.strategy,eligibility:decision.groupEvidence,selected:destination,ringGroup:decision.ringGroup,groupPath:decision.steps.find(s=>s.destination===destination&&!s.attempted)?.groupPath||[],hierarchy:decision.steps.map(s=>({target:s.target,groups:s.groupPath,checks:s.groupChecks,attempted:s.attempted,reason:s.reason}))}));}
      const target=query('SELECT id FROM reusable_targets WHERE account=? AND destination=?',account,destination)[0];
      if(target)run('INSERT INTO target_call_evidence VALUES (?,?,?)',call,target.id,now());
    }
  };
}
