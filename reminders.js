// Deadline eslatmalari: Telegram orqali 30, 14, 7, 3 va 1 kun oldin.
// TELEGRAM_BOT_TOKEN va TELEGRAM_CHAT_ID o'rnatilmagan bo'lsa, hech narsa yuborilmaydi.
const { db } = require('./db');

const STEPS = [30, 14, 7, 3, 1];
const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT = process.env.TELEGRAM_CHAT_ID;

function localToday() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
function daysLeft(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.round((new Date(y, m - 1, d) - localToday()) / 864e5);
}

async function send(text) {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: CHAT, text, parse_mode: 'HTML', disable_web_page_preview: true }),
  });
  if (!r.ok) throw new Error('Telegram: ' + r.status);
}
const esc = s => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

async function check() {
  const rows = db.prepare(`SELECT e.*, r.name AS rname FROM events e LEFT JOIN rankings r ON r.id = e.ranking_id
    WHERE e.status NOT IN ('Yuborildi','Bajarildi')`).all();
  for (const e of rows) {
    const n = daysLeft(e.date);
    const step = STEPS.find(s => n === s);
    if (step === undefined) continue;
    const done = db.prepare('SELECT 1 FROM reminders_sent WHERE event_id=? AND days=?').get(e.id, step);
    if (done) continue;
    try {
      await send(`⏰ <b>${n} kun qoldi</b>\n${esc(e.title)}\n${esc(e.rname || '')} · ${esc(e.date)} · ${esc(e.kind)}\nHolat: ${esc(e.status)}`);
      db.prepare('INSERT OR IGNORE INTO reminders_sent (event_id, days) VALUES (?,?)').run(e.id, step);
    } catch (err) { console.error('Eslatma yuborilmadi:', err.message); }
  }
}

function startReminders() {
  if (!TOKEN || !CHAT) { console.log('Telegram eslatmalari o\'chiq (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID yo\'q).'); return; }
  console.log('Telegram eslatmalari yoqildi.');
  check();
  setInterval(check, 60 * 60 * 1000);
}

module.exports = { startReminders, check };
