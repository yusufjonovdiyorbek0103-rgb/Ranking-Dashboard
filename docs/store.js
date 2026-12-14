// Ma'lumotlar qatlami. config.js da Supabase sozlangan bo'lsa, umumiy bulut bazasi ishlatiladi.
// Aks holda hammasi shu brauzerda saqlanadi (localStorage + IndexedDB) — sinab ko'rish uchun.
window.Store = (() => {
  const CFG = window.RP_CONFIG || {};
  const TABLES = ['rankings', 'results', 'indicators', 'events', 'certificates', 'national_groups', 'national_criteria', 'national_facts'];
  const COLS = {
    rankings: ['name', 'short', 'org', 'type', 'color', 'period', 'status', 'owner', 'url', 'notes', 'logo'],
    results: ['ranking_id', 'year', 'rank_text', 'score', 'note'],
    indicators: ['ranking_id', 'name', 'weight', 'explain', 'source', 'tip', 'sort', 'our_score', 'our_max'],
    events: ['ranking_id', 'title', 'date', 'kind', 'status', 'note'],
    certificates: ['ranking_id', 'year', 'title', 'filename', 'stored', 'size', 'mime'],
    national_groups: ['year', 'name', 'score', 'max', 'place', 'total', 'sort'],
    national_criteria: ['year', 'group_name', 'name', 'score', 'max', 'place', 'total', 'sort', 'detail'],
    national_facts: ['year', 'label', 'value', 'note', 'sort'],
  };
  const ORDER = { rankings: ['id'], results: ['year'], indicators: ['sort', 'id'], events: ['date'], certificates: ['id'], national_groups: ['sort', 'id'], national_criteria: ['sort', 'id'], national_facts: ['sort', 'id'] };
  const clean = (t, v) => { const o = {}; for (const c of COLS[t]) if (v[c] !== undefined) o[c] = v[c] === '' ? null : v[c]; for (const c of ['ranking_id']) if (o[c] != null) o[c] = +o[c]; return o; };
  const sortRows = (t, rows) => rows.sort((a, b) => { for (const k of ORDER[t]) { if (a[k] < b[k]) return -1; if (a[k] > b[k]) return 1; } return 0; });

  // ---------- Supabase ----------
  if (CFG.supabaseUrl && CFG.supabaseKey && window.supabase) {
    const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey);
    const BUCKET = 'certificates';
    const chk = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
    return {
      mode: 'supabase',
      async session() { return { email: null, member: true }; }, // havola bilan hamma kiradi
      async signIn(email, password) { chk(await sb.auth.signInWithPassword({ email, password })); },
      async signUp(email, password) { const d = chk(await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } })); return !d.session; },
      async signOut() { await sb.auth.signOut(); },
      async all() {
        const out = {};
        await Promise.all(TABLES.map(async t => { out[t] = sortRows(t, chk(await sb.from(t).select('*'))); }));
        return out;
      },
      async insert(t, v) { return chk(await sb.from(t).insert(clean(t, v)).select().single()); },
      async update(t, id, v) { return chk(await sb.from(t).update(clean(t, v)).eq('id', id).select().single()); },
      async remove(t, id) {
        if (t === 'certificates') { const c = chk(await sb.from(t).select('stored').eq('id', id)); if (c[0]?.stored) await sb.storage.from(BUCKET).remove([c[0].stored]); }
        chk(await sb.from(t).delete().eq('id', id));
      },
      async uploadFile(id, file) {
        const old = chk(await sb.from('certificates').select('stored').eq('id', id))[0]?.stored;
        const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
        const key = `${id}/${crypto.randomUUID()}.${ext}`;
        chk(await sb.storage.from(BUCKET).upload(key, file, { contentType: file.type || 'application/octet-stream' }));
        if (old) await sb.storage.from(BUCKET).remove([old]);
        return this.update('certificates', id, { filename: file.name, stored: key, size: file.size, mime: file.type });
      },
      async fileUrl(c, download) {
        const d = chk(await sb.storage.from(BUCKET).createSignedUrl(c.stored, 300, download ? { download: c.filename || true } : undefined));
        return d.signedUrl;
      },
    };
  }

  // ---------- Lokal (brauzer) ----------
  const KEY = 'rp-data-v1';
  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!db || !db.tables) db = window.RP_SEED();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { throw new Error('Brauzer xotirasi to\'ldi'); } };
  save();
  const idb = new Promise((res, rej) => { const r = indexedDB.open('rp-files', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const fput = async (k, v) => { const d = await idb; return new Promise((res, rej) => { const tx = d.transaction('f', 'readwrite'); v === undefined ? tx.objectStore('f').delete(k) : tx.objectStore('f').put(v, k); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); };
  const fget = async k => { const d = await idb; return new Promise((res, rej) => { const r = d.transaction('f').objectStore('f').get(k); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); };
  const cascade = { rankings: [['results', 'ranking_id', 'del'], ['indicators', 'ranking_id', 'del'], ['events', 'ranking_id', 'null'], ['certificates', 'ranking_id', 'null']] };
  return {
    mode: 'local',
    async session() { return { email: null, member: true }; },
    async signOut() {},
    async all() { const o = {}; for (const t of TABLES) o[t] = sortRows(t, (db.tables[t] || (db.tables[t] = [])).map(x => ({ ...x }))); return o; },
    async insert(t, v) { db.seq[t] = (db.seq[t] || 0) + 1; const x = { id: db.seq[t], ...clean(t, v) }; db.tables[t].push(x); save(); return x; },
    async update(t, id, v) { const x = db.tables[t].find(r => r.id === +id); if (!x) throw new Error('Topilmadi'); Object.assign(x, clean(t, v)); save(); return x; },
    async remove(t, id) {
      id = +id;
      if (t === 'certificates') { const c = db.tables[t].find(r => r.id === id); if (c?.stored) await fput(c.stored, undefined); }
      for (const [ct, col, how] of cascade[t] || []) db.tables[ct] = how === 'del' ? db.tables[ct].filter(r => r[col] !== id) : db.tables[ct].map(r => r[col] === id ? { ...r, [col]: null } : r);
      db.tables[t] = db.tables[t].filter(r => r.id !== id); save();
    },
    async uploadFile(id, file) {
      const c = db.tables.certificates.find(r => r.id === +id); if (!c) throw new Error('Topilmadi');
      if (c.stored) await fput(c.stored, undefined);
      const key = 'c' + id + '-' + Date.now(); await fput(key, file);
      return this.update('certificates', id, { filename: file.name, stored: key, size: file.size, mime: file.type });
    },
    async fileUrl(c) { const b = await fget(c.stored); if (!b) throw new Error('Fayl topilmadi'); return URL.createObjectURL(b); },
  };
})();
