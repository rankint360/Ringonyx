import {test} from 'node:test';import assert from 'node:assert/strict';import {reportRows,metrics,groupRows,safeCSV} from './public/reporting-model.js';
test('multi-dimensional reports combine local and network money without charging imported revenue twice',()=>{
 const rows=reportRows([{id:'a',created:'2026-12-14T07:30:00Z',outcome:'answered',cents:5000,bookings:1,duration:90,site_name:'Alpha',source:'Google',renter_name:'Renter',operator_tags:'["booked"]',historical_revenue:20000},{id:'b',created:'2026-12-14T07:45:00Z',outcome:'missed',cents:0,bookings:0,site_name:'Alpha',source:'Google'}],[{id:'n',created:'2026-12-14T06:00:00Z',outcome:'answered',revenue:8000,payout:3000,seconds:120,buyer_name:'Buyer',offer_name:'Publisher',region:'CA'}],'America/Los_Angeles');
 assert.equal(rows[0].day,'2026-12-13');assert.deepEqual(metrics(rows),{calls:3,connected:2,billable:2,booked:1,revenue:13000,payout:3000,seconds:210});
 const groups=groupRows(rows,['day','source','status']);assert.equal(groups.length,3);assert.equal(groups.find(g=>g.values[1]==='Google'&&g.values[2]==='answered').revenue,5000);assert.equal(groupRows(rows,[])[0].calls,3);assert.throws(()=>groupRows(rows,['invalid']));
 const csv=safeCSV([{name:'=SUM(A1)',note:'a,"b"\nline',cents:5000}]);assert.match(csv,/"'=SUM\(A1\)"/);assert.match(csv,/a,""b""\nline/);
});
