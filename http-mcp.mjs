const readable=['sites','campaigns','calls','numbers','reports','config'];
const readTools=scopes=>readable.filter(name=>scopes.includes(name)).map(name=>({name:'read_'+name,title:'Read workspace '+name,description:'Read '+name+' within this developer key workspace and scope. This tool does not modify records or contact providers.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}}));
const writeDefinitions=[
 {name:'create_site',title:'Create a quarantined tracking site',description:'Register a local site and number, initially quarantined. Does not buy or claim a carrier number.',fields:{name:{type:'string',minLength:1,maxLength:200},number:{type:'string',pattern:'^\\+[1-9][0-9]{7,14}$'}}},
 {name:'replace_site_routes',title:'Replace site fallback destinations',description:'Replace all local fallback destinations for a workspace site. Empty routes clears them.',fields:{site:{type:'string',minLength:1,maxLength:100},routes:{type:'array',maxItems:10,items:{type:'object',properties:{label:{type:'string',minLength:1,maxLength:200},destination:{type:'string',pattern:'^\\+[1-9][0-9]{7,14}$'}},required:['label','destination'],additionalProperties:false}}}}
];
export const mcpTools=scopes=>[...readTools(scopes),...(scopes.includes('config:write')?writeDefinitions.map(tool=>({name:tool.name,title:tool.title,description:tool.description,inputSchema:{type:'object',properties:{...tool.fields,reference:{type:'string',minLength:1,maxLength:120}},required:[...Object.keys(tool.fields),'reference'],additionalProperties:false},annotations:{readOnlyHint:false,destructiveHint:tool.name==='replace_site_routes',idempotentHint:true,openWorldHint:false}})):[])];
export function mcpToolCall(params,scopes){
 const definition=writeDefinitions.find(tool=>tool.name===params?.name);
 if(!definition)return {read:mcpToolResource(params,scopes)};
 if(!scopes.includes('config:write'))throw Error('Tool is unavailable to this key.');
 const input=params.arguments,fields=[...Object.keys(definition.fields),'reference'];
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(key=>!fields.includes(key))||fields.some(key=>!Object.hasOwn(input,key)))throw Error('Provide exactly the documented write arguments.');
 for(const field of fields.filter(field=>field!=='routes'))if(typeof input[field]!=='string'||!input[field].trim()||input[field].length>(field==='reference'?120:field==='site'?100:200))throw Error('Invalid '+field+'.');
 const phone=value=>typeof value==='string'&&/^\+[1-9][0-9]{7,14}$/.test(value);
 if(definition.name==='create_site'&&!phone(input.number))throw Error('Provide an E.164 number.');
 if(definition.name==='replace_site_routes'&&(!Array.isArray(input.routes)||input.routes.length>10||input.routes.some(row=>!row||typeof row!=='object'||Array.isArray(row)||Object.keys(row).length!==2||typeof row.label!=='string'||!row.label.trim()||row.label.length>200||!phone(row.destination))))throw Error('Provide up to ten labeled E.164 destinations.');
 return {write:definition.name==='create_site'?'sites':'routing',input};
}
export function mcpToolResource(params,scopes){const tool=readTools(scopes).find(tool=>tool.name===params?.name);if(!tool)throw Error('Tool is unavailable to this key.');const args=params.arguments;if(args!==undefined&&(!args||typeof args!=='object'||Array.isArray(args)||Object.keys(args).length))throw Error('This read tool accepts an empty arguments object only.');return tool.name.slice(5);}
export const mcpVersions=['2025-03-26','2025-06-18','2025-11-25'];
export function httpMCP(message,key,ops){
 const error=(code,text,id=message?.id??null)=>({status:200,body:{jsonrpc:'2.0',id,error:{code,message:text}}});
 if(!message||message.jsonrpc!=='2.0'||typeof message.method!=='string'||message.id!==undefined&&message.id!==null&&!['string','number'].includes(typeof message.id))return error(-32600,'Invalid request');
 if(message.id===undefined)return {status:202};
 const scopes=key.scope.split(' '),uri=name=>'ringonyx://workspace/'+name;let result;
 if(message.method==='initialize')result={protocolVersion:mcpVersions.includes(message.params?.protocolVersion)?message.params.protocolVersion:'2025-11-25',capabilities:{resources:{},tools:{listChanged:false}},serverInfo:{name:'ringonyx-http',version:'1.0.0'}};
 else if(message.method==='ping')result={};
 else if(message.method==='tools/list'){if(message.params?.cursor)return error(-32602,'Unknown tool cursor.');result={tools:mcpTools(scopes)};}
 else if(message.method==='tools/call'){let call;try{call=mcpToolCall(message.params,scopes);}catch(cause){return error(-32602,cause.message); }try{const data=call.write?ops.writeResource(key,call.write,call.input):ops.readResource(key.account,call.read);result={content:[{type:'text',text:JSON.stringify({data})}],structuredContent:{data},isError:false};}catch{result={content:[{type:'text',text:'Workspace operation failed. No provider action was requested.'}],isError:true};}}
 else if(message.method==='resources/list')result={resources:readable.filter(name=>scopes.includes(name)).map(name=>({uri:uri(name),name,mimeType:'application/json'}))};
 else if(message.method==='resources/read'){const resource=readable.find(name=>uri(name)===message.params?.uri);if(!resource||!scopes.includes(resource))return error(-32000,'Resource is unavailable to this key.');try{result={contents:[{uri:uri(resource),mimeType:'application/json',text:JSON.stringify(ops.readResource(key.account,resource))}]};}catch{return error(-32000,'Resource could not be read.');}}
 else return error(-32601,'Method not found');
 return {status:200,body:{jsonrpc:'2.0',id:message.id,result}};
}
