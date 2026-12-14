import { randomUUID } from 'node:crypto';

export function attribution(db, { query, run, transaction, fail, phone }) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tracking_pool_daily (site TEXT NOT NULL REFERENCES sites(id),outcome TEXT NOT NULL,day TEXT NOT NULL,count INTEGER NOT NULL,PRIMARY KEY(site,outcome,day));
    CREATE TABLE IF NOT EXISTS lease_marketing_context (
      number TEXT PRIMARY KEY REFERENCES tracking_pool(number) ON DELETE CASCADE,
      visitor TEXT NOT NULL, context TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS call_marketing_context (
      call TEXT PRIMARY KEY REFERENCES calls(id), context TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tracking_pool (
      number TEXT PRIMARY KEY, site TEXT NOT NULL REFERENCES sites(id)
    );
    CREATE TABLE IF NOT EXISTS number_leases (
      number TEXT PRIMARY KEY REFERENCES tracking_pool(number) ON DELETE CASCADE,
      visitor TEXT NOT NULL, source TEXT NOT NULL, campaign TEXT NOT NULL,
      expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS call_attribution (
      call TEXT PRIMARY KEY REFERENCES calls(id), number TEXT NOT NULL,
      source TEXT NOT NULL, campaign TEXT NOT NULL
    );
  `);
  const owned = (account, site) => {
    if (!query('SELECT id FROM sites WHERE id=? AND account=?', site, account).length) fail('Unknown site.', 404);
  };
  const clean = value => typeof value === 'string' ? value.trim().slice(0, 100) : '';
  return {
    list(account) {
      return query(`SELECT p.site, p.number FROM tracking_pool p
        JOIN sites s ON s.id=p.site WHERE s.account=? ORDER BY p.site, p.number`, account);
    },
    contains(number) {
      return Boolean(query('SELECT number FROM tracking_pool WHERE number=?', number).length);
    },
    add(account, site, value) {
      owned(account, site);
      const number = phone(value);
      return transaction(() => {
        if (query('SELECT number FROM sites WHERE number=? UNION ALL SELECT number FROM tracking_pool WHERE number=?', number, number).length) {
          fail('Number already assigned.', 409);
        }
        run('INSERT INTO tracking_pool VALUES (?, ?)', number, site);
        return { site, number };
      });
    },
    lease(site, data) {
      const [record] = query('SELECT number FROM sites WHERE id=?', site);
      if (!record) fail('Unknown tracking site.', 404);
      const visitor = typeof data.visitor === 'string' && /^[0-9a-f-]{36}$/i.test(data.visitor) ? data.visitor : randomUUID();
      return transaction(() => {
        const now = Date.now();
        const expires = now + 30 * 60 * 1000;
        const [existing] = query(`SELECT l.number, l.expires FROM number_leases l
          JOIN tracking_pool p ON p.number=l.number
          WHERE p.site=? AND l.visitor=? AND l.expires>? ORDER BY l.expires DESC LIMIT 1`, site, visitor, now);
        const event=outcome=>run('INSERT INTO tracking_pool_daily VALUES (?,?,?,1) ON CONFLICT(site,outcome,day) DO UPDATE SET count=count+1',site,outcome,new Date(now).toISOString().slice(0,10));
        if (existing) {event('reused');return { visitor, number: existing.number, fallback: record.number, expires: existing.expires, dynamic: true };}
        const [available] = query(`SELECT p.number FROM tracking_pool p LEFT JOIN number_leases l ON l.number=p.number
          WHERE p.site=? AND (l.number IS NULL OR l.expires<=?) ORDER BY p.number LIMIT 1`, site, now);
        if (!available) {event('exhausted');return { visitor, number: record.number, dynamic: false };}
        run(`INSERT INTO number_leases VALUES (?, ?, ?, ?, ?) ON CONFLICT(number) DO UPDATE SET
          visitor=excluded.visitor, source=excluded.source, campaign=excluded.campaign, expires=excluded.expires`,
        available.number, visitor, clean(data.source) || 'Direct', clean(data.campaign), expires);
        const context={};
        for (const key of ['gclid','gbraid','wbraid','fbclid','medium','term','content']) {
          if (typeof data[key]==='string' && data[key].length<=500) context[key]=data[key];
        }
        if(data.tags&&typeof data.tags==='object'&&!Array.isArray(data.tags)){context.tags={};for(const r of query('SELECT key FROM custom_pixel_keys WHERE account=?',record.account))if(typeof data.tags[r.key]==='string'&&data.tags[r.key].length<=200)context.tags[r.key]=data.tags[r.key];}
        for (const key of ['page','referrer']) {
          try { const url=new URL(data[key]); if (['http:','https:'].includes(url.protocol)) context[key]=url.origin+url.pathname.slice(0,1000); } catch {}
        }
        run('INSERT INTO lease_marketing_context VALUES (?,?,?) ON CONFLICT(number) DO UPDATE SET visitor=excluded.visitor,context=excluded.context',available.number,visitor,JSON.stringify(context));
        event('assigned');
        return { visitor, number: available.number, fallback: record.number, expires, dynamic: true };
      });
    },
    resolve(account, number) {
      return query(`SELECT s.id, l.source, l.campaign, m.context AS marketing FROM tracking_pool p JOIN sites s ON s.id=p.site
        LEFT JOIN number_leases l ON l.number=p.number AND l.expires>?
        LEFT JOIN lease_marketing_context m ON m.number=l.number AND m.visitor=l.visitor
        WHERE p.number=? AND s.account=?`, Date.now(), number, account)[0];
    },
    snapshot(call, number, match) {
      run('INSERT INTO call_attribution VALUES (?, ?, ?, ?)', call, number, match.source ?? 'Unattributed', match.campaign ?? '');
      if (match.marketing) run('INSERT INTO call_marketing_context VALUES (?,?)',call,match.marketing);
    }
  };
}
