const readable=['sites','campaigns','calls','numbers','reports','config'];
export const mcpVersions=['2025-03-26','2025-06-18','2025-11-25'];
export function httpMCP(message,key,ops){
 const error=(code,text,id=message?.id??null)=>({status:200,body:{jsonrpc:'2.0',id,error:{code,message:text}}});
 if(!message||message.jsonrpc!=='2.0'||typeof message.method!=='string'||message.id!==undefined&&message.id!==null&&!['string','number'].includes(typeof message.id))return error(-32600,'Invalid request');
 if(message.id===undefined)return {status:202};
 const scopes=key.scope.split(' '),uri=name=>'ringonyx://workspace/'+name;let result;
 if(message.method==='initialize')result={protocolVersion:mcpVersions.includes(message.params?.protocolVersion)?message.params.protocolVersion:'2025-11-25',capabilities:{resources:{}},serverInfo:{name:'ringonyx-http',version:'1.0.0'}};
 else if(message.method==='ping')result={};
 else if(message.method==='resources/list')result={resources:readable.filter(name=>scopes.includes(name)).map(name=>({uri:uri(name),name,mimeType:'application/json'}))};
 else if(message.method==='resources/read'){const resource=readable.find(name=>uri(name)===message.params?.uri);if(!resource||!scopes.includes(resource))return error(-32000,'Resource is unavailable to this key.');try{result={contents:[{uri:uri(resource),mimeType:'application/json',text:JSON.stringify(ops.readResource(key.account,resource))}]};}catch{return error(-32000,'Resource could not be read.');}}
 else return error(-32601,'Method not found');
 return {status:200,body:{jsonrpc:'2.0',id:message.id,result}};
}
