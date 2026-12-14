{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const OY = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const KINDS = ['Data submission', 'Natija', 'Event', 'So\'rovnoma', 'Tadbir'];
const STATUSES = ['Boshlanmagan', 'Jarayonda', 'Yuborildi', 'Kutilmoqda', 'Boramiz'];
const isT = e => e.kind === 'Tadbir';
const ecls = e => isT(e) ? (e.status === 'Boramiz' ? 'gr' : 'tv') : dcls(days(e.date), e.status);
const RSTAT = ['Qatnashamiz', 'Tayyorlanmoqda', 'Avtomatik', 'Qatnashmaymiz'];
const todayD = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const pd = s => { const [a, b, c] = String(s).split('-').map(Number); return new Date(a, b - 1, c); };
const days = s => Math.round((pd(s) - todayD()) / 864e5);
const fd = s => { const d = pd(s); return isNaN(d) ? '' : `${d.getDate()}-${OY[d.getMonth()]} ${d.getFullYear()}`; };
const nf = (v, k = 2) => v == null || v === '' ? '—' : String(+(+v).toFixed(k)).replace('.', ',');
const rnum = v => { const m = String(v ?? '').match(/\d+/); return m ? +m[0] : null; };
const dcls = (n, st) => st === 'Yuborildi' ? 'gr' : n < 0 ? 'n' : n <= 7 ? 'r' : n <= 30 ? 'y' : 'n';
const ICON = {
  dash: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
  xalqaro: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  milliy: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  metodologiya: '<path d="M4 5h16M4 12h10M4 19h7"/>',
  kalendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  sertifikatlar: '<rect x="4" y="3" width="16" height="13" rx="2"/><path d="M9 16l-1 5 4-2 4 2-1-5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/>', del: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
};
const ic = (k, label, attrs) => `<button class="ib" aria-label="${label}" title="${label}" ${attrs}><svg viewBox="0 0 24 24">${ICON[k]}</svg></button>`;

let D = { rankings: [], results: [], indicators: [], events: [], certificates: [], national_groups: [], national_criteria: [], national_facts: [] };
const UI = { rTab: 'umumiy', mSel: null, evF: 'Kelgusi', cF: 'all', calY: todayD().getFullYear(), calM: todayD().getMonth(), natY: null, kSort: 'lost', xF: 'all' };
try { Object.assign(UI, JSON.parse(localStorage.getItem('rp-ui') || '{}'), { calY: todayD().getFullYear(), calM: todayD().getMonth() }); } catch (e) {}
const saveUI = () => { try { localStorage.setItem('rp-ui', JSON.stringify(UI)); } catch (e) {} };

// ---------- API ----------
async function api(method, url, body) {
  const m = url.match(/^\/api\/(\w+)(?:\/(\d+))?(\/file)?$/); if (!m) throw new Error('Noma\'lum so\'rov');
  const [, t, id, file] = m;
  if (t === 'all') return Store.all();
  if (file) return Store.uploadFile(id, body.get('file'));
  if (method === 'DELETE') return Store.remove(t, id);
  if (body instanceof FormData) {
    const v = {}, f = body.get('file'); for (const [k, x] of body.entries()) if (k !== 'file') v[k] = x;
    if (v.year) v.year = +v.year;
    const row = await Store.insert(t, v); if (f) await Store.uploadFile(row.id, f); return row;
  }
  return method === 'PUT' ? Store.update(t, id, body) : Store.insert(t, body);
}
async function load() { D = await api('GET', '/api/all'); }
const toast = m => { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => t.hidden = true, 2600); };

// ---------- Hisob-kitoblar ----------
const rk = id => D.rankings.find(r => r.id === +id);
const resOf = id => D.results.filter(x => x.ranking_id === +id).sort((a, b) => a.year - b.year);
const indOf = id => D.indicators.filter(x => x.ranking_id === +id);
const intl = () => D.rankings.filter(r => r.type === 'xalqaro');
const natR = () => D.rankings.find(r => r.type === 'milliy');
const upcoming = () => D.events.filter(e => !isT(e) && days(e.date) >= 0 && e.status !== 'Yuborildi').sort((a, b) => pd(a.date) - pd(b.date));
const upTadbir = () => D.events.filter(e => isT(e) && days(e.date) >= 0).sort((a, b) => pd(a.date) - pd(b.date));
const natYears = () => [...new Set([...D.national_groups, ...D.national_criteria].map(x => x.year))].sort((a, b) => b - a);
const natYear = () => { const ys = natYears(); return ys.includes(UI.natY) ? UI.natY : ys[0]; };
const isRank = t => rnum(t) != null && !/yulduz|star/i.test(String(t));
function trend(id) {
  // har bir yil uchun eng yaxshi natija (bir yilda bir nechta fan bo'lsa)
  const byY = {}; for (const x of resOf(id)) { const n = rnum(x.rank_text); const c = byY[x.year]; if (!c || (isRank(x.rank_text) && (!isRank(c.rank_text) || n < rnum(c.rank_text)))) byY[x.year] = x; }
  const r = Object.values(byY).sort((a, b) => a.year - b.year);
  const last = r[r.length - 1], prev = r[r.length - 2];
  const a = isRank(prev?.rank_text) ? rnum(prev.rank_text) : null, b = isRank(last?.rank_text) ? rnum(last.rank_text) : null;
  let ch = null; if (a && b) ch = a - b; // musbat = yaxshilandi
  const nums = r.filter(x => isRank(x.rank_text)).map(x => rnum(x.rank_text));
  const best = nums.length ? Math.min(...nums) : null;
  return { last, prev, ch, best, isBest: b != null && b === best && nums.length > 1 };
}

// ---------- Navigatsiya ----------
const NAV = [['', 'dash', 'Bosh sahifa'], ['sec', 'Reytinglar'], ['xalqaro', 'xalqaro', 'Xalqaro reytinglar'], ['milliy', 'milliy', 'Milliy reyting'], ['metodologiya', 'metodologiya', 'Metodologiya'], ['sec', 'Ish jarayoni'], ['kalendar', 'kalendar', 'Kalendar'], ['sertifikatlar', 'sertifikatlar', 'Sertifikatlar']];
function route() { const h = location.hash.replace(/^#\/?/, ''); const [a, b] = h.split('/'); return { a: a || '', b }; }
function nav() {
  const { a } = route(); const cur = a === 'r' ? (rk(route().b)?.type === 'milliy' ? 'milliy' : 'xalqaro') : a;
  const n = upcoming().filter(e => days(e.date) <= 30).length;
  $('#nav').innerHTML = NAV.map(x => x[0] === 'sec' ? `<div class="sec">${x[1]}</div>` :
    `<a href="#/${x[0]}" class="${cur === x[0] ? 'on' : ''}"><svg viewBox="0 0 24 24">${ICON[x[1]]}</svg>${x[2]}${x[0] === 'kalendar' && n ? `<span class="cnt">${n}</span>` : ''}</a>`).join('');
}

// ---------- Umumiy bo'laklar ----------
const typeTag = r => r ? (r.type === 'milliy' ? '<span class="pill y">Milliy</span>' : '<span class="pill gr">Xalqaro</span>') : '';
function evRow(e, tools) {
  const n = days(e.date), r = rk(e.ranking_id);
  return `<div class="row"><div class="dl ${ecls(e)}">${isT(e) && n >= 0 ? `<b>${pd(e.date).getDate()}</b>${OY[pd(e.date).getMonth()].slice(0, 3)}` : e.status === 'Yuborildi' ? '<b>✓</b>' : n < 0 ? '<b>—</b>o\'tdi' : `<b>${n}</b>kun`}</div>
  <div class="t"><b>${esc(e.title)}</b><small>${r ? esc(r.short || r.name) + ' · ' : ''}${isT(e) ? `${n >= 0 ? n + ' kun qoldi' : 'o\'tdi'}${e.note ? ' · ' + esc(e.note.split('\n')[0]) : ''}` : `${fd(e.date)} · ${esc(e.kind || '')}`}</small></div>
  ${tools ? `<select class="st" data-evst="${e.id}" aria-label="Holat">${STATUSES.map(s => `<option ${s === e.status ? 'selected' : ''}>${s}</option>`).join('')}</select>${ic('edit', 'Tahrirlash', `data-ev="${e.id}"`)}${ic('del', 'O\'chirish', `data-evdel="${e.id}"`)}`
    : `<span class="pill ${ecls(e)}">${esc(e.status)}</span>`}</div>`;
}
function ring(score, max, size = 140) {
  const C = 2 * Math.PI * 58, p = max ? Math.min(1, score / max) : 0;
  return `<svg class="ring" viewBox="0 0 140 140" style="width:${size}px;height:${size}px" role="img" aria-label="${nf(score, 1)} / ${max} ball"><circle cx="70" cy="70" r="58" fill="none" stroke="#ededE8" stroke-width="14"/><circle cx="70" cy="70" r="58" fill="none" stroke="#2ee59d" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C * p} ${C}" transform="rotate(-90 70 70)"/><text x="70" y="72" text-anchor="middle" font-family="Inter Tight" font-size="30" font-weight="600" fill="#111">${nf(score, 1)}</text><text x="70" y="94" text-anchor="middle" font-size="12" fill="#5f5f5f">${max} balldan</text></svg>`;
}
function certCard(c) {
  const r = rk(c.ranking_id); const ext = (c.filename || '').split('.').pop().toUpperCase();
  return `<div class="card cert"><a class="pv" ${c.stored ? `href="#" data-open="${c.id}"` : ''}>${c.stored ? `<span class="ext">${esc(ext)}</span>` : ''}<div>${esc(r?.org || '')}<b>${esc((c.title.split(':')[1] || c.title).trim())}</b>${esc(r?.short || '')} ${c.year || ''}</div></a>
  <div><b style="font-weight:500">${esc(c.title)}</b><br><small class="mute sm">${c.stored ? esc(c.filename) + ' · ' + (c.size / 1048576).toFixed(1).replace('.', ',') + ' MB' : 'Fayl hali yuklanmagan'}</small></div>
  <div class="mt"><span>${ic('edit', 'Tahrirlash', `data-cert="${c.id}"`)}${ic('del', 'O\'chirish', `data-certdel="${c.id}"`)}</span>${c.stored ? `<button class="btn sm" data-down="${c.id}">Yuklab olish</button>` : `<button class="btn gh sm" data-certfile="${c.id}">Fayl yuklash</button>`}</div></div>`;
}

// ---------- Sahifalar ----------
const V = {};

V[''] = () => {
  const up = upcoming(), first = up[0], n30 = up.filter(e => days(e.date) <= 30).length;
  const I = intl(), nr = natR(), y = natYear();
  const G = D.national_groups.filter(g => g.year === y), K = D.national_criteria.filter(k => k.year === y);
  const tot = G.reduce((a, g) => a + g.score, 0), mx = G.reduce((a, g) => a + g.max, 0);
  const bestI = I.map(r => ({ r, t: trend(r.id) })).filter(x => x.t.last && isRank(x.t.last.rank_text)).sort((a, b) => rnum(a.t.last.rank_text) - rnum(b.t.last.rank_text));
  const td = todayD();
  return `<div class="head"><div><h1>Hozirgi holat</h1><p>${td.getDate()}-${OY[td.getMonth()]} ${td.getFullYear()} · ${n30 ? `30 kun ichida ${n30} ta deadline` : 'Yaqin 30 kunda deadline yo\'q'}</p></div><div class="acts"><button class="btn gh" data-new="event">+ Deadline</button><button class="btn" data-new="cert">+ Sertifikat</button></div></div>
  ${first ? `<div class="alert"><div class="ic">${days(first.date)}</div><div class="tx"><div class="lb">ENG YAQIN DEADLINE · ${days(first.date)} kun qoldi</div><b>${esc(first.title)}</b><p>${esc(rk(first.ranking_id)?.name || '')} · ${fd(first.date)} · holat: ${esc(first.status)}</p></div><a class="btn" href="#/kalendar">Kalendar</a></div>` : ''}
  <div class="grid g2" style="margin-top:16px">
   <div class="card"><div class="ct"><h2>Eng yaqin deadlinelar</h2><a class="more" href="#/kalendar">Hammasi →</a></div>${up.slice(0, 6).map(e => evRow(e)).join('') || '<p class="empty">Oldinda deadline yo\'q</p>'}</div>
   <div class="card"><div class="ct"><h2>Eng yuqori natijalar</h2><span class="pill gr">Xalqaro</span></div>
   ${bestI.slice(0, 6).map((x, i) => `<a class="best" href="#/r/${x.r.id}" style="text-decoration:none"><span class="n">${i + 1}</span><span class="t"><b style="font-weight:500">${esc(x.r.name)}</b><small>${x.t.prev ? `${x.t.prev.year}: ${esc(x.t.prev.rank_text)} → ${x.t.last.year}` : x.t.last.year}${x.t.isBest ? ' · <span class="up">eng yaxshi natija</span>' : ''}</small></span><span class="v">${esc(x.t.last.rank_text)}<br><small class="${x.t.ch > 0 ? 'up' : x.t.ch < 0 ? 'dn' : 'mute'} sm">${x.t.ch > 0 ? '▲ ' + x.t.ch + ' pog\'ona' : x.t.ch < 0 ? '▼ ' + -x.t.ch + ' pog\'ona' : x.t.prev ? 'o\'zgarmadi' : 'birinchi natija'}</small></span></a>`).join('') || '<p class="empty">Natijalar kiritilmagan</p>'}</div>
  </div>

  ${(() => { const T = upTadbir(); return `<div class="card" style="margin-top:16px"><div class="ct"><h2>Yaqin tadbirlar</h2><div class="acts"><span class="mute sm">${T.filter(e => e.status === 'Boramiz').length} tasiga boramiz</span><button class="btn gh sm" data-new="tadbir">+ Tadbir</button><a class="more" href="#/kalendar" data-ef2="Tadbir">Hammasi →</a></div></div><div class="grid g2" style="gap:0 24px">${T.slice(0, 8).map(e => evRow(e)).join('') || '<p class="empty">Tadbirlar kiritilmagan</p>'}</div></div>`; })()}

  <div class="sect"><h2>Xalqaro reytinglar</h2><span class="tag pill gr">${I.length} ta</span><hr><a class="more btn gh sm" href="#/xalqaro">Hammasi</a></div>
  <div class="grid g3">${I.map(r => { const t = trend(r.id), nx = upcoming().find(e => e.ranking_id === r.id); return `<a class="card rc" href="#/r/${r.id}"><div class="tp">${logo(r)}<div><b style="font-weight:600">${esc(r.name)}</b><small>${esc(r.status || '')}</small></div></div>
    <div><div class="big">${esc(t.last?.rank_text || '—')}</div><small class="${t.ch > 0 ? 'up' : t.ch < 0 ? 'dn' : 'mute'} sm">${t.last ? `${t.last.year} · ` : ''}${t.ch > 0 ? '▲ yaxshilandi' : t.ch < 0 ? '▼ pasaydi' : t.prev ? 'o\'zgarmadi' : ''}${t.prev ? ` (${t.prev.year}: ${esc(t.prev.rank_text)})` : ''}</small></div>
    <div class="ft"><span>Keyingi deadline</span>${nx ? `<span class="pill ${dcls(days(nx.date))}">${days(nx.date)} kun · ${fd(nx.date)}</span>` : '<span>—</span>'}</div></a>`; }).join('')}</div>

  <div class="sect"><h2>Milliy reyting</h2><span class="tag pill y">${y || ''}</span><hr><a class="more btn gh sm" href="#/milliy">Batafsil</a></div>
  ${G.length ? `<div class="grid g2"><div class="card"><div class="nat">${ring(tot, mx || 100)}<div class="grps">${G.map(g => `<div><div class="gl"><span>${esc(g.name)}</span><span><b>${nf(g.score)}</b> / ${nf(g.max)}${g.place ? ` · <span class="mute">${g.place}-o'rin / ${g.total}</span>` : ''}</span></div><div class="bar"><i style="width:${g.max ? g.score / g.max * 100 : 0}%"></i></div></div>`).join('')}</div></div></div>
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))">
   <div class="card"><h3 style="margin-bottom:6px">Eng yaxshi o'rinlar</h3>${[...K].filter(k => k.place).sort((a, b) => a.place - b.place).slice(0, 4).map((k, i) => `<div class="best"><span class="n">${k.place}</span><span class="t">${esc(k.name)}<small>${esc(k.group_name)}</small></span></div>`).join('')}</div>
   <div class="card"><h3 style="margin-bottom:6px">Eng ko'p ball yo'qotilgan</h3>${[...K].sort((a, b) => (b.max - b.score) - (a.max - a.score)).slice(0, 4).map(k => `<div class="best"><span class="t">${esc(k.name)}<small>${nf(k.score)} / ${nf(k.max)}</small></span><span class="v dn">−${nf(k.max - k.score)}</span></div>`).join('')}</div>
  </div></div>` : `<div class="card empty">Milliy reyting ballari hali kiritilmagan. <a href="#/milliy">Kiritish</a></div>`}

  <div class="sect"><h2>So'nggi sertifikatlar</h2><hr><a class="more btn gh sm" href="#/sertifikatlar">Kutubxona</a></div>
  <div class="grid g3">${D.certificates.slice(0, 3).map(certCard).join('') || '<p class="empty">Sertifikatlar yo\'q</p>'}</div>`;
};

V.xalqaro = () => {
  const L = intl();
  return `<div class="head"><div><h1>Xalqaro reytinglar</h1><p>Kartani bosing: natijalar tarixi, metodologiya, deadlinelar va sertifikatlar.</p></div><button class="btn" data-new="ranking">+ Reyting qo'shish</button></div>
  <div class="grid g3">${L.map(r => { const t = trend(r.id); return `<a class="card rc" href="#/r/${r.id}"><div class="tp">${logo(r)}<div><b style="font-weight:600">${esc(r.name)}</b><small>${esc(r.org || '')}</small></div></div>
  <div style="display:flex;gap:6px;flex-wrap:wrap"><span class="pill ${r.status === 'Qatnashamiz' ? 'gr' : 'y'}">${esc(r.status || '')}</span><span class="pill n">${esc(r.period || '')}</span></div>
  <div class="ft"><span>Oxirgi natija${t.last ? ' (' + t.last.year + ')' : ''}</span><b style="font:600 20px var(--disp);color:var(--ink)">${esc(t.last?.rank_text || '—')}</b></div></a>`; }).join('') || '<p class="empty">Hali reyting qo\'shilmagan</p>'}</div>`;
};

V.r = id => {
  const r = rk(id); if (!r) return '<p class="empty">Reyting topilmadi. <a href="#/xalqaro">Orqaga</a></p>';
  const R = resOf(id), M = indOf(id), E = D.events.filter(e => e.ranking_id === r.id).sort((a, b) => pd(a.date) - pd(b.date)), C = D.certificates.filter(c => c.ranking_id === r.id);
  const tabs = [['umumiy', 'Umumiy'], ['natijalar', `Natijalar (${R.length})`], ['metodologiya', `Metodologiya (${M.length})`], ['deadlinelar', `Deadlinelar (${E.length})`], ['sertifikatlar', `Sertifikatlar (${C.length})`]];
  const tab = tabs.some(t => t[0] === UI.rTab) ? UI.rTab : 'umumiy';
  const nums = R.map(x => rnum(x.rank_text)), mx = Math.max(1, ...nums.filter(Boolean));
  const body = {
    umumiy: () => `<div class="grid g2"><div class="card"><div class="ct"><h2>Ma'lumot</h2><span>${ic('edit', 'Tahrirlash', `data-rank="${r.id}"`)}${ic('del', 'O\'chirish', `data-rankdel="${r.id}"`)}</span></div>
      <table><tbody>${[['Tashkilotchi', r.org], ['Turi', r.type === 'milliy' ? 'Milliy' : 'Xalqaro'], ['Davriylik', r.period], ['Holat', r.status], ['Mas\'ul', r.owner]].map(x => `<tr><td class="mute">${x[0]}</td><td>${esc(x[1] || '—')}</td></tr>`).join('')}<tr><td class="mute">Rasmiy sayt</td><td>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url.replace(/^https?:\/\//, ''))}</a>` : '—'}</td></tr></tbody></table>${r.notes ? `<p class="note">${esc(r.notes)}</p>` : ''}</div>
      <div class="card"><h2 style="margin-bottom:10px">O'rinlar tarixi</h2>${R.length ? `<div class="hist">${R.map((h, i) => `<div><b>${esc(h.rank_text)}</b><i style="height:${nums[i] ? Math.round(Math.max(8, nums[i] / mx * 100)) : 6}px"></i><small>${h.year}</small></div>`).join('')}</div><p class="note">Past ustun = yaxshiroq o'rin. Yashil: eng so'nggi natija.</p>` : '<p class="empty">Natija kiritilmagan</p>'}</div></div>`,
    natijalar: () => `<div class="card"><div class="ct"><h2>Natijalar</h2><button class="btn sm" data-new="result" data-rid="${r.id}">+ Natija</button></div><div class="scroll"><table class="stack"><thead><tr><th>Yil</th><th>O'rin / natija</th><th>Ball</th><th>Izoh</th><th></th></tr></thead><tbody>${[...R].reverse().map(x => `<tr><td><b>${x.year}</b></td><td>${esc(x.rank_text)}</td><td>${x.score != null ? nf(x.score) : ''}</td><td>${esc(x.note || '')}</td><td style="text-align:right">${ic('edit', 'Tahrirlash', `data-res="${x.id}"`)}${ic('del', 'O\'chirish', `data-resdel="${x.id}"`)}</td></tr>`).join('')}</tbody></table></div>${R.length ? '' : '<p class="empty">Natija kiritilmagan</p>'}</div>`,
    metodologiya: () => methodBlock(r, true),
    deadlinelar: () => `<div class="card"><div class="ct"><h2>Deadlinelar</h2><button class="btn sm" data-new="event" data-rid="${r.id}">+ Deadline</button></div>${E.map(e => evRow(e, true)).join('') || '<p class="empty">Deadline yo\'q</p>'}</div>`,
    sertifikatlar: () => `<div class="ct"><span></span><button class="btn sm" data-new="cert" data-rid="${r.id}">+ Sertifikat</button></div><div class="grid g3">${C.map(certCard).join('') || '<p class="empty">Sertifikat yo\'q</p>'}</div>`,
  };
  return `<div class="head"><div style="display:flex;gap:14px;align-items:center">${logo(r, 52)}<div><a href="#/${r.type === 'milliy' ? 'milliy' : 'xalqaro'}" class="mute sm" style="text-decoration:none">← ${r.type === 'milliy' ? 'Milliy reyting' : 'Xalqaro reytinglar'}</a><h1>${esc(r.name)}</h1></div></div>${typeTag(r)}</div>
  <div class="tabs" role="tablist">${tabs.map(t => `<button class="${t[0] === tab ? 'on' : ''}" data-rtab="${t[0]}">${t[1]}</button>`).join('')}</div>${body[tab]()}`;
};

// Reyting logosi: rasm bo'lsa rasm, bo'lmasa (yoki yuklanmasa) rangli qisqa nom
function logo(r, size) {
  const st = size ? `width:${size}px;height:${size}px;` : '';
  const txt = `<div class="lg" style="${st}background:${esc(r.color || '#111')}">${esc(r.short || '')}</div>`;
  if (!r.logo) return txt;
  return `<div class="lg im" style="${st}" title="${esc(r.short || '')}"><img src="${esc(r.logo)}" alt="${esc(r.short || r.name)}" loading="lazy" onerror="this.parentNode.outerHTML=this.parentNode.dataset.fb" ></div>`.replace('class="lg im"', `class="lg im" data-fb="${esc(txt)}"`);
}

function methodBlock(r, tools) {
  const M = indOf(r.id), mx = Math.max(1, ...M.map(x => x.weight || 0)), sum = M.reduce((a, x) => a + (x.weight || 0), 0);
  return `<div class="card"><div class="ct"><div><h2>${esc(r.name)}</h2><span class="mute sm">${M.length} ta indikator${sum ? ` · jami ${nf(sum, 1)}%` : ' · vaznsiz baholash'}${sum && Math.abs(sum - 100) > 0.5 ? ' <span class="dn">(100% emas)</span>' : ''}</span></div>${tools ? `<button class="btn sm" data-new="indicator" data-rid="${r.id}">+ Indikator</button>` : `<a class="btn gh sm" href="#/r/${r.id}" data-gotab="metodologiya">Tahrirlash</a>`}</div>
  ${M.map(x => `<div class="ind"><div><h3>${esc(x.name)}</h3>${x.weight ? `<div class="w"><b>${nf(x.weight, 1)}%</b><div class="bar g"><i style="width:${x.weight / mx * 100}%"></i></div></div>` : ''}</div>
  <div>${x.our_max ? `<div class="our"><span>Bizning natija</span><b>${nf(x.our_score)} / ${nf(x.our_max)}</b><div class="bar ${x.our_score / x.our_max < .34 ? 'h' : ''}"><i style="width:${Math.min(100, x.our_score / x.our_max * 100)}%"></i></div></div>` : ''}${x.explain ? `<p>${esc(x.explain)}</p>` : ''}${x.source ? `<p><span>Manba:</span> ${esc(x.source)}</p>` : ''}${x.tip ? `<div class="tip"><b>Qanday oshirish:</b> ${esc(x.tip)}</div>` : ''}</div>
  <div>${tools ? ic('edit', 'Tahrirlash', `data-ind="${x.id}"`) + ic('del', 'O\'chirish', `data-inddel="${x.id}"`) : ''}</div></div>`).join('') || '<p class="empty">Indikatorlar kiritilmagan</p>'}</div>`;
}

V.metodologiya = () => {
  const sel = rk(UI.mSel) || D.rankings[0];
  if (!sel) return '<p class="empty">Reytinglar yo\'q</p>';
  return `<div class="head"><div><h1>Metodologiya, oddiy tilda</h1><p>Nima uchun qancha ball beriladi va uni qanday oshirish mumkin.</p></div></div>
  <div class="chips">${D.rankings.map(x => `<button class="chip ${x.id === sel.id ? 'on' : ''}" data-msel="${x.id}">${esc(x.short || x.name)}</button>`).join('')}</div>${methodBlock(sel, false)}
  <p class="note">Vaznlarni har yili rasmiy metodologiya bilan solishtirib turing.</p>`;
};

V.milliy = () => {
  const ys = natYears(), y = natYear(), nr = natR();
  const G = D.national_groups.filter(g => g.year === y);
  let K = D.national_criteria.filter(k => k.year === y).map(k => ({ ...k, lost: k.max - k.score }));
  const gsel = UI.gSel && G.some(g => g.name === UI.gSel) ? UI.gSel : null;
  if (gsel) K = K.filter(k => k.group_name === gsel);
  K.sort(UI.kSort === 'lost' ? (a, b) => b.lost - a.lost : UI.kSort === 'place' ? (a, b) => (a.place ?? 99) - (b.place ?? 99) : (a, b) => a.sort - b.sort || a.id - b.id);
  const tot = G.reduce((a, g) => a + g.score, 0), mx = G.reduce((a, g) => a + g.max, 0);
  return `<div class="head"><div><h1>Milliy reyting</h1><p>${nr ? esc(nr.org) : 'NQAAE'} · ballar breakdowni${y ? ' · ' + y : ''}</p></div><div class="acts">${nr?.url ? `<a class="btn gh" href="${esc(nr.url)}" target="_blank" rel="noopener">Manba sahifa</a>` : ''}<button class="btn gh" data-new="ngroup">+ Yo'nalish</button><button class="btn" data-new="ncrit">+ Kriteriya</button></div></div>
  ${ys.length > 1 ? `<div class="chips">${ys.map(x => `<button class="chip ${x === y ? 'on' : ''}" data-ny="${x}">${x}</button>`).join('')}</div>` : ''}
  ${G.length ? `<div class="card" style="margin-bottom:16px"><div class="nat">${ring(tot, mx || 100, 150)}<div class="grps">${G.map(g => `<div><div class="gl"><span>${esc(g.name)} ${ic('edit', 'Tahrirlash', `data-ng="${g.id}"`)}</span><span><b>${nf(g.score)}</b> / ${nf(g.max)} · ${Math.round(g.max ? g.score / g.max * 100 : 0)}%${g.place ? ` · ${g.place}-o'rin / ${g.total}` : ''}</span></div><div class="bar"><i style="width:${g.max ? g.score / g.max * 100 : 0}%"></i></div></div>`).join('')}</div></div></div>` : '<div class="card empty" style="margin-bottom:16px">Bu yil uchun yo\'nalishlar kiritilmagan</div>'}
  ${(() => { const FA = (D.national_facts || []).filter(f => f.year === y); return `<div class="card" style="margin-bottom:16px"><div class="ct"><h2>Asosiy raqamlar${y ? ' · ' + y : ''}</h2><button class="btn sm" data-new="nfact">+ Raqam</button></div>${FA.length ? `<div class="facts">${FA.map(f => `<div class="fact"><span>${esc(f.label)}</span><b>${esc(f.value)}</b>${f.note ? `<small>${esc(f.note)}</small>` : ''}<span class="fe">${ic('edit', 'Tahrirlash', `data-nf="${f.id}"`)}</span></div>`).join('')}</div>` : '<p class="empty">Raqamlar kiritilmagan</p>'}</div>`; })()}
  <div class="card"><div class="ct"><h2>Kriteriyalar${gsel ? ': ' + esc(gsel) : ''}</h2><div class="tabs" style="margin:0"><button class="${UI.kSort === 'lost' ? 'on' : ''}" data-ks="lost">Yo'qotilgan ball</button><button class="${UI.kSort === 'place' ? 'on' : ''}" data-ks="place">O'rin</button><button class="${UI.kSort === 'grp' ? 'on' : ''}" data-ks="grp">Tartib</button></div></div>
  <div class="chips"><button class="chip ${!gsel ? 'on' : ''}" data-gs="">Hammasi</button>${G.map(g => `<button class="chip ${gsel === g.name ? 'on' : ''}" data-gs="${esc(g.name)}">${esc(g.name)}</button>`).join('')}</div>
  <div class="scroll"><table class="stack"><thead><tr><th>Kriteriya</th><th>Ball</th><th style="width:26%">Bajarilish</th><th>Yo'qotilgan</th><th>O'rin</th><th></th></tr></thead><tbody>${K.map(k => `<tr><td><b style="font-weight:500">${esc(k.name)}</b><br><span class="mute sm">${esc(k.group_name)}</span>${k.detail ? `<div class="kd">${esc(k.detail)}</div>` : ''}</td><td>${nf(k.score)} / ${nf(k.max)}</td><td><div class="bar ${k.max && k.score / k.max < .34 ? 'h' : 'g'}"><i style="width:${k.max ? k.score / k.max * 100 : 0}%"></i></div></td><td class="dn" style="font-weight:600">−${nf(k.lost)}</td><td>${k.place ? `<span class="pill ${k.place <= 5 ? 'gr' : k.place <= 20 ? 'y' : 'r'}">${k.place} / ${k.total}</span>` : ''}</td><td style="text-align:right;white-space:nowrap">${ic('edit', 'Tahrirlash', `data-nc="${k.id}"`)}${ic('del', 'O\'chirish', `data-ncdel="${k.id}"`)}</td></tr>`).join('')}</tbody></table></div>${K.length ? '' : '<p class="empty">Kriteriyalar yo\'q</p>'}</div>
  <p class="note">Yangi yil natijalari chiqqanda "+ Kriteriya" orqali yangi yil bilan kiriting: yil tanlagich avtomatik paydo bo'ladi.</p>`;
};

V.kalendar = () => {
  const y = UI.calY, m = UI.calM, first = new Date(y, m, 1), st = (first.getDay() + 6) % 7, dim = new Date(y, m + 1, 0).getDate(), td = todayD();
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const d = new Date(y, m, i - st + 1), key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const ev = D.events.filter(e => e.date === key);
    cells += `<div class="d ${d.getMonth() !== m ? 'o' : ''} ${+d === +td ? 'td' : ''}">${d.getDate()}${ev.map(e => `<em class="${ecls(e)}" data-ev="${e.id}" title="${esc(e.title)}">${esc(rk(e.ranking_id)?.short || '')} ${esc(e.title)}</em>`).join('')}</div>`;
  }
  const F = UI.evF;
  const L = D.events.filter(e => F === 'Hammasi' ? true : F === 'Kelgusi' ? days(e.date) >= 0 : F === 'O\'tgan' ? days(e.date) < 0 : e.kind === F).sort((a, b) => F === 'O\'tgan' ? pd(b.date) - pd(a.date) : pd(a.date) - pd(b.date));
  return `<div class="head"><div><h1>Kalendar va deadlinelar</h1><p>Rangi muddatga qarab: qizil 7 kundan kam, sariq 30 kundan kam.</p></div><button class="btn" data-new="event">+ Deadline qo'shish</button></div>
  <div class="grid g2"><div class="card"><div class="ct"><button class="btn gh sm" data-cm="-1" aria-label="Oldingi oy">‹</button><h2>${OY[m][0].toUpperCase() + OY[m].slice(1)} ${y}</h2><button class="btn gh sm" data-cm="1" aria-label="Keyingi oy">›</button></div>
  <div class="cal">${['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'].map(x => `<div class="dh">${x}</div>`).join('')}${cells}</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><span class="pill r">7 kundan kam</span><span class="pill y">30 kundan kam</span><span class="pill n">keyinroq</span><span class="pill gr">yuborildi</span></div></div>
  <div class="card"><div class="chips">${['Kelgusi', 'O\'tgan', 'Hammasi', ...KINDS].map(x => `<button class="chip ${F === x ? 'on' : ''}" data-ef="${esc(x)}">${esc(x)}</button>`).join('')}</div>${L.map(e => evRow(e, true)).join('') || '<p class="empty">Hech narsa yo\'q</p>'}</div></div>`;
};

V.sertifikatlar = () => {
  const ys = [...new Set(D.certificates.map(c => c.year).filter(Boolean))].sort((a, b) => b - a);
  const rs = [...new Set(D.certificates.map(c => c.ranking_id).filter(Boolean))];
  const f = UI.cF;
  const L = D.certificates.filter(c => f === 'all' || (f[0] === 'r' && c.ranking_id === +f.slice(1)) || (f[0] === 'y' && c.year === +f.slice(1)));
  return `<div class="head"><div><h1>Sertifikatlar</h1><p>Kimdir so'rasa, shu yerdan bir bosishda yuklab beriladi.</p></div><button class="btn" data-new="cert">↑ Sertifikat yuklash</button></div>
  <div class="chips"><button class="chip ${f === 'all' ? 'on' : ''}" data-cf="all">Hammasi (${D.certificates.length})</button>${rs.map(id => `<button class="chip ${f === 'r' + id ? 'on' : ''}" data-cf="r${id}">${esc(rk(id)?.short || rk(id)?.name || '')}</button>`).join('')}${ys.map(y => `<button class="chip ${f === 'y' + y ? 'on' : ''}" data-cf="y${y}">${y}</button>`).join('')}</div>
  <div class="grid g3">${L.map(certCard).join('') || '<p class="empty">Sertifikat yo\'q</p>'}</div>`;
};

// ---------- Formalar ----------
const rOpts = (type) => D.rankings.filter(r => !type || r.type === type).map(r => [r.id, r.name]);
function openForm({ title, fields, values = {}, submit, del }) {
  const v = values;
  const fh = f => {
    const id = 'f_' + f.k, val = v[f.k] ?? f.def ?? '';
    const req = f.req ? 'required' : '';
    if (f.type === 'select') return `<label>${f.l}<select id="${id}" ${req}>${f.empty ? '<option value="">—</option>' : ''}${f.opts.map(o => { const [ov, ol] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(ov)}" ${String(ov) === String(val) ? 'selected' : ''}>${esc(ol)}</option>`; }).join('')}</select></label>`;
    if (f.type === 'textarea') return `<label>${f.l}<textarea id="${id}" ${req}>${esc(val)}</textarea></label>`;
    if (f.type === 'file') return `<div class="drop" id="drop">PDF yoki rasmni shu yerga tashlang yoki tanlang<br><input type="file" id="${id}" accept=".pdf,image/*" style="margin-top:10px;max-width:100%"></div>`;
    return `<label>${f.l}<input id="${id}" type="${f.type || 'text'}" ${f.type === 'number' ? 'step="any"' : ''} value="${esc(val)}" ${req} ${f.ph ? `placeholder="${esc(f.ph)}"` : ''}></label>`;
  };
  const rows = []; for (let i = 0; i < fields.length; i++) { const f = fields[i]; if (f.half && fields[i + 1]?.half) { rows.push(`<div class="two">${fh(f)}${fh(fields[i + 1])}</div>`); i++; } else rows.push(fh(f)); }
  $('#mp').innerHTML = `<div class="ct"><h2>${esc(title)}</h2><button class="ib" id="mx" aria-label="Yopish" style="font-size:20px">×</button></div><form class="form" id="fm">${rows.join('')}<div class="bt">${del ? '<button type="button" class="btn dg" id="fdel" style="margin-right:auto">O\'chirish</button>' : ''}<button type="button" class="btn gh" id="fc">Bekor qilish</button><button class="btn" type="submit">Saqlash</button></div></form>`;
  $('#modal').hidden = false;
  const first = $('#mp input:not([type=file]), #mp select, #mp textarea'); first && first.focus();
  const drop = $('#drop');
  if (drop) {
    drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('on'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('on'));
    drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('on'); const inp = drop.querySelector('input'); inp.files = e.dataTransfer.files; });
  }
  $('#fc').onclick = closeModal; $('#mx').onclick = closeModal;
  if (del) $('#fdel').onclick = async () => { if ($('#fdel').dataset.sure) { await del(); closeModal(); await refresh('O\'chirildi'); } else { $('#fdel').dataset.sure = 1; $('#fdel').textContent = 'Rostdan o\'chirilsinmi?'; } };
  $('#fm').onsubmit = async e => {
    e.preventDefault();
    const out = {}; let file = null;
    for (const f of fields) { const el = $('#f_' + f.k); if (f.type === 'file') file = el.files[0] || null; else out[f.k] = f.type === 'number' ? (el.value === '' ? null : +el.value) : el.value.trim(); }
    try { await submit(out, file); closeModal(); await refresh('Saqlandi'); } catch (err) { toast(err.message); }
  };
}
const closeModal = () => { $('#modal').hidden = true; $('#mp').innerHTML = ''; };
async function refresh(msg) { await load(); render(); if (msg) toast(msg); }
const askDel = async (url, what) => { if (!confirmBox(what)) return; };
function confirmBox(text, fn) {
  $('#mp').innerHTML = `<h2>O'chirishni tasdiqlang</h2><p class="mute">${esc(text)}</p><div class="form"><div class="bt"><button class="btn gh" id="fc">Bekor qilish</button><button class="btn dg" id="fy">O'chirish</button></div></div>`;
  $('#modal').hidden = false; $('#fc').onclick = closeModal;
  $('#fy').onclick = async () => { try { await fn(); closeModal(); await refresh('O\'chirildi'); } catch (e) { toast(e.message); } };
}

const F = {
  ranking: (r = {}) => openForm({ title: r.id ? 'Reytingni tahrirlash' : 'Yangi reyting', values: r,
    fields: [{ k: 'name', l: 'Nomi', req: 1 }, { k: 'short', l: 'Qisqa nom', half: 1, ph: 'QS' }, { k: 'logo', l: 'Logo havolasi (rasm URL, ixtiyoriy)', ph: 'https://.../logo.png' }, { k: 'type', l: 'Turi', type: 'select', opts: [['xalqaro', 'Xalqaro'], ['milliy', 'Milliy']], half: 1 }, { k: 'org', l: 'Tashkilotchi' }, { k: 'period', l: 'Davriylik', half: 1 }, { k: 'status', l: 'Holat', type: 'select', opts: RSTAT, half: 1 }, { k: 'owner', l: 'Mas\'ul xodim', half: 1 }, { k: 'color', l: 'Rang', type: 'color', def: '#111111', half: 1 }, { k: 'url', l: 'Rasmiy sayt', type: 'url' }, { k: 'notes', l: 'Izoh', type: 'textarea' }],
    submit: async v => { const x = r.id ? await api('PUT', '/api/rankings/' + r.id, v) : await api('POST', '/api/rankings', v); if (!r.id) location.hash = '#/r/' + x.id; },
    del: r.id ? () => api('DELETE', '/api/rankings/' + r.id).then(() => { location.hash = '#/xalqaro'; }) : null }),
  result: (x = {}) => openForm({ title: x.id ? 'Natijani tahrirlash' : 'Yangi natija', values: x,
    fields: [{ k: 'ranking_id', l: 'Reyting', type: 'select', opts: rOpts(), req: 1 }, { k: 'year', l: 'Yil', type: 'number', req: 1, def: todayD().getFullYear(), half: 1 }, { k: 'rank_text', l: 'O\'rin yoki natija', req: 1, ph: '851-900', half: 1 }, { k: 'score', l: 'Ball (ixtiyoriy)', type: 'number' }, { k: 'note', l: 'Izoh' }],
    submit: v => x.id ? api('PUT', '/api/results/' + x.id, v) : api('POST', '/api/results', v), del: x.id ? () => api('DELETE', '/api/results/' + x.id) : null }),
  indicator: (x = {}) => openForm({ title: x.id ? 'Indikatorni tahrirlash' : 'Yangi indikator', values: x,
    fields: [{ k: 'ranking_id', l: 'Reyting', type: 'select', opts: rOpts(), req: 1 }, { k: 'name', l: 'Indikator', req: 1, half: 1 }, { k: 'weight', l: 'Vazn, % (yo\'q bo\'lsa 0)', type: 'number', req: 1, half: 1 }, { k: 'explain', l: 'Oddiy tilda nima o\'lchanadi', type: 'textarea' }, { k: 'source', l: 'Ma\'lumot manbai' }, { k: 'tip', l: 'Qanday oshirish mumkin', type: 'textarea' }, { k: 'our_score', l: 'Bizning ball (ixtiyoriy)', type: 'number', half: 1 }, { k: 'our_max', l: 'Maksimal ball', type: 'number', half: 1 }, { k: 'sort', l: 'Tartib raqami', type: 'number', def: indOf(x.ranking_id).length }],
    submit: v => x.id ? api('PUT', '/api/indicators/' + x.id, v) : api('POST', '/api/indicators', v), del: x.id ? () => api('DELETE', '/api/indicators/' + x.id) : null }),
  tadbir: () => F.event({ kind: 'Tadbir', status: 'Kutilmoqda' }),
  event: (x = {}) => openForm({ title: x.id ? (isT(x) ? 'Tadbirni tahrirlash' : 'Deadlineni tahrirlash') : (isT(x) ? 'Yangi tadbir' : 'Yangi deadline'), values: x,
    fields: [{ k: 'title', l: 'Nomi', req: 1, ph: 'QS: data submission' }, { k: 'ranking_id', l: 'Reyting', type: 'select', opts: rOpts(), empty: 1 }, { k: 'date', l: 'Sana', type: 'date', req: 1, half: 1 }, { k: 'kind', l: 'Turi', type: 'select', opts: KINDS, half: 1 }, { k: 'status', l: 'Holat', type: 'select', opts: STATUSES }, { k: 'note', l: 'Izoh (tadbir uchun 1-qatorga shahar va joy)', type: 'textarea' }],
    submit: v => x.id ? api('PUT', '/api/events/' + x.id, v) : api('POST', '/api/events', v), del: x.id ? () => api('DELETE', '/api/events/' + x.id) : null }),
  cert: (x = {}) => openForm({ title: x.id ? 'Sertifikatni tahrirlash' : 'Sertifikat yuklash', values: x,
    fields: [{ k: 'file', type: 'file' }, { k: 'title', l: 'Sarlavha', req: 1, ph: 'QS Asia 2027: 250-o\'rin' }, { k: 'ranking_id', l: 'Reyting', type: 'select', opts: rOpts(), empty: 1, half: 1 }, { k: 'year', l: 'Yil', type: 'number', def: todayD().getFullYear(), half: 1 }],
    submit: async (v, file) => {
      if (x.id) { await api('PUT', '/api/certificates/' + x.id, v); if (file) { const fdt = new FormData(); fdt.append('file', file); await api('POST', `/api/certificates/${x.id}/file`, fdt); } return; }
      const fdt = new FormData(); for (const k in v) if (v[k] != null) fdt.append(k, v[k]); if (file) fdt.append('file', file);
      await api('POST', '/api/certificates', fdt);
    }, del: x.id ? () => api('DELETE', '/api/certificates/' + x.id) : null }),
  ngroup: (x = {}) => openForm({ title: x.id ? 'Yo\'nalishni tahrirlash' : 'Yangi yo\'nalish', values: x,
    fields: [{ k: 'year', l: 'Yil', type: 'number', req: 1, def: natYear() || todayD().getFullYear(), half: 1 }, { k: 'name', l: 'Nomi', req: 1, half: 1 }, { k: 'score', l: 'Olingan ball', type: 'number', req: 1, half: 1 }, { k: 'max', l: 'Maksimal ball', type: 'number', req: 1, half: 1 }, { k: 'place', l: 'O\'rin', type: 'number', half: 1 }, { k: 'total', l: 'Jami OTT', type: 'number', def: 38, half: 1 }],
    submit: v => x.id ? api('PUT', '/api/national_groups/' + x.id, v) : api('POST', '/api/national_groups', v), del: x.id ? () => api('DELETE', '/api/national_groups/' + x.id) : null }),
  nfact: (x = {}) => openForm({ title: x.id ? 'Raqamni tahrirlash' : 'Yangi raqam', values: x,
    fields: [{ k: 'year', l: 'Yil', type: 'number', req: 1, def: natYear() || todayD().getFullYear(), half: 1 }, { k: 'sort', l: 'Tartib', type: 'number', def: (D.national_facts || []).length, half: 1 }, { k: 'label', l: 'Nomi', req: 1 }, { k: 'value', l: 'Qiymat', req: 1, ph: '14 401' }, { k: 'note', l: 'Izoh (ixtiyoriy)' }],
    submit: v => x.id ? api('PUT', '/api/national_facts/' + x.id, v) : api('POST', '/api/national_facts', v), del: x.id ? () => api('DELETE', '/api/national_facts/' + x.id) : null }),
  ncrit: (x = {}) => { const gs = [...new Set(D.national_groups.map(g => g.name))]; openForm({ title: x.id ? 'Kriteriyani tahrirlash' : 'Yangi kriteriya', values: x,
    fields: [{ k: 'year', l: 'Yil', type: 'number', req: 1, def: natYear() || todayD().getFullYear(), half: 1 }, gs.length ? { k: 'group_name', l: 'Yo\'nalish', type: 'select', opts: gs, half: 1 } : { k: 'group_name', l: 'Yo\'nalish', req: 1, half: 1 }, { k: 'name', l: 'Kriteriya', req: 1 }, { k: 'score', l: 'Olingan ball', type: 'number', req: 1, half: 1 }, { k: 'max', l: 'Maksimal ball', type: 'number', req: 1, half: 1 }, { k: 'place', l: 'O\'rin', type: 'number', half: 1 }, { k: 'total', l: 'Jami OTT', type: 'number', def: 38, half: 1 }, { k: 'detail', l: 'Raqamlar va izoh (ixtiyoriy)', type: 'textarea' }],
    submit: v => x.id ? api('PUT', '/api/national_criteria/' + x.id, v) : api('POST', '/api/national_criteria', v), del: x.id ? () => api('DELETE', '/api/national_criteria/' + x.id) : null }); },
};
const find = (t, id) => D[t].find(x => x.id === +id);

// ---------- Qidiruv ----------
function search(q) {
  const box = $('#qres'); q = q.trim().toLowerCase();
  if (!q) { box.hidden = true; return; }
  const hit = s => String(s || '').toLowerCase().includes(q);
  const res = [
    ...D.rankings.filter(r => hit(r.name) || hit(r.short) || hit(r.org)).map(r => [`#/r/${r.id}`, r.name, r.type === 'milliy' ? 'Milliy reyting' : 'Xalqaro reyting']),
    ...D.events.filter(e => hit(e.title)).map(e => ['#/kalendar', e.title, 'Deadline · ' + fd(e.date)]),
    ...D.certificates.filter(c => hit(c.title) || hit(c.filename)).map(c => ['#/sertifikatlar', c.title, 'Sertifikat']),
    ...D.indicators.filter(i => hit(i.name)).map(i => [`#/r/${i.ranking_id}`, i.name, 'Indikator · ' + (rk(i.ranking_id)?.short || '')]),
    ...D.national_criteria.filter(k => hit(k.name)).map(k => ['#/milliy', k.name, `Milliy kriteriya · ${k.year}`]),
  ].slice(0, 10);
  box.innerHTML = res.map(r => `<a href="${r[0]}" data-tab="${r[2].startsWith('Indikator') ? 'metodologiya' : ''}">${esc(r[1])}<small>${esc(r[2])}</small></a>`).join('') || '<p class="empty" style="padding:12px">Hech narsa topilmadi</p>';
  box.hidden = false;
}

// ---------- Render ----------
function render() {
  const { a, b } = route();
  const fn = a === 'r' ? () => V.r(b) : V[a] || V[''];
  $('#view').innerHTML = fn();
  nav(); $('#side').classList.remove('on');
  document.title = (a ? ($('#view h1')?.textContent + ' · ') : '') + 'Reyting markazi';
}

document.addEventListener('click', async e => {
  const t = e.target.closest('button,a,em'); if (!t) return; const d = t.dataset;
  if (t.closest('#qres')) { $('#qres').hidden = true; $('#q').value = ''; if (d.tab) UI.rTab = d.tab; return; }
  if (d.gotab) UI.rTab = d.gotab;
  if (d.ef2) UI.evF = d.ef2;
  if (d.open || d.down) { e.preventDefault(); const c = find('certificates', d.open || d.down); try { const u = await Store.fileUrl(c, !!d.down); const a = document.createElement('a'); a.href = u; if (d.down) a.download = c.filename || 'sertifikat'; else { a.target = '_blank'; a.rel = 'noopener'; } document.body.append(a); a.click(); a.remove(); } catch (err) { toast(err.message); } return; }
  if (d.new) { const rid = d.rid ? +d.rid : undefined; F[d.new](rid ? { ranking_id: rid } : {}); return; }
  if (d.rank) return F.ranking(find('rankings', d.rank));
  if (d.rankdel) return F.ranking(find('rankings', d.rankdel));
  if (d.res) return F.result(find('results', d.res));
  if (d.resdel) return confirmBox('Bu natija o\'chiriladi.', () => api('DELETE', '/api/results/' + d.resdel));
  if (d.ind) return F.indicator(find('indicators', d.ind));
  if (d.inddel) return confirmBox('Bu indikator o\'chiriladi.', () => api('DELETE', '/api/indicators/' + d.inddel));
  if (d.ev) return F.event(find('events', d.ev));
  if (d.evdel) return confirmBox('Bu deadline o\'chiriladi.', () => api('DELETE', '/api/events/' + d.evdel));
  if (d.cert) return F.cert(find('certificates', d.cert));
  if (d.certfile) return F.cert(find('certificates', d.certfile));
  if (d.certdel) return confirmBox('Sertifikat va uning fayli o\'chiriladi.', () => api('DELETE', '/api/certificates/' + d.certdel));
  if (d.ng) return F.ngroup(find('national_groups', d.ng));
  if (d.nc) return F.ncrit(find('national_criteria', d.nc));
  if (d.nf) return F.nfact(find('national_facts', d.nf));
  if (d.ncdel) return confirmBox('Bu kriteriya o\'chiriladi.', () => api('DELETE', '/api/national_criteria/' + d.ncdel));
  let ch = true;
  if (d.rtab) UI.rTab = d.rtab;
  else if (d.msel) UI.mSel = +d.msel;
  else if (d.ef !== undefined) UI.evF = d.ef;
  else if (d.cf) UI.cF = d.cf;
  else if (d.ny) UI.natY = +d.ny;
  else if (d.ks) UI.kSort = d.ks;
  else if (d.gs !== undefined) UI.gSel = d.gs || null;
  else if (d.cm) { UI.calM += +d.cm; if (UI.calM < 0) { UI.calM = 11; UI.calY--; } if (UI.calM > 11) { UI.calM = 0; UI.calY++; } }
  else ch = false;
  if (ch) { saveUI(); render(); }
});
document.addEventListener('change', async e => {
  const id = e.target.dataset.evst; if (!id) return;
  try { await api('PUT', '/api/events/' + id, { status: e.target.value }); await refresh('Holat yangilandi'); } catch (err) { toast(err.message); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); $('#qres').hidden = true; } });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
$('#menu').addEventListener('click', () => $('#side').classList.toggle('on'));
$('#q').addEventListener('input', e => search(e.target.value));
document.addEventListener('click', e => { if (!e.target.closest('.search') && !e.target.closest('#qres')) $('#qres').hidden = true; });
addEventListener('hashchange', () => { const { a } = route(); if (a !== 'r') UI.rTab = UI.rTab; render(); window.scrollTo(0, 0); });
$('#logout').addEventListener('click', async () => { await Store.signOut(); location.reload(); });

new MutationObserver(() => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, p = c; while (p = p.previousElementSibling) i += p.colSpan; c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || ''; } }).observe(document.body, { childList: true, subtree: true });

function showLogin(msg) {
  $('#side').hidden = true; document.querySelector('.top').hidden = true;
  $('#view').innerHTML = `<div class="card login"><h1>Reyting markazi</h1><p class="mute">Bo'lim platformasiga kirish</p>${msg ? `<p class="tip">${esc(msg)}</p>` : ''}<form class="form" id="lf"><label>Email<input id="le" type="email" required autocomplete="email"></label><label>Parol<input id="lp" type="password" required minlength="6" autocomplete="current-password"></label><div class="bt"><button class="btn gh" type="button" id="lsu">Ro'yxatdan o'tish</button><button class="btn" type="submit">Kirish</button></div></form><p class="note">Kirish faqat ruxsat berilgan emaillar uchun. Birinchi marta bo'lsa "Ro'yxatdan o'tish" ni bosing.</p></div>`;
  $('#lf').onsubmit = async e => { e.preventDefault(); try { await Store.signIn($('#le').value.trim(), $('#lp').value); location.reload(); } catch (err) { toast(err.message === 'Invalid login credentials' ? 'Email yoki parol noto\'g\'ri' : err.message); } };
  $('#lsu').onclick = async () => { if (!$('#lf').reportValidity()) return; try { const confirm = await Store.signUp($('#le').value.trim(), $('#lp').value); if (confirm) showLogin('Emailingizga tasdiqlash xati yuborildi. Tasdiqlab, keyin kiring.'); else location.reload(); } catch (err) { toast(err.message); } };
}

(async () => {
  const s = await Store.session().catch(() => null);
  if (!s) return showLogin();
  if (!s.member) { showLogin(`${s.email} hali ruxsat ro'yxatida yo'q. Administratorga murojaat qiling.`); $('#lf').insertAdjacentHTML('beforeend', '<button class="btn gh" type="button" id="lo2">Boshqa akkaunt bilan kirish</button>'); $('#lo2').onclick = async () => { await Store.signOut(); location.reload(); }; return; }
  $('#logout').hidden = true;
  if (Store.mode === 'local') document.querySelector('.org small').textContent = 'Lokal rejim: shu brauzerda';
  
  try { await load(); render(); } catch (e) { $('#view').innerHTML = `<div class="card empty">Ma'lumot yuklanmadi: ${esc(e.message)}<br><br>Agar email ruxsat ro'yxatida bo'lmasa, ma'lumotlar ko'rinmaydi.</div>`; }
})();
}
