export function rtbReport(db,{query,fail,now}){
 db.exec('CREATE INDEX IF NOT EXISTS auction_report_period ON auctions(account,created);');
 function select(account,input={}){
  const args=[account],terms=[];
  for(const [key,op] of [['from','>='],['through','<']])if(input[key]){
   const date=input[key];if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<'1900-01-01'||date>'9998-12-31'||!Number.isFinite(Date.parse(date+'T00:00:00Z'))||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date)fail('Choose valid UTC auction dates.');
   terms.push('a.created'+op+'?');args.push(key==='through'?new Date(Date.parse(date+'T00:00:00Z')+86400000).toISOString():date+'T00:00:00.000Z');
  }
  if(input.from&&input.through&&input.from>input.through)fail('Choose an end date after the start.');
  if(input.auction){if(typeof input.auction!=='string'||input.auction.length>200||!query('SELECT id FROM auctions WHERE account=? AND id=?',account,input.auction).length)fail('Unknown auction.',404);terms.push('a.id=?');args.push(input.auction);}
  const sql=`WITH selected AS (SELECT a.*,c.buyer AS winner,d.bid AS winning_bid FROM auctions a LEFT JOIN network_calls c ON c.id=a.call AND c.account=a.account LEFT JOIN network_decisions d ON d.call=c.id WHERE a.account=?${terms.length?' AND '+terms.join(' AND '):''}), bids AS (SELECT a.id AS auction,a.reference,a.created,a.deadline,a.state AS auction_state,t.buyer,b.name,r.cents,r.timely,j.state AS delivery_state,CASE WHEN a.winner=t.buyer THEN 1 ELSE 0 END AS won,CASE WHEN r.cents IS NOT NULL THEN CASE WHEN r.timely=1 THEN 'on-time' ELSE 'late' END WHEN j.state IN ('queued','sending') AND a.deadline>=? AND a.state='open' THEN 'pending' WHEN j.state IN ('failed','dead','canceled') OR j.error IS NOT NULL THEN 'error' ELSE 'no-response' END AS response FROM selected a JOIN auction_targets t ON t.auction=a.id JOIN buyers b ON b.id=t.buyer AND b.account=a.account LEFT JOIN auction_bids r ON r.auction=t.auction AND r.buyer=t.buyer LEFT JOIN delivery_jobs j ON j.account=a.account AND j.provider='bidding' AND j.reference=a.id || ':' || t.buyer)`;
  args.push(now());return {sql,args};
 }
 const queries={auctions:'SELECT id,reference,created,deadline,state,winner,winning_bid FROM selected ORDER BY created DESC,id DESC',buyers:"SELECT buyer,name,COUNT(*) AS requested,SUM(cents IS NOT NULL) AS responses,SUM(response='on-time') AS timely,SUM(won) AS wins,SUM(response='late') AS late,SUM(response='pending') AS pending,SUM(response='error') AS errors,SUM(response='no-response') AS no_response FROM bids GROUP BY buyer,name ORDER BY requested DESC,buyer",bids:'SELECT auction,reference,created,buyer,name,cents,timely,won,delivery_state,response FROM bids ORDER BY created DESC,auction DESC,buyer'};
 const fields={auctions:['id','reference','created','deadline','state','winner','winning_bid'],buyers:['buyer','name','requested','responses','timely','wins','late','pending','errors','no_response'],bids:['auction','reference','created','buyer','name','cents','timely','won','delivery_state','response']};
 function kind(input){const name=input.kind||'auctions';if(!Object.hasOwn(queries,name))fail('Choose a supported bidding report.');return name;}
 return {
  read(account,input={}){
   const s=select(account,input),name=kind(input),page=Number(input.page||0);if(!Number.isSafeInteger(page)||page<0||!Number.isSafeInteger(page*100))fail('Choose a valid bidding page.');
   const total=query(s.sql+' SELECT COUNT(*) AS n FROM ('+queries[name]+')',...s.args)[0].n,actual=Math.min(page,Math.max(0,Math.ceil(total/100)-1));
   const metrics=query(s.sql+" SELECT (SELECT COUNT(*) FROM selected) AS auctions,(SELECT COUNT(*) FROM selected WHERE winner IS NOT NULL) AS awards,COUNT(*) AS requested,COALESCE(SUM(response='on-time'),0) AS timely,COALESCE(SUM(response='late'),0) AS late,COALESCE(SUM(response='pending'),0) AS pending,COALESCE(SUM(response='error'),0) AS errors,COALESCE(SUM(response='no-response'),0) AS no_response FROM bids",...s.args)[0];
   const counterArgs=[account],counterWhere=['account=?'];for(const [key,op]of [['from','>='],['through','<=']])if(input[key]){counterWhere.push('day'+op+'?');counterArgs.push(input[key]);}
   const requests=input.auction?[]:query('SELECT kind,SUM(count) AS count FROM network_request_metrics WHERE '+counterWhere.join(' AND ')+' GROUP BY kind',...counterArgs);
   return {kind:name,total,page:actual,pages:Math.max(1,Math.ceil(total/100)),metrics,requests,timezone:'UTC',rows:query(s.sql+' '+queries[name]+' LIMIT 100 OFFSET ?',...s.args,actual*100)};
  },
  export(account,input={}){const s=select(account,input),name=kind(input);return {fields:fields[name],rows:db.prepare(s.sql+' '+queries[name]).iterate(...s.args)};}
 };
}
