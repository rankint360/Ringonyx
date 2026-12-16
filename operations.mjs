import { createHash, createHmac, randomBytes, randomUUID } from 'node:crypto';
const hash = value => createHash('sha256').update(value).digest('hex');
const resources = ['sites','campaigns','calls','numbers','reports','config','config:write','screen'];
export function operations(db, { query, run, transaction, required, fail, now, readSites, campaigns, addSite, onAudit = () => {},readers={},writers={},onAuthorize=()=>{} }) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS developer_mutations (account TEXT NOT NULL, reference TEXT NOT NULL, action TEXT NOT NULL, payload TEXT NOT NULL, result TEXT NOT NULL, created TEXT NOT NULL, PRIMARY KEY(account,reference));
    CREATE TABLE IF NOT EXISTS developer_keys (
      id TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id), digest TEXT UNIQUE NOT NULL,
      scope TEXT NOT NULL, created TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS developer_rate_windows (key TEXT PRIMARY KEY REFERENCES developer_keys(id) ON DELETE CASCADE,minute TEXT NOT NULL,count INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS workspace_brand (
      account TEXT PRIMARY KEY REFERENCES accounts(id), name TEXT NOT NULL, accent TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS workspace_audit (
      id TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id), actor TEXT NOT NULL,
      operation TEXT NOT NULL, created TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS workspace_audit_account ON workspace_audit(account, created);
    CREATE TABLE IF NOT EXISTS webhook_signing (
      account TEXT PRIMARY KEY REFERENCES accounts(id), secret TEXT NOT NULL
    );
  `);
  function owner(user) {
    if (user.role !== 'owner') fail('Workspace owner access required.', 403);
  }
  return {
    audit(user, operation) {
      const id=randomUUID();
      const created=now();
      run('INSERT INTO workspace_audit VALUES (?, ?, ?, ?, ?)', id, user.account,
        user.email ?? 'local operator', operation, created);
      onAudit(user.account,{id,type:'ringonyx.operation',actor:user.email ?? 'local operator',operation,created});
    },
    brand(account) {
      return query('SELECT name, accent FROM workspace_brand WHERE account=?', account)[0] ?? null;
    },
    read(account) {
      return {
        keys: query('SELECT id, scope, created FROM developer_keys WHERE account=? ORDER BY created DESC', account),
        brand: this.brand(account),
        audit: query('SELECT id, actor, operation, created FROM workspace_audit WHERE account=? ORDER BY created DESC, id LIMIT 100', account)
      };
    },
    authorize(req, resource) {
      const token = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization ?? '')?.[1];
      if(!token)fail('Developer token required.',401);
      const key=query('SELECT id,account,scope FROM developer_keys WHERE digest=?',hash(token))[0];
      if(!key)fail('Invalid developer token.',401);
      onAuthorize(key.account);
      if(resource&&!key.scope.split(' ').includes(resource))fail('Token does not grant this scope.',403);
      const minute=now().slice(0,16);
      transaction(()=>{const prior=query('SELECT minute,count FROM developer_rate_windows WHERE key=?',key.id)[0];if(prior?.minute===minute&&prior.count>=600)fail('Developer rate limit exceeded. Retry next minute.',429);run('INSERT INTO developer_rate_windows VALUES (?,?,1) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN minute=excluded.minute THEN count+1 ELSE 1 END,minute=excluded.minute',key.id,minute);});
      return key;
    },
    resource(req, resource) {
      const key=this.authorize(req,resource);
      if(!resource)return {resources:key.scope.split(' '),rateLimitPerMinute:600};
      return this.readResource(key.account,resource);
    },
    keyActive(key){try{const row=query('SELECT scope FROM developer_keys WHERE id=? AND account=?',key.id,key.account)[0];if(!row||row.scope!==key.scope)return false;onAuthorize(key.account);return true;}catch{return false;}},
    writeResource(key,resource,input){
      const current=query('SELECT id,account,scope FROM developer_keys WHERE id=? AND account=?',key.id,key.account)[0];
      if(!current||!current.scope.split(' ').includes('config:write'))fail('Write scope required.',403);
      onAuthorize(current.account);
      if(!Object.hasOwn(writers,resource))fail('Unknown write resource.',404);
      if(typeof input.reference!=='string'||!input.reference.trim()||input.reference.length>120)fail('A unique write reference is required.');
      const canonical=value=>Array.isArray(value)?value.map(canonical):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(name=>[name,canonical(value[name])])):value;
      const payload=JSON.stringify(canonical(input));
      return transaction(()=>{
        const prior=query('SELECT action,payload,result FROM developer_mutations WHERE account=? AND reference=?',current.account,input.reference)[0];
        if(prior){if(prior.action!==resource||prior.payload!==payload)fail('Write reference already used with different arguments.',409);return JSON.parse(prior.result);}
        const result=writers[resource](current.account,input);
        this.audit({account:current.account,email:'api-key:'+current.id},'/api/v1/'+resource);
        run('INSERT INTO developer_mutations VALUES (?,?,?,?,?,?)',current.account,input.reference,resource,payload,JSON.stringify(result),now());
        return result;
      });
    },
    readResource(account,resource){if(resource==='sites')return readSites(account);if(resource==='campaigns')return campaigns(account);if(Object.hasOwn(readers,resource))return readers[resource](account);fail('Unknown API resource.',404);},
    write(user, action, data) {
      owner(user);
      const { account } = user;
      if (action === 'key') {
        const scopes=Array.isArray(data.scopes)?[...new Set(data.scopes)]:[data.scope];
        if(!scopes.length||scopes.length>resources.length||scopes.some(scope=>!resources.includes(scope)))fail('Choose supported API scopes.');
        const token = randomBytes(32).toString('hex');
        const id = randomUUID();
        run('INSERT INTO developer_keys VALUES (?, ?, ?, ?, ?)', id, account, hash(token), scopes.join(' '), now());
        return { id, token };
      }
      if (action === 'revoke') {
        if (!run('DELETE FROM developer_keys WHERE id=? AND account=?', required(data.id, 'key'), account).changes) fail('Unknown key.', 404);
        return { revoked: true };
      }
      if (action === 'brand') {
        const name = required(data.name, 'display name');
        const accent = data.accent;
        if (typeof accent !== 'string' || !/^#[0-9a-f]{6}$/i.test(accent)) fail('Use a six-digit hex color.');
        run(`INSERT INTO workspace_brand VALUES (?, ?, ?) ON CONFLICT(account)
          DO UPDATE SET name=excluded.name, accent=excluded.accent`, account, name, accent);
        return { name, accent };
      }
      if (action === 'signing-key') {
        const secret = randomBytes(32).toString('hex');
        run('INSERT INTO webhook_signing VALUES (?, ?) ON CONFLICT(account) DO UPDATE SET secret=excluded.secret', account, secret);
        return { secret };
      }
      if (action === 'webhook-preview') {
        const [key] = query('SELECT secret FROM webhook_signing WHERE account=?', account);
        if (!key) fail('Create a signing key first.', 409);
        const timestamp = Math.floor(Date.parse(now()) / 1000);
        const event = data.event ? query(`SELECT id, operation, created FROM workspace_audit
          WHERE id=? AND account=?`, required(data.event, 'event'), account)[0] : null;
        if (data.event && !event) fail('Unknown audit event.', 404);
        const payload = JSON.stringify(event ? { ...event, type: 'ringonyx.operation' }
          : { id: randomUUID(), type: 'ringonyx.test', created: now() });
        return { timestamp, payload, signature: createHmac('sha256', key.secret).update(timestamp + '.' + payload).digest('hex') };
      }
      if (action === 'import-sites') {
        const rows = parseCsv(data.csv);
        if (rows[0]?.join(',') !== 'name,number' || rows.length < 2 || rows.length > 101 || rows.some(row => row.length !== 2)) {
          fail('Provide a name,number header and 1 to 100 site rows.');
        }
        return transaction(() => {
          for (const [name, number] of rows.slice(1)) addSite(account, { name, number });
          return { imported: rows.length - 1 };
        });
      }
      fail('Unknown operations action.', 404);
    }
  };
  function parseCsv(csv) {
    if (typeof csv !== 'string') fail('Enter CSV text.');
    const rows = [];
    let row = [], field = '', quoted = false, closed = false;
    const pushField = () => { row.push(field); field = ''; closed = false; };
    for (let i = 0; i < csv.length; i++) {
      const char = csv[i];
      if (quoted) {
        if (char !== '"') field += char;
        else if (csv[i + 1] === '"') { field += '"'; i++; }
        else { quoted = false; closed = true; }
      } else if (char === ',') pushField();
      else if (char === '\n' || char === '\r') {
        pushField(); rows.push(row); row = [];
        if (char === '\r' && csv[i + 1] === '\n') i++;
      } else if (closed) fail('Invalid CSV quoting.');
      else if (char === '"') {
        if (field) fail('Invalid CSV quoting.');
        quoted = true;
      } else field += char;
    }
    if (quoted) fail('Unclosed CSV field.');
    if (row.length || field || closed) { pushField(); rows.push(row); }
    return rows;
  }
}
export function csvExport(rows, fields) {
  const cell = value => {
    const raw = String(value ?? '');
    const safe = typeof value === 'string' && /^[\s\uFEFF]*[=+\-@\t\r\n]/.test(raw) ? "'" + raw : raw;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  return [fields.map(cell).join(','), ...rows.map(row => fields.map(key => cell(row[key])).join(','))].join('\r\n') + '\r\n';
}
