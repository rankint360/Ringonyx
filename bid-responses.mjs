// An explicit response contract, not a general XML or XPath interpreter.
const fieldPattern=/^[A-Za-z_][A-Za-z0-9_-]{0,99}(?:\.[A-Za-z_][A-Za-z0-9_-]{0,99}){0,15}$/;
export function validBidField(value){return typeof value==='string'&&value.length<=300&&fieldPattern.test(value)&&!value.split('.').some(p=>['__proto__','prototype','constructor'].includes(p));}
export function bidResponseSettings(buyer){
 const responseFormat=buyer.responseFormat??'json',bidUnit=buyer.bidUnit??'cents',bidField=buyer.bidField||'bid_cents';
 if(!['json','xml'].includes(responseFormat)||!['cents','usd'].includes(bidUnit)||!validBidField(bidField))throw Error('Invalid buyer response contract.');
 return {responseFormat,bidUnit,bidField};
}
export async function readBidXML(response){
 const chunks=[];let length=0;
 for await(const chunk of response.body){length+=chunk.byteLength;if(length>250000)throw Error('Provider response exceeds size limit.');chunks.push(Buffer.from(chunk));}
 try{return new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks));}catch{throw Error('Buyer XML must be UTF-8.');}
}
function xmlValue(source,path){
 const invalid=()=>{throw Error('Buyer XML is malformed, ambiguous or outside the supported contract.');};
 if(typeof source!=='string'||Buffer.byteLength(source)>250000)invalid();
 // No DTD, entities, namespaces, attributes, comments, CDATA or processing instructions.
 source=source.replace(/^\uFEFF/,'').replace(/^<\?xml version="1\.0"(?: encoding="[Uu][Tt][Ff]-8")?\?>/,'');
 if(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(source))invalid();
 const stack=[],matches=[];let roots=0,nodes=0,offset=0;
 const decode=text=>text.replace(/&([^;]*);|&/g,(whole,entity)=>{
  const named={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"};if(Object.hasOwn(named,entity))return named[entity];
  if(!/^#(?:[0-9]{1,7}|x[0-9a-fA-F]{1,6})$/.test(entity||''))invalid();
  const n=entity[1]==='x'?parseInt(entity.slice(2),16):Number(entity.slice(1));
  if(!([9,10,13].includes(n)||n>=32&&n<=0xd7ff||n>=0xe000&&n<=0xfffd||n>=0x10000&&n<=0x10ffff))invalid();return String.fromCodePoint(n);
 });
 while(offset<source.length){
  if(source[offset]!=='<'){
   const end=source.indexOf('<',offset),text=source.slice(offset,end<0?source.length:end);if(text.includes(']]>'))invalid();
   const value=decode(text);if(!stack.length&&value.trim())invalid();if(stack.length)stack.at(-1).text+=value;offset=end<0?source.length:end;continue;
  }
  const end=source.indexOf('>',offset);if(end<0)invalid();const token=source.slice(offset,end+1);offset=end+1;
  const close=token.match(/^<\/([A-Za-z_][A-Za-z0-9_-]{0,99})\s*>$/);
  if(close){const node=stack.pop();if(!node||node.name!==close[1])invalid();if([...stack.map(n=>n.name),node.name].join('.')===path){if(node.children)invalid();matches.push(node.text.trim());}continue;}
  const open=token.match(/^<([A-Za-z_][A-Za-z0-9_-]{0,99})\s*(\/?)>$/);if(!open||++nodes>1000||stack.length>=16)invalid();
  if(!stack.length&&++roots>1)invalid();if(stack.length)stack.at(-1).children++;
  const node={name:open[1],text:'',children:0};stack.push(node);
  if(open[2]){if(stack.map(n=>n.name).join('.')===path)matches.push('');stack.pop();}
 }
 if(stack.length||roots!==1||matches.length!==1)invalid();return matches[0];
}
export function bidCents(body,settings){
 const {responseFormat,bidField,bidUnit}=bidResponseSettings(settings);let value;
 if(responseFormat==='xml')value=xmlValue(body,bidField);
 else {value=body;for(const part of bidField.split('.')){if(!value||typeof value!=='object'||Array.isArray(value)||!Object.hasOwn(value,part))throw Error('Buyer bid field is missing.');value=value[part];}}
 let cents;
 if(bidUnit==='usd'){
  if(typeof value!=='string'||!/^\d{1,5}(?:\.\d{1,2})?$/.test(value))throw Error('Buyer USD bids must be decimal strings with at most two fractional digits.');
  const [dollars,fraction='']=value.split('.');cents=Number(dollars)*100+Number(fraction.padEnd(2,'0'));
 }else if(responseFormat==='xml'){
  if(!/^\d{1,7}$/.test(value))throw Error('Buyer XML cents must be a nonnegative integer.');cents=Number(value);
 }else cents=value;
 if(!Number.isSafeInteger(cents)||cents<0||cents>1000000)throw Error('Buyer bid must be between zero and 1,000,000 cents.');return cents;
}
