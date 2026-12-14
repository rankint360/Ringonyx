import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { security } from './security.mjs';

const lifetime = 12 * 60 * 60 * 1000;
const cookieName = 'ringonyx_session';
const digest = token => createHash('sha256').update(token).digest('hex');
const derive = (password, salt) => scryptSync(password, salt, 64);
const dummy = Buffer.alloc(64);
const roles = ['owner', 'operator', 'viewer'];

export function initializeAccounts(db) {
  db.exec(`
    BEGIN IMMEDIATE;
    CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, name TEXT NOT NULL);
    INSERT OR IGNORE INTO accounts VALUES ('legacy', 'Original workspace');
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id),
      email TEXT NOT NULL UNIQUE, role TEXT NOT NULL CHECK(role IN ('owner', 'operator', 'viewer')),
      salt TEXT NOT NULL, hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, user TEXT NOT NULL REFERENCES users(id), expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS renter_users (
      user TEXT PRIMARY KEY REFERENCES users(id), renter TEXT UNIQUE NOT NULL REFERENCES renters(id)
    );
    CREATE TABLE IF NOT EXISTS renter_invites (
      token TEXT PRIMARY KEY, renter TEXT UNIQUE NOT NULL REFERENCES renters(id), email TEXT NOT NULL, expires INTEGER NOT NULL
    );
  `);
  try {
    for (const table of ['sites', 'renters']) {
      if (!db.prepare('PRAGMA table_info(' + table + ')').all().some(column => column.name === 'account')) {
        db.exec("ALTER TABLE " + table + " ADD COLUMN account TEXT NOT NULL DEFAULT 'legacy'");
      }
      db.exec('CREATE INDEX IF NOT EXISTS ' + table + '_account ON ' + table + '(account)');
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function provision(db, { account, name, email, password, role }) {
  email = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw Error('Enter a valid email.');
  if (typeof password !== 'string' || password.length < 14 || password.length > 256) throw Error('Use a password between 14 and 256 characters.');
  if (!roles.includes(role)) throw Error('Role must be owner, operator, or viewer.');
  if (name && (account || role !== 'owner')) throw Error('New workspaces require an owner.');
  if (!name && !account) throw Error('Supply an existing workspace ID or a new workspace name.');
  if (!name && !db.prepare('SELECT id FROM accounts WHERE id=?').get(account)) throw Error('Unknown workspace.');
  const salt = randomBytes(16).toString('hex');
  const hash = derive(password, salt).toString('hex');
  const workspace = account || randomUUID();
  db.exec('BEGIN IMMEDIATE');
  try {
    if (name) db.prepare('INSERT INTO accounts VALUES (?, ?)').run(workspace, name);
    db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(randomUUID(), workspace, email, role, salt, hash);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  return workspace;
}

export function accountAccess(db, { secure }) {
  const factors = security(db);
  db.exec(`CREATE TABLE IF NOT EXISTS login_history (
    id INTEGER PRIMARY KEY, user TEXT NOT NULL REFERENCES users(id), event TEXT NOT NULL,
    device TEXT NOT NULL, address TEXT NOT NULL, created TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS session_devices (
    token TEXT PRIMARY KEY, device TEXT NOT NULL, address TEXT NOT NULL, created TEXT NOT NULL
  );`);
  db.exec('CREATE TABLE IF NOT EXISTS session_activity(token TEXT PRIMARY KEY REFERENCES sessions(token) ON DELETE CASCADE,last_seen TEXT NOT NULL)');
  function log(user, req, event) {
    if (!user) return;
    db.prepare('DELETE FROM login_history WHERE created<?').run(new Date(Date.now() - 180 * 86400000).toISOString());
    db.prepare('INSERT INTO login_history (user,event,device,address,created) VALUES (?,?,?,?,?)')
      .run(user.id, event, String(req.headers['user-agent'] || 'Unknown browser').slice(0, 300),
        req.socket.remoteAddress || '', new Date().toISOString());
  }
  const attempts = new Map();
  const findUser = db.prepare(`SELECT u.*, a.name AS workspace FROM users u JOIN accounts a ON a.id=u.account WHERE u.email=?`);
  const findSession = db.prepare(`SELECT u.id, u.email, u.account, u.role, a.name AS workspace, ru.renter
    FROM sessions s JOIN users u ON u.id=s.user JOIN accounts a ON a.id=u.account
    LEFT JOIN renter_users ru ON ru.user=u.id
    WHERE s.token=? AND s.expires>?`);
  const token = req => /(?:^|;\s*)ringonyx_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie || '')?.[1];
  const cookie = (value, age) => cookieName + '=' + value + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + age + (secure ? '; Secure' : '');
  const session = req => {
    const value = token(req);
    if(!value)return undefined;const sessionDigest=digest(value),user=findSession.get(sessionDigest,Date.now());if(!user)return undefined;
    const seen=new Date().toISOString(),cutoff=new Date(Date.now()-60000).toISOString();db.prepare('INSERT INTO session_activity VALUES (?,?) ON CONFLICT(token) DO UPDATE SET last_seen=excluded.last_seen WHERE session_activity.last_seen<?').run(sessionDigest,seen,cutoff);return {...user,sessionDigest};
  };
  function revoke(req) {
    const value = token(req);
    if (value) db.prepare('DELETE FROM sessions WHERE token=?').run(digest(value));
  }
  return {
    session,
    expire(){db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now());db.prepare('DELETE FROM session_devices WHERE token NOT IN (SELECT token FROM sessions)').run();db.prepare('DELETE FROM login_history WHERE created<?').run(new Date(Date.now()-180*86400000).toISOString());},
    invite(account, renter, email, fail) {
      email = typeof email === 'string' ? email.trim().toLowerCase() : '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) fail('Enter a valid email.');
      if (!db.prepare('SELECT id FROM renters WHERE id=? AND account=?').get(renter, account)) fail('Unknown renter.', 404);
      if (findUser.get(email) || db.prepare('SELECT user FROM renter_users WHERE renter=?').get(renter)) fail('Sign-in already exists.', 409);
      const value = randomBytes(32).toString('hex');
      db.prepare(`INSERT INTO renter_invites VALUES (?, ?, ?, ?)
        ON CONFLICT(renter) DO UPDATE SET token=excluded.token, email=excluded.email, expires=excluded.expires`)
        .run(digest(value), renter, email, Date.now() + 86400000);
      return { invite: value };
    },
    accept(value, password, fail) {
      if (typeof password !== 'string' || password.length < 14 || password.length > 256) fail('Use a password between 14 and 256 characters.');
      db.exec('BEGIN IMMEDIATE');
      try {
        const invite = db.prepare(`SELECT i.*, r.account FROM renter_invites i JOIN renters r ON r.id=i.renter
          WHERE i.token=? AND i.expires>?`).get(digest(value), Date.now());
        if (!invite) fail('Invalid or expired invitation.', 404);
        if (findUser.get(invite.email)) fail('Sign-in already exists.', 409);
        const id = randomUUID();
        const salt = randomBytes(16).toString('hex');
        db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(id, invite.account, invite.email, 'viewer', salt, derive(password, salt).toString('hex'));
        db.prepare('INSERT INTO renter_users VALUES (?, ?)').run(id, invite.renter);
        db.prepare('DELETE FROM renter_invites WHERE token=?').run(invite.token);
        db.exec('COMMIT');
        return { email: invite.email };
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    login(req, res, data, fail, allowed = () => true) {
      const now = Date.now();
      for (const [key, entry] of attempts) if (entry.expires <= now) attempts.delete(key);
      const address = req.socket.remoteAddress;
      const entry = attempts.get(address) || { count: 0, expires: now + 60_000 };
      if (entry.count >= 10) fail('Too many sign-in attempts. Try again in one minute.', 429);
      entry.count++;
      attempts.set(address, entry);
      const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
      const password = typeof data.password === 'string' && data.password.length <= 256 ? data.password : '';
      const user = findUser.get(email);
      const valid = timingSafeEqual(derive(password, user?.salt || 'ringonyx-sign-in'), user ? Buffer.from(user.hash, 'hex') : dummy);
      if (!user || !valid) {
        log(user, req, 'Failed password');
        fail('Invalid email or password.', 401);
      }
      if (factors.enabled(user.id) && !factors.verify(user.id, data.code)) {
        log(user, req, 'Failed authenticator');
        fail('Enter a valid authenticator or recovery code.', 401);
      }
      if (!allowed(user)) fail('Platform administrator access required.', 403);
      if (db.prepare('SELECT user FROM platform_disabled_users WHERE user=?').get(user.id) ||
          db.prepare("SELECT account FROM platform_review WHERE account=? AND state<>'approved'").get(user.account)) {
        fail('Account access is restricted.', 403);
      }
      attempts.delete(address);
      revoke(req);
      db.prepare('DELETE FROM sessions WHERE expires<=?').run(now);
      const value = randomBytes(32).toString('hex');
      db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(digest(value), user.id, now + lifetime);
      db.prepare('DELETE FROM session_devices WHERE token NOT IN (SELECT token FROM sessions)').run();
      db.prepare('INSERT INTO session_devices VALUES (?,?,?,?)').run(digest(value),
        String(req.headers['user-agent'] || 'Unknown browser').slice(0, 300),
        req.socket.remoteAddress || '', new Date().toISOString());
      log(user, req, 'Signed in');
      res.setHeader('Set-Cookie', cookie(value, lifetime / 1000));
      return { email: user.email, role: user.role, workspace: user.workspace };
    },
    logout(req, res) {
      revoke(req);
      res.setHeader('Set-Cookie', cookie('', 0));
    }
  };
}
