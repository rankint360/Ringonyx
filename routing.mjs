import { randomUUID } from 'node:crypto';
export function routing(db, { query, run, transaction, required, phone, fail }) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS site_routes (
      site TEXT NOT NULL REFERENCES sites(id), position INTEGER NOT NULL,
      label TEXT NOT NULL, destination TEXT NOT NULL, PRIMARY KEY(site, position),
      UNIQUE(site, destination)
    );
    CREATE TABLE IF NOT EXISTS site_menus (
      site TEXT PRIMARY KEY REFERENCES sites(id), prompt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS site_menu_options (
      site TEXT NOT NULL REFERENCES site_menus(site), digit TEXT NOT NULL,
      label TEXT NOT NULL, destination TEXT NOT NULL, PRIMARY KEY(site, digit)
    );
    CREATE TABLE IF NOT EXISTS simulated_routes (
      call TEXT PRIMARY KEY REFERENCES calls(id), destination TEXT,
      menu_status TEXT NOT NULL, steps TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS routing_revisions (
      id TEXT PRIMARY KEY, site TEXT NOT NULL REFERENCES sites(id), kind TEXT NOT NULL,
      payload TEXT NOT NULL, created TEXT NOT NULL
    );
  `);
  db.exec('CREATE TABLE IF NOT EXISTS site_menu_audio(site TEXT PRIMARY KEY REFERENCES site_menus(site),audio TEXT NOT NULL REFERENCES flow_audio(id));');
  function check(account, site) {
    if (!query('SELECT id FROM sites WHERE id=? AND account=?', site, account).length) fail('Unknown site.', 404);
  }
  function destinations(site) {
    return query('SELECT position, label, destination FROM site_routes WHERE site=? ORDER BY position', site);
  }
  return {
    revisions(account) {
      return query(`SELECT r.id,r.site,r.kind,r.created FROM routing_revisions r JOIN sites s ON s.id=r.site
        WHERE s.account=? ORDER BY r.created DESC LIMIT 100`,account);
    },
    restore(account,id) {
      const [row]=query(`SELECT r.* FROM routing_revisions r JOIN sites s ON s.id=r.site
        WHERE r.id=? AND s.account=?`,id,account);
      if (!row) fail('Unknown routing version.',404);
      const payload=JSON.parse(row.payload);
      return row.kind==='targets' ? this.save(account,row.site,payload) : this.saveMenu(account,row.site,payload);
    },
    snapshot(call, preview) {
      run('INSERT INTO simulated_routes VALUES (?, ?, ?, ?)', call,
        preview.next?.destination ?? null, preview.menuStatus, JSON.stringify(preview.steps));
    },
    menus(account) {
      return query(`SELECT m.site, m.prompt,(SELECT audio FROM site_menu_audio a WHERE a.site=m.site) AS audio, o.digit, o.label, o.destination
        FROM site_menus m JOIN sites s ON s.id=m.site JOIN site_menu_options o ON o.site=m.site
        WHERE s.account=? ORDER BY m.site, o.digit`, account);
    },
    saveMenu(account, site, data) {
      check(account, site);
      const prompt = required(data.prompt, 'menu prompt'),audio=data.audio||'';
      if(typeof audio!=='string'||audio&&!query("SELECT id FROM flow_audio WHERE id=? AND account=? AND archived=0 AND mime IN ('audio/mpeg','audio/wav')",audio,account).length)fail('Choose an active owned MP3/WAV prompt.');
      if (!Array.isArray(data.options) || !data.options.length || data.options.length > 10) {
        fail('Provide one to ten menu options.');
      }
      const digits = new Set();
      const options = data.options.map(option => {
        const digit = option?.digit;
        if (typeof digit !== 'string' || !/^[0-9]$/.test(digit) || digits.has(digit)) {
          fail('Use a distinct single digit for each option.');
        }
        digits.add(digit);
        return [digit, required(option.label, 'menu option label'), phone(option.destination)];
      });
      transaction(() => {
        run('INSERT INTO site_menus VALUES (?, ?) ON CONFLICT(site) DO UPDATE SET prompt=excluded.prompt', site, prompt);
        run('DELETE FROM site_menu_audio WHERE site=?',site);if(audio)run('INSERT INTO site_menu_audio VALUES (?,?)',site,audio);
        run('DELETE FROM site_menu_options WHERE site=?', site);
        for (const option of options) run('INSERT INTO site_menu_options VALUES (?, ?, ?, ?)', site, ...option);
        run('INSERT INTO routing_revisions VALUES (?,?,?,?,?)',randomUUID(),site,'menu',JSON.stringify({
          prompt,audio,options:options.map(([digit,label,destination])=>({digit,label,destination}))
        }),new Date().toISOString());
      });
      return { site, prompt };
    },
    saveMenuAudio(account,site,audio){check(account,site);const current=query('SELECT prompt FROM site_menus WHERE site=?',site)[0];if(!current)fail('Create a keypad menu first.',409);return this.saveMenu(account,site,{prompt:current.prompt,audio,options:query('SELECT digit,label,destination FROM site_menu_options WHERE site=? ORDER BY digit',site)});},
    list(account) {
      return query(`SELECT r.* FROM site_routes r JOIN sites s ON s.id=r.site
        WHERE s.account=? ORDER BY r.site, r.position`, account);
    },
    save(account, site, routes) {
      check(account, site);
      if (!Array.isArray(routes) || routes.length > 10) fail('Provide up to ten fallback destinations.');
      const rows = routes.map((route, index) => {
        if (!route || typeof route !== 'object') fail('Invalid fallback destination.');
        return [index + 1, required(route.label, 'destination label'), phone(route.destination)];
      });
      if (new Set(rows.map(row => row[2])).size !== rows.length) fail('Fallback destinations must be unique.');
      transaction(() => {
        run('DELETE FROM site_routes WHERE site=?', site);
        for (const row of rows) run('INSERT INTO site_routes VALUES (?, ?, ?, ?)', site, ...row);
        run('INSERT INTO routing_revisions VALUES (?,?,?,?,?)',randomUUID(),site,'targets',JSON.stringify(
          rows.map(([,label,destination])=>({label,destination}))
        ),new Date().toISOString());
      });
      return destinations(site);
    },
    preview(account, site, failed, digit, scenario = 'normal', caller) {
      check(account, site);
      if (caller) {
        phone(caller);
        if (query('SELECT value FROM caller_lists WHERE account=? AND value=? AND blocked=1', account, caller).length) {
          return { steps: [], next: null, prompt: null, menuStatus: 'blocked-caller' };
        }
      }
      if (!['normal', 'busy', 'no-answer', 'after-hours'].includes(scenario)) fail('Unknown routing scenario.');
      if (!Array.isArray(failed) || failed.length > 11) fail('Invalid failed destinations.');
      const attempted = new Set(failed.map(phone));
      const [renter] = query(`SELECT r.name AS label, r.destination FROM assignments a
        JOIN renters r ON r.id=a.renter WHERE a.site=? AND a.ended IS NULL`, site);
      const [menu] = query('SELECT prompt FROM site_menus WHERE site=?', site);
      let selected;
      if (digit !== undefined && digit !== '') {
        if (!menu || typeof digit !== 'string' || !/^[0-9]$/.test(digit)) fail('Invalid menu selection.');
        [selected] = query('SELECT label, destination FROM site_menu_options WHERE site=? AND digit=?', site, digit);
        if (!selected) return { steps: [], next: null, prompt: menu.prompt, menuStatus: 'invalid-digit' };
      }
      const routes = [selected, renter, ...destinations(site)].filter(Boolean);
      const seen = new Set();
      const steps = routes.filter(route => {
        if (seen.has(route.destination)) return false;
        seen.add(route.destination);
        return true;
      }).map(route => {
        const reason = scenario !== 'normal' && route.destination === renter?.destination
          ? scenario : attempted.has(route.destination) ? 'failed' : null;
        return { label: route.label, destination: route.destination, attempted: reason !== null, reason };
      });
      return { steps, next: steps.find(route => !route.attempted) ?? null, prompt: menu?.prompt ?? null,
        menuStatus: selected ? 'selected' : menu ? 'no-input' : 'disabled' };
    }
  };
}
