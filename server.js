const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const multer = require('multer');
const { db, DATA_DIR } = require('./db');
const { seedIfEmpty } = require('./seed');
const { startReminders } = require('./reminders');

const PORT = process.env.PORT || 3000;
const PASSWORD = process.env.APP_PASSWORD || '';
const SECRET = process.env.SESSION_SECRET || crypto.createHash('sha256').update('rp:' + PASSWORD).digest('hex');
const UPLOADS = path.join(DATA_DIR, 'uploads');

seedIfEmpty();

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

// ---------- Kirish (ixtiyoriy umumiy parol) ----------
const sign = v => crypto.createHmac('sha256', SECRET).update(v).digest('hex');
const token = () => { const t = String(Date.now()); return t + '.' + sign(t); };
const valid = t => {
  if (!t) return false;
  const [ts, sig] = t.split('.');
  if (!ts || !sig || sig.length !== 64) return false;
  const ok = crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(sign(ts)));
  return ok && Date.now() - Number(ts) < 30 * 864e5;
};
const cookie = req => Object.fromEntries((req.headers.cookie || '').split(';').map(s => s.trim().split('=')).filter(p => p[0]));

app.post('/api/login', (req, res) => {
  if (!PASSWORD) return res.json({ ok: true });
  const p = String(req.body?.password || '');
  const a = crypto.createHash('sha256').update(p).digest();
  const b = crypto.createHash('sha256').update(PASSWORD).digest();
  if (!crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'Parol noto\'g\'ri' });
  res.setHeader('Set-Cookie', `rp=${token()}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${30 * 86400}`);
  res.json({ ok: true });
});
app.post('/api/logout', (req, res) => {
  res.setHeader('Set-Cookie', 'rp=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
  res.json({ ok: true });
});
app.get('/api/me', (req, res) => res.json({ auth: !PASSWORD || valid(cookie(req).rp), passwordEnabled: !!PASSWORD }));
app.use('/api', (req, res, next) => {
  if (!PASSWORD || valid(cookie(req).rp)) return next();
  res.status(401).json({ error: 'Kirish talab qilinadi' });
});

// ---------- Umumiy CRUD ----------
const TABLES = {
  rankings: ['name', 'short', 'org', 'type', 'color', 'period', 'status', 'owner', 'url', 'notes'],
  results: ['ranking_id', 'year', 'rank_text', 'score', 'note'],
  indicators: ['ranking_id', 'name', 'weight', 'explain', 'source', 'tip', 'sort'],
  events: ['ranking_id', 'title', 'date', 'kind', 'status', 'note'],
  certificates: ['ranking_id', 'year', 'title'],
  national_groups: ['year', 'name', 'score', 'max', 'place', 'total', 'sort'],
  national_criteria: ['year', 'group_name', 'name', 'score', 'max', 'place', 'total', 'sort'],
};
const ORDER = {
  rankings: 'type, id', results: 'ranking_id, year', indicators: 'ranking_id, sort, id',
  events: 'date', certificates: 'year DESC, id DESC', national_groups: 'year, sort, id', national_criteria: 'year, sort, id',
};
const pickCols = (t, body) => {
  const out = {};
  for (const c of TABLES[t]) if (body[c] !== undefined) out[c] = body[c] === '' ? null : body[c];
  return out;
};

app.get('/api/all', (req, res) => {
  const out = {};
  for (const t of Object.keys(TABLES)) out[t] = db.prepare(`SELECT * FROM ${t} ORDER BY ${ORDER[t]}`).all();
  res.json(out);
});

for (const t of Object.keys(TABLES)) {
  app.get(`/api/${t}`, (req, res) => res.json(db.prepare(`SELECT * FROM ${t} ORDER BY ${ORDER[t]}`).all()));
  if (t === 'certificates') continue; // yaratish fayl bilan, pastda
  app.post(`/api/${t}`, (req, res) => {
    const v = pickCols(t, req.body || {});
    const cols = Object.keys(v);
    if (!cols.length) return res.status(400).json({ error: 'Bo\'sh so\'rov' });
    try {
      const r = db.prepare(`INSERT INTO ${t} (${cols.join(',')}) VALUES (${cols.map(c => '@' + c).join(',')})`).run(v);
      res.json(db.prepare(`SELECT * FROM ${t} WHERE id=?`).get(r.lastInsertRowid));
    } catch (e) { res.status(400).json({ error: e.message }); }
  });
}
for (const t of Object.keys(TABLES)) {
  app.put(`/api/${t}/:id`, (req, res) => {
    const v = pickCols(t, req.body || {});
    const cols = Object.keys(v);
    if (!cols.length) return res.status(400).json({ error: 'Bo\'sh so\'rov' });
    try {
      db.prepare(`UPDATE ${t} SET ${cols.map(c => `${c}=@${c}`).join(',')} WHERE id=@id`).run({ ...v, id: Number(req.params.id) });
      if (t === 'events' && v.date) db.prepare('DELETE FROM reminders_sent WHERE event_id=?').run(Number(req.params.id));
      res.json(db.prepare(`SELECT * FROM ${t} WHERE id=?`).get(Number(req.params.id)));
    } catch (e) { res.status(400).json({ error: e.message }); }
  });
  app.delete(`/api/${t}/:id`, (req, res) => {
    const id = Number(req.params.id);
    if (t === 'certificates') {
      const c = db.prepare('SELECT stored FROM certificates WHERE id=?').get(id);
      if (c?.stored) fs.rm(path.join(UPLOADS, path.basename(c.stored)), { force: true }, () => {});
    }
    db.prepare(`DELETE FROM ${t} WHERE id=?`).run(id);
    res.json({ ok: true });
  });
}

// ---------- Sertifikatlar: yuklash va yuklab olish ----------
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOADS,
    filename: (req, f, cb) => cb(null, crypto.randomUUID() + path.extname(f.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '')),
  }),
  limits: { fileSize: 25 * 1024 * 1024 },
});
app.post('/api/certificates', upload.single('file'), (req, res) => {
  const b = req.body || {};
  if (!b.title) return res.status(400).json({ error: 'Sarlavha kerak' });
  const f = req.file;
  const r = db.prepare(`INSERT INTO certificates (ranking_id, year, title, filename, stored, size, mime)
    VALUES (?,?,?,?,?,?,?)`).run(b.ranking_id ? Number(b.ranking_id) : null, b.year ? Number(b.year) : null, b.title,
    f ? Buffer.from(f.originalname, 'latin1').toString('utf8') : null, f ? f.filename : null, f ? f.size : null, f ? f.mimetype : null);
  res.json(db.prepare('SELECT * FROM certificates WHERE id=?').get(r.lastInsertRowid));
});
app.post('/api/certificates/:id/file', upload.single('file'), (req, res) => {
  const id = Number(req.params.id);
  const c = db.prepare('SELECT * FROM certificates WHERE id=?').get(id);
  if (!c) return res.status(404).json({ error: 'Topilmadi' });
  const f = req.file;
  if (!f) return res.status(400).json({ error: 'Fayl tanlanmagan' });
  if (c.stored) fs.rm(path.join(UPLOADS, path.basename(c.stored)), { force: true }, () => {});
  db.prepare('UPDATE certificates SET filename=?, stored=?, size=?, mime=?, uploaded_at=datetime(\'now\') WHERE id=?')
    .run(Buffer.from(f.originalname, 'latin1').toString('utf8'), f.filename, f.size, f.mimetype, id);
  res.json(db.prepare('SELECT * FROM certificates WHERE id=?').get(id));
});
app.get('/api/certificates/:id/file', (req, res) => {
  const c = db.prepare('SELECT * FROM certificates WHERE id=?').get(Number(req.params.id));
  if (!c?.stored) return res.status(404).json({ error: 'Fayl hali yuklanmagan' });
  const p = path.join(UPLOADS, path.basename(c.stored));
  if (!fs.existsSync(p)) return res.status(404).json({ error: 'Fayl topilmadi' });
  if (req.query.view) {
    res.setHeader('Content-Type', c.mime || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(c.filename || 'sertifikat')}`);
    return fs.createReadStream(p).pipe(res);
  }
  res.download(p, c.filename || 'sertifikat');
});

// ---------- Statik frontend ----------
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) return res.status(404).json({ error: 'Topilmadi' });
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Fayl 25 MB dan katta' : 'Server xatosi' });
});

app.listen(PORT, () => {
  console.log(`Reyting platformasi: http://localhost:${PORT}`);
  if (!PASSWORD) console.log('Eslatma: APP_PASSWORD o\'rnatilmagan, platforma parolsiz ochiq.');
  startReminders();
});
