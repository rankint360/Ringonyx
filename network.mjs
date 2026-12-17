import { randomUUID,createHash } from 'node:crypto';

export function network(db, { query, run, transaction, fail, required, whole, phone, now }) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS merchant_invoice_refunds(kind TEXT NOT NULL,invoice TEXT NOT NULL,reference TEXT NOT NULL,cents INTEGER NOT NULL,created TEXT NOT NULL,PRIMARY KEY(kind,invoice,reference));
    CREATE TABLE IF NOT EXISTS network_request_metrics(account TEXT NOT NULL REFERENCES accounts(id),kind TEXT NOT NULL,day TEXT NOT NULL,count INTEGER NOT NULL,PRIMARY KEY(account,kind,day));
    CREATE TABLE IF NOT EXISTS buyers (
      id TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id),
      name TEXT NOT NULL, destination TEXT NOT NULL, region TEXT NOT NULL,
      price INTEGER NOT NULL, minimum INTEGER NOT NULL, cap INTEGER NOT NULL,
      concurrency INTEGER NOT NULL, token TEXT UNIQUE NOT NULL
    );
    CREATE TABLE IF NOT EXISTS publisher_offers (
      id TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id),
      name TEXT NOT NULL, payout INTEGER NOT NULL, token TEXT UNIQUE NOT NULL,
      api_token TEXT UNIQUE NOT NULL
    );
    CREATE TABLE IF NOT EXISTS network_calls (
      id TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id),
      offer TEXT NOT NULL REFERENCES publisher_offers(id), buyer TEXT REFERENCES buyers(id),
      reference TEXT NOT NULL, region TEXT NOT NULL, created TEXT NOT NULL,
      outcome TEXT NOT NULL, seconds INTEGER, revenue INTEGER NOT NULL DEFAULT 0,
      payout INTEGER NOT NULL DEFAULT 0, UNIQUE(offer, reference)
    );
    CREATE INDEX IF NOT EXISTS network_buyer_activity ON network_calls(buyer, created, outcome);
    CREATE TABLE IF NOT EXISTS first_party_offers(site TEXT PRIMARY KEY REFERENCES sites(id),offer TEXT UNIQUE NOT NULL REFERENCES publisher_offers(id));
    CREATE TABLE IF NOT EXISTS local_network_calls(call TEXT PRIMARY KEY REFERENCES calls(id),network_call TEXT UNIQUE NOT NULL REFERENCES network_calls(id));
    CREATE TABLE IF NOT EXISTS network_caller_terms(call TEXT PRIMARY KEY REFERENCES network_calls(id),caller_hash TEXT NOT NULL,duplicate_days INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS network_qualification(call TEXT PRIMARY KEY REFERENCES network_calls(id),reason TEXT NOT NULL,duplicate_of TEXT);
    CREATE TABLE IF NOT EXISTS network_settlement_times (call TEXT PRIMARY KEY REFERENCES network_calls(id), created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS network_suppression (
      account TEXT NOT NULL REFERENCES accounts(id), region TEXT NOT NULL,
      PRIMARY KEY(account, region)
    );
    CREATE TABLE IF NOT EXISTS network_pauses (
      account TEXT NOT NULL REFERENCES accounts(id), kind TEXT NOT NULL,
      party TEXT NOT NULL, PRIMARY KEY(account, kind, party)
    );
    CREATE TABLE IF NOT EXISTS publisher_quality (
      offer TEXT PRIMARY KEY REFERENCES publisher_offers(id), missed_limit INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS network_decisions (
      call TEXT PRIMARY KEY REFERENCES network_calls(id),
      strategy TEXT NOT NULL, floor INTEGER NOT NULL, bid INTEGER,
      outcome TEXT NOT NULL, reason TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS network_buyer_budgets (
      buyer TEXT PRIMARY KEY REFERENCES buyers(id), daily_cents INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS network_buyer_credit (
      buyer TEXT NOT NULL REFERENCES buyers(id), reference TEXT NOT NULL,
      cents INTEGER NOT NULL, created TEXT NOT NULL, PRIMARY KEY(buyer, reference)
    );
    CREATE TABLE IF NOT EXISTS network_call_evidence (
      call TEXT PRIMARY KEY REFERENCES network_calls(id),
      minimum INTEGER, payout INTEGER NOT NULL, candidates TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS network_exploration (
      account TEXT PRIMARY KEY REFERENCES accounts(id), sample_limit INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS network_invoices (
      id TEXT PRIMARY KEY, buyer TEXT NOT NULL REFERENCES buyers(id), created TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS network_invoice_lines (
      call TEXT PRIMARY KEY REFERENCES network_calls(id),
      invoice TEXT NOT NULL REFERENCES network_invoices(id), cents INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS network_invoice_buyer ON network_invoices(buyer);
    CREATE INDEX IF NOT EXISTS network_invoice_items ON network_invoice_lines(invoice);
    CREATE TABLE IF NOT EXISTS network_invoice_entries (
      invoice TEXT NOT NULL REFERENCES network_invoices(id), reference TEXT NOT NULL,
      kind TEXT NOT NULL CHECK(kind IN ('payment','credit')), cents INTEGER NOT NULL CHECK(cents>0),
      created TEXT NOT NULL, PRIMARY KEY(invoice, reference)
    );
    CREATE TABLE IF NOT EXISTS network_invoice_disputes (
      invoice TEXT PRIMARY KEY REFERENCES network_invoices(id),
      reason TEXT NOT NULL, opened TEXT NOT NULL, resolution TEXT, resolved TEXT
    );
  `);
  const region = value => {
    const result = required(value, 'region').toUpperCase();
    if (!/^[A-Z]{2}$/.test(result)) fail('Use a two-letter region code.');
    return result;
  };
  const details = `SELECT c.*, b.name AS buyer_name, o.name AS publisher_name,
    lc.call AS tracking_call,nq.reason AS qualification_reason,nq.duplicate_of,d.strategy, d.floor, d.bid, d.reason, e.minimum, e.payout AS offered_payout, e.candidates, il.invoice
    FROM network_calls c LEFT JOIN buyers b ON b.id=c.buyer JOIN publisher_offers o ON o.id=c.offer
    LEFT JOIN network_decisions d ON d.call=c.id LEFT JOIN network_call_evidence e ON e.call=c.id
    LEFT JOIN local_network_calls lc ON lc.network_call=c.id LEFT JOIN network_qualification nq ON nq.call=c.id
    LEFT JOIN network_invoice_lines il ON il.call=c.id`;
  const prepaidTotals = `
    (SELECT SUM(credit.cents) FROM network_buyer_credit credit WHERE credit.buyer=b.id) AS funded,
    (SELECT COALESCE(SUM(CASE WHEN c.outcome='pending' THEN COALESCE(d.bid,b.price) ELSE c.revenue END),0)
      FROM network_calls c LEFT JOIN network_decisions d ON d.call=c.id
      WHERE c.buyer=b.id AND c.created>=(SELECT MIN(created) FROM network_buyer_credit WHERE buyer=b.id)) AS credit_used`;
  function invoices(column, value) {
    return query(`SELECT i.id, i.created, b.name AS buyer_name,
      COALESCE((SELECT SUM(cents) FROM network_invoice_entries WHERE invoice=i.id),0)-COALESCE((SELECT SUM(f.cents) FROM merchant_invoice_refunds f WHERE f.kind='buyer' AND f.invoice=i.id),0) AS applied,
      SUM(l.cents) AS cents, COUNT(*) AS calls, d.reason, d.opened, d.resolution, d.resolved
      FROM network_invoices i JOIN buyers b ON b.id=i.buyer
      JOIN network_invoice_lines l ON l.invoice=i.id
      LEFT JOIN network_invoice_disputes d ON d.invoice=i.id
      WHERE b.${column}=? GROUP BY i.id ORDER BY i.created DESC, i.id`, value).map(invoice => ({
      ...invoice,
      ...query("SELECT due,voided,reason AS void_reason FROM invoice_lifecycle WHERE kind='buyer' AND invoice=?",invoice.id)[0],
      entries: query("SELECT reference,kind,cents,created FROM network_invoice_entries WHERE invoice=? UNION ALL SELECT reference,'refund',-cents,created FROM merchant_invoice_refunds WHERE kind='buyer' AND invoice=? ORDER BY created,reference",invoice.id,invoice.id),
      lines: query(`SELECT c.reference, l.cents FROM network_invoice_lines l
        JOIN network_calls c ON c.id=l.call WHERE l.invoice=? ORDER BY c.created, c.id`, invoice.id)
    }));
  }
  const endpoints = {
    exploration(account, data) {
      const limit = whole(data.limit, 100);
      run(`INSERT INTO network_exploration VALUES (?, ?) ON CONFLICT(account)
        DO UPDATE SET sample_limit=excluded.sample_limit`, account, limit);
      return { limit };
    },
    quality(account, data) {
      const offer = required(data.offer, 'publisher offer');
      const limit = whole(data.limit, 1000);
      if (!query('SELECT id FROM publisher_offers WHERE id=? AND account=?', offer, account).length) fail('Unknown publisher offer.', 404);
      run(`INSERT INTO publisher_quality VALUES (?, ?) ON CONFLICT(offer)
        DO UPDATE SET missed_limit=excluded.missed_limit`, offer, limit);
      return { offer, limit };
    },
    'invoice-entry'(account, data) {
      const invoice = required(data.invoice, 'invoice');
      const reference = required(data.reference, 'entry reference');
      const cents = whole(data.cents, 100000000);
      const { kind } = data;
      if (!cents || !['payment', 'credit'].includes(kind)) fail('Choose a payment or credit and enter a positive amount.');
      return transaction(() => {
        const [record] = query(`SELECT
          (SELECT SUM(cents) FROM network_invoice_lines WHERE invoice=i.id) AS total,
          COALESCE((SELECT SUM(cents) FROM network_invoice_entries WHERE invoice=i.id),0)-COALESCE((SELECT SUM(f.cents) FROM merchant_invoice_refunds f WHERE f.kind='buyer' AND f.invoice=i.id),0) AS applied
          FROM network_invoices i JOIN buyers b ON b.id=i.buyer WHERE i.id=? AND b.account=?`, invoice, account);
        if (!record) fail('Unknown buyer invoice.', 404);
        const [prior] = query('SELECT kind, cents FROM network_invoice_entries WHERE invoice=? AND reference=?', invoice, reference);
        if (prior) {
          if (prior.kind !== kind || prior.cents !== cents) fail('Entry reference already used.', 409);
          return { invoice, reference, kind, cents };
        }
        if (cents > record.total - record.applied) fail('Amount exceeds invoice balance.', 409);
        run('INSERT INTO network_invoice_entries VALUES (?, ?, ?, ?, ?)', invoice, reference, kind, cents, now());
        return { invoice, reference, kind, cents };
      });
    },
    dispute(account, data) {
      const invoice = required(data.invoice, 'invoice');
      const reason = required(data.reason, 'dispute reason');
      return transaction(() => {
        if (!query(`SELECT i.id FROM network_invoices i JOIN buyers b ON b.id=i.buyer
          WHERE i.id=? AND b.account=?`, invoice, account).length) fail('Unknown buyer invoice.', 404);
        const [prior] = query('SELECT reason, resolved FROM network_invoice_disputes WHERE invoice=?', invoice);
        if (prior && (prior.reason !== reason || prior.resolved)) fail('Invoice already has a dispute record.', 409);
        if (!prior) run('INSERT INTO network_invoice_disputes (invoice, reason, opened) VALUES (?, ?, ?)', invoice, reason, now());
        return { invoice, reason };
      });
    },
    'resolve-dispute'(account, data) {
      const invoice = required(data.invoice, 'invoice');
      const resolution = required(data.resolution, 'resolution');
      return transaction(() => {
        const [prior] = query(`SELECT d.resolution FROM network_invoice_disputes d
          JOIN network_invoices i ON i.id=d.invoice JOIN buyers b ON b.id=i.buyer
          WHERE d.invoice=? AND b.account=?`, invoice, account);
        if (!prior) fail('Unknown buyer invoice dispute.', 404);
        if (prior.resolution && prior.resolution !== resolution) fail('Dispute already resolved.', 409);
        if (!prior.resolution) run('UPDATE network_invoice_disputes SET resolution=?, resolved=? WHERE invoice=?',
          resolution, now(), invoice);
        return { invoice, resolution };
      });
    },
    invoices(account, data) {
      const buyer = required(data.buyer, 'buyer');
      return transaction(() => {
        if (!query('SELECT id FROM buyers WHERE id=? AND account=?', buyer, account).length) fail('Unknown buyer.', 404);
        const calls = query(`SELECT c.id, c.revenue FROM network_calls c
          LEFT JOIN network_invoice_lines l ON l.call=c.id
          WHERE c.account=? AND c.buyer=? AND c.revenue>0 AND l.call IS NULL AND (? IS NULL OR COALESCE((SELECT created FROM network_settlement_times st WHERE st.call=c.id),c.created)<?)`, account, buyer,data.before||null,data.before||null);
        if (!calls.length) fail('No uninvoiced buyer charges.', 409);
        const id = randomUUID();
        run('INSERT INTO network_invoices VALUES (?, ?, ?)', id, buyer, now());
        for (const call of calls) run('INSERT INTO network_invoice_lines VALUES (?, ?, ?)', call.id, id, call.revenue);
        return { id, calls: calls.length, cents: calls.reduce((total, call) => total + call.revenue, 0) };
      });
    },
    credit(account, data) {
      const buyer = required(data.buyer, 'buyer');
      const reference = required(data.reference, 'credit reference');
      const cents = whole(data.cents, 100000000);
      if (!cents) fail('Credit must be positive.');
      return transaction(() => {
        if (!query('SELECT id FROM buyers WHERE id=? AND account=?', buyer, account).length) fail('Unknown buyer.', 404);
        const [prior] = query('SELECT cents FROM network_buyer_credit WHERE buyer=? AND reference=?', buyer, reference);
        if (prior && prior.cents !== cents) fail('Credit reference already used with a different amount.', 409);
        if (!prior) run('INSERT INTO network_buyer_credit VALUES (?, ?, ?, ?)', buyer, reference, cents, now());
        return { buyer, reference, cents };
      });
    },
    budget(account, data) {
      const id = required(data.buyer, 'buyer');
      const budget = whole(data.budget, 100000000);
      return transaction(() => {
        if (!query('SELECT id FROM buyers WHERE id=? AND account=?', id, account).length) fail('Unknown buyer.', 404);
        if (budget === 0) run('DELETE FROM network_buyer_budgets WHERE buyer=?', id);
        else run(`INSERT INTO network_buyer_budgets VALUES (?, ?)
          ON CONFLICT(buyer) DO UPDATE SET daily_cents=excluded.daily_cents`, id, budget);
        return { id, budget: budget || null };
      });
    },
    buyers(account, data) {
      const id = randomUUID();
      const cap = whole(data.cap, 100000);
      const concurrency = whole(data.concurrency, 10000);
      if (!cap || !concurrency) fail('Capacity limits must be positive.');
      const budget = whole(data.budget ?? 0, 100000000);
      return transaction(() => {
        run('INSERT INTO buyers VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', id, account,
          required(data.name, 'buyer name'), phone(data.destination), region(data.region),
          whole(data.price, 1000000), whole(data.minimum, 86400), cap, concurrency, randomUUID());
        if (budget) run('INSERT INTO network_buyer_budgets VALUES (?, ?)', id, budget);
        return { id };
      });
    },
    publishers(account, data) {
      const id = randomUUID();
      run('INSERT INTO publisher_offers VALUES (?, ?, ?, ?, ?, ?)', id, account,
        required(data.name, 'publisher offer'), whole(data.payout, 1000000), randomUUID(), randomUUID());
      return { id };
    },
    suppression(account, data) {
      const code = region(data.region);
      if (data.enabled === false) run('DELETE FROM network_suppression WHERE account=? AND region=?', account, code);
      else run('INSERT OR IGNORE INTO network_suppression VALUES (?, ?)', account, code);
      return { region: code };
    },
    pause(account, data) {
      const kind = data.kind;
      if (!['buyer', 'publisher'].includes(kind) || typeof data.paused !== 'boolean') fail('Choose a partner and a pause state.');
      const party = required(data.party, 'partner');
      const table = kind === 'buyer' ? 'buyers' : 'publisher_offers';
      return transaction(() => {
        if (!query('SELECT id FROM ' + table + ' WHERE id=? AND account=?', party, account).length) fail('Unknown partner.', 404);
        if (data.paused) run('INSERT OR IGNORE INTO network_pauses VALUES (?, ?, ?)', account, kind, party);
        else run('DELETE FROM network_pauses WHERE account=? AND kind=? AND party=?', account, kind, party);
        return { party, paused: data.paused };
      });
    }
  };
  function match(account, data, commit, bidOverrides = null,origin='publisher') {
    const code = region(data.region);
    const offerId = required(data.offer, 'publisher offer');
    const floor = whole(data.floor ?? 0, 1000000);
    const strategy = data.strategy ?? 'price';
    if (!['price','predictive'].includes(strategy)) fail('Unknown routing strategy.');
    const [offer] = query('SELECT * FROM publisher_offers WHERE id=? AND account=?', offerId, account);
    if (!offer) fail('Unknown publisher offer.', 404);
    const metricKind=origin==='direct'?(commit?'direct-call':'direct-preview'):bidOverrides?'auction':commit?'post':'ping';run('INSERT INTO network_request_metrics VALUES (?,?,?,1) ON CONFLICT(account,kind,day) DO UPDATE SET count=count+1',account,metricKind,now().slice(0,10));
    const reference = commit ? required(data.reference, 'call reference') : null;
    const [prior] = reference ? query('SELECT * FROM network_calls WHERE offer=? AND reference=?', offerId, reference) : [];
    if (prior) {
      const [decision] = query('SELECT strategy, floor, outcome FROM network_decisions WHERE call=?', prior.id);
      if (prior.region !== code || (decision && (decision.floor !== floor || decision.strategy !== strategy))) {
        fail('Call reference already used for different routing inputs.', 409);
      }
      return { id: prior.id, outcome: decision?.outcome ?? prior.outcome, buyer: prior.buyer };
    }
    const timestamp = now();
    const suppressed = query('SELECT region FROM network_suppression WHERE account=? AND region=?', account, code).length > 0;
    const paused = query("SELECT party FROM network_pauses WHERE account=? AND kind='publisher' AND party=?", account, offerId).length > 0;
    const exploration = query('SELECT sample_limit FROM network_exploration WHERE account=?', account)[0]?.sample_limit ?? 0;
    const candidates = query(`SELECT b.*, limits.daily_cents,
      EXISTS(SELECT 1 FROM network_pauses p WHERE p.account=b.account AND p.kind='buyer' AND p.party=b.id) AS paused,
      (SELECT COUNT(*) FROM network_calls c WHERE c.buyer=b.id AND c.outcome IN ('pending','answered','missed')) AS samples,
      ${prepaidTotals},
      (SELECT COALESCE(SUM(CASE WHEN c.outcome='pending' THEN COALESCE(d.bid,b.price) ELSE c.revenue END), 0)
        FROM network_calls c LEFT JOIN network_decisions d ON d.call=c.id WHERE c.buyer=b.id AND c.created>=?) AS committed,
      (SELECT COUNT(*) FROM network_calls c WHERE c.buyer=b.id AND c.outcome!='blocked' AND c.created>=?) AS daily,
      (SELECT COUNT(*) FROM network_calls c WHERE c.buyer=b.id AND c.outcome='pending') AS active,
      (SELECT AVG(c.revenue) FROM network_calls c WHERE c.buyer=b.id AND c.outcome IN ('answered','missed')) AS yield
      FROM buyers b LEFT JOIN network_buyer_budgets limits ON limits.buyer=b.id
      WHERE b.account=? ORDER BY b.id`, timestamp.slice(0,10), timestamp.slice(0,10), account);
    if (bidOverrides) for (const candidate of candidates) {
      candidate.contractPrice=candidate.price;
      candidate.price=bidOverrides.get(candidate.id) ?? 0;
    }
    const excluded = buyer => {
      if (paused) return 'Publisher offer paused';
      if (suppressed) return 'Region suppressed';
      if (buyer.region !== code) return 'Outside buyer coverage';
      if (buyer.paused) return 'Buyer paused';
      if (bidOverrides && !bidOverrides.has(buyer.id)) return 'No timely bid';
      if (buyer.price < Math.max(floor, offer.payout)) return 'Below effective bid floor';
      if (buyer.daily >= buyer.cap) return 'Daily call cap reached';
      if (buyer.active >= buyer.concurrency) return 'Concurrent call cap reached';
      if (buyer.daily_cents !== null && buyer.committed + buyer.price > buyer.daily_cents) return 'Daily budget reached';
      if (buyer.funded !== null && buyer.credit_used + buyer.price > buyer.funded) return 'Prepaid balance reached';
      return null;
    };
    const exploring = buyer => strategy === 'predictive' && buyer.samples < exploration;
    const eligible = candidates.filter(buyer => !excluded(buyer));
    eligible.sort((a, b) => Number(exploring(b)) - Number(exploring(a))
      || (exploring(a) && exploring(b) ? a.samples - b.samples : 0)
      || (strategy === 'predictive' ? (b.yield ?? b.price) - (a.yield ?? a.price) : 0)
      || b.price - a.price || a.id.localeCompare(b.id));
    const buyer = eligible[0];
    const outcome = buyer ? 'pending' : suppressed || paused ? 'suppressed' : 'unmatched';
    const qualified = candidates.filter(b => b.region === code && !b.paused &&
      (!bidOverrides || bidOverrides.has(b.id)) && b.price >= Math.max(floor, offer.payout));
    const reason = buyer ? 'Matched' : paused ? 'Publisher offer paused' : suppressed ? 'Region suppressed'
      : qualified.length && qualified.every(candidate => excluded(candidate) === 'Daily budget reached')
        ? 'Buyer budget reached' : qualified.length && qualified.every(candidate => excluded(candidate) === 'Prepaid balance reached')
          ? 'Buyer prepaid balance reached' : qualified.length ? 'Buyer capacity reached' : 'No active buyer meets coverage and floor';
    if (!commit) return { outcome, buyer: buyer?.name ?? null, bid: buyer?.price ?? null, reason };
    const id = randomUUID();
    run(`INSERT INTO network_calls (id, account, offer, buyer, reference, region, created, outcome)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, id, account, offerId, buyer?.id ?? null, reference, code, timestamp, outcome);
    run('INSERT INTO network_decisions VALUES (?, ?, ?, ?, ?, ?)', id, strategy, floor, buyer?.price ?? null, outcome, reason);
    const evidence = candidates.map(candidate => ({
      name: candidate.name, bid: candidate.price,
      ...(bidOverrides ? {contractPrice:candidate.contractPrice}:{}),
      samples: candidate.samples, exploration: exploring(candidate), rank: eligible.includes(candidate) ? eligible.indexOf(candidate) + 1 : null,
      expectedRevenue: strategy === 'predictive' ? Math.round(candidate.yield ?? candidate.price) : null,
      decision: candidate === buyer ? 'Selected' : excluded(candidate) ?? 'Ranked below winner'
    }));
    run('INSERT INTO network_call_evidence VALUES (?, ?, ?, ?)', id, buyer?.minimum ?? null, offer.payout, JSON.stringify(evidence));
    if(buyer&&data.caller){const normalized=phone(data.caller),term=query("SELECT duplicate_days FROM customer_terms WHERE account=? AND kind='buyer' AND party=?",account,buyer.id)[0];run('INSERT INTO network_caller_terms VALUES (?,?,?)',id,createHash('sha256').update(normalized).digest('hex'),term?.duplicate_days||0);}
    return { id, outcome, buyer: buyer?.id ?? null };
  }
  db.exec('CREATE TABLE IF NOT EXISTS network_call_supersessions(old TEXT PRIMARY KEY REFERENCES network_calls(id),replacement TEXT UNIQUE NOT NULL REFERENCES network_calls(id),tracking_call TEXT NOT NULL REFERENCES calls(id),created TEXT NOT NULL);');
  return {
    direct(account,data,commit=true){return transaction(()=>{const buyer=query('SELECT * FROM buyers WHERE id=? AND account=?',data.buyer,account)[0];if(!buyer||!query('SELECT id FROM sites WHERE id=? AND account=?',data.site,account).length)fail('Unknown buyer or tracking site.',404);let offer=query('SELECT offer FROM first_party_offers WHERE site=?',data.site)[0]?.offer;if(!offer){offer=endpoints.publishers(account,{name:'Owned number: '+data.site,payout:0}).id;run('INSERT INTO first_party_offers VALUES (?,?)',data.site,offer);}const term=query("SELECT duplicate_days FROM customer_terms WHERE account=? AND kind='buyer' AND party=?",account,buyer.id)[0];const repeat=data.caller&&term?.duplicate_days&&query('SELECT c.id FROM network_calls c JOIN network_caller_terms t ON t.call=c.id WHERE c.buyer=? AND t.caller_hash=? AND c.revenue>0 AND c.created>=? LIMIT 1',buyer.id,createHash('sha256').update(phone(data.caller)).digest('hex'),new Date(Date.parse(now())-term.duplicate_days*86400000).toISOString()).length;return match(account,{offer,reference:data.reference,region:buyer.region,floor:0,strategy:'price',caller:data.caller},commit,new Map([[buyer.id,repeat?0:buyer.price]]),'direct');});},
    reassignDirect(account,data){const unavailable=Symbol('unavailable');try{return transaction(()=>{const old=query('SELECT n.*,c.site,c.outcome AS local_outcome FROM local_network_calls l JOIN network_calls n ON n.id=l.network_call JOIN calls c ON c.id=l.call JOIN sites s ON s.id=c.site WHERE l.call=? AND n.account=? AND s.account=?',data.call,account,account)[0];if(!old||old.outcome!=='pending'||old.local_outcome!=='pending')fail('Buyer reservation is no longer pending.',409);const carrier=query('SELECT bridged,ended,settled FROM telnyx_voice_calls WHERE call=? AND account=?',data.call,account)[0];if(!carrier||carrier.bridged||carrier.ended||carrier.settled)fail('Only an unbridged active Telnyx call can change buyer.',409);if(old.buyer===data.buyer)return {id:old.id,buyer:old.buyer,outcome:'pending',duplicate:true};const buyer=query('SELECT id,region FROM buyers WHERE id=? AND account=?',data.buyer,account)[0];if(!buyer||buyer.region!==old.region)throw unavailable;const caller=query('SELECT caller FROM call_context WHERE call=?',data.call)[0]?.caller||'',next=this.direct(account,{site:old.site,buyer:data.buyer,caller,reference:'reassignment:'+data.call+':'+data.buyer});if(next.outcome!=='pending'||query('SELECT outcome FROM network_calls WHERE id=?',next.id)[0]?.outcome!=='pending')throw unavailable;run("UPDATE network_calls SET outcome='blocked',seconds=0 WHERE id=?",old.id);run('INSERT INTO network_qualification VALUES (?,?,NULL)',old.id,'Reassigned before bridge');run('INSERT OR IGNORE INTO network_settlement_times VALUES (?,?)',old.id,now());run('INSERT INTO network_call_supersessions VALUES (?,?,?,?)',old.id,next.id,data.call,now());run('UPDATE local_network_calls SET network_call=? WHERE call=?',next.id,data.call);return next;});}catch(error){if(error===unavailable)return null;throw error;}},
    cancelDirect(account,localCall){return transaction(()=>{const linked=query('SELECT n.id,n.outcome FROM local_network_calls l JOIN network_calls n ON n.id=l.network_call WHERE l.call=? AND n.account=?',localCall,account)[0];if(!linked||linked.outcome!=='pending')return {released:false};run("UPDATE network_calls SET outcome='blocked',seconds=0 WHERE id=?",linked.id);run('INSERT INTO network_qualification VALUES (?,?,NULL)',linked.id,'Caller failed pre-routing challenge');run('INSERT OR IGNORE INTO network_settlement_times VALUES (?,?)',linked.id,now());return {released:true};});},
    award(account,data,bids) {
      return transaction(()=>match(account,data,true,bids));
    },
    buyerDispute(token, data) {
      const invoice = required(data.invoice, 'invoice');
      const [buyer] = query(`SELECT b.account FROM buyers b JOIN network_invoices i ON i.buyer=b.id
        WHERE b.token=? AND i.id=?`, token, invoice);
      if (!buyer) fail('Unknown buyer invoice.', 404);
      return endpoints.dispute(buyer.account, data);
    },
    publisherRequest(token, action, data) {
      const [offer] = query('SELECT id, account FROM publisher_offers WHERE api_token=?', token);
      if (!offer) fail('Unknown publisher offer.', 404);
      const input = { ...data, offer: offer.id };
      return action === 'ping' ? match(offer.account, input, false)
        : transaction(() => match(offer.account, input, true));
    },
    portal(kind, token) {
      const buyer = kind === 'buyer';
      const table = buyer ? 'buyers' : 'publisher_offers';
      const [party] = query('SELECT id, name FROM ' + table + ' WHERE token=?', token);
      if (!party) fail('Portal not found.', 404);
      const field = buyer ? 'c.revenue' : 'c.payout';
      const calls = query(`SELECT c.reference, c.region, c.created, c.outcome, c.seconds, ${field} AS cents
        FROM network_calls c WHERE ${buyer ? 'c.buyer' : 'c.offer'}=? ORDER BY c.created DESC`, party.id);
      return { name: party.name, kind, calls, ...(buyer ? { invoices: invoices('id', party.id) } : {}) };
    },
    list(account, role) {
      const buyers = query(`SELECT b.*, limits.daily_cents AS budget, ${prepaidTotals},
        COALESCE(SUM(CASE WHEN c.outcome='pending' THEN COALESCE(d.bid,b.price) ELSE 0 END),0) AS reserved,
        COALESCE(SUM(c.revenue),0) AS spent
        FROM buyers b LEFT JOIN network_buyer_budgets limits ON limits.buyer=b.id
        LEFT JOIN network_calls c ON c.buyer=b.id AND c.created>=?
        LEFT JOIN network_decisions d ON d.call=c.id
        WHERE b.account=? GROUP BY b.id ORDER BY b.name`, now().slice(0,10), account);
      const publishers = query(`SELECT o.*, q.missed_limit FROM publisher_offers o
        LEFT JOIN publisher_quality q ON q.offer=o.id WHERE o.account=? AND NOT EXISTS(SELECT 1 FROM first_party_offers f WHERE f.offer=o.id) ORDER BY o.name`, account);
      if (role === 'viewer') for (const row of [...buyers, ...publishers]) {
        delete row.token;
        delete row.api_token;
      }
      return { buyers, publishers, calls: query(details + ' WHERE c.account=? ORDER BY c.created DESC', account),
        exploration: query('SELECT sample_limit FROM network_exploration WHERE account=?', account)[0]?.sample_limit ?? 0,
        invoices: invoices('account', account),
        credits: query(`SELECT credit.buyer, credit.reference, credit.cents, credit.created, b.name AS buyer_name
          FROM network_buyer_credit credit JOIN buyers b ON b.id=credit.buyer
          WHERE b.account=? ORDER BY credit.created DESC, credit.rowid DESC LIMIT 100`, account),
        suppression: query('SELECT region FROM network_suppression WHERE account=? ORDER BY region', account),
        pauses: query('SELECT kind, party FROM network_pauses WHERE account=?', account) };
    },
    write(account, action, data, linkedCompletion = false) {
      if (Object.hasOwn(endpoints, action)) return endpoints[action](account, data);
      if (action === 'ping') return match(account, data, false);
      if (action === 'post') return transaction(() => match(account, data, true));
      if (action !== 'complete') fail('Unknown network operation.', 404);
      return transaction(() => {
        const [call] = query(details + ' WHERE c.id=? AND c.account=?', required(data.call, 'network call'), account);
        if (!call) fail('Unknown network call.', 404);
        if(call.tracking_call&&!linkedCompletion)fail('Complete this call through its tracking-call or signed carrier workflow.',409);
        const seconds = whole(data.seconds, 86400);
        if (!['answered','missed'].includes(data.outcome)) fail('Invalid call outcome.');
        if (call.outcome === data.outcome && call.seconds === seconds) return { revenue: call.revenue, payout: call.payout };
        if (call.outcome !== 'pending') fail('Call cannot be completed.', 409);
        const [buyer] = query('SELECT price, minimum FROM buyers WHERE id=?', call.buyer);
        const [offer] = query('SELECT payout FROM publisher_offers WHERE id=?', call.offer);
        const terms=query('SELECT * FROM network_caller_terms WHERE call=?',call.id)[0];let duplicate=null;if(terms?.duplicate_days&&data.outcome==='answered'&&seconds>=(call.minimum??buyer.minimum)){duplicate=query('SELECT c.id FROM network_calls c JOIN network_caller_terms t ON t.call=c.id WHERE c.buyer=? AND t.caller_hash=? AND c.id<>? AND c.revenue>0 AND c.created>=? AND c.created<=? ORDER BY c.created LIMIT 1',call.buyer,terms.caller_hash,call.id,new Date(Date.parse(call.created)-terms.duplicate_days*86400000).toISOString(),call.created)[0]?.id||null;}
        const qualified = !duplicate&&data.outcome === 'answered' && seconds >= (call.minimum ?? buyer.minimum);
        run('INSERT INTO network_qualification VALUES (?,?,?)',call.id,duplicate?'Repeat caller inside contract window':qualified?'Qualified by minimum talk time':data.outcome==='answered'?'Below minimum talk time':'Call was not answered',duplicate);
        const revenue = qualified ? (call.bid ?? buyer.price) : 0;
        const payout = qualified ? (call.offered_payout ?? offer.payout) : 0;
        run('UPDATE network_calls SET outcome=?, seconds=?, revenue=?, payout=? WHERE id=?', data.outcome, seconds, revenue, payout, call.id);
        run('INSERT INTO network_settlement_times VALUES (?, ?)', call.id, now());
        const [quality] = query('SELECT missed_limit FROM publisher_quality WHERE offer=?', call.offer);
        if (data.outcome === 'missed' && quality?.missed_limit) {
          const [activity] = query("SELECT COUNT(*) AS missed FROM network_calls WHERE offer=? AND outcome='missed' AND created>=?",
            call.offer, now().slice(0, 10));
          if (activity.missed >= quality.missed_limit) {
            run("INSERT OR IGNORE INTO network_pauses VALUES (?, 'publisher', ?)", account, call.offer);
          }
        }
        return { revenue, payout };
      });
    }
  };
}
