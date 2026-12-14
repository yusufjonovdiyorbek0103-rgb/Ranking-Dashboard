const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
fs.mkdirSync(path.join(DATA_DIR, 'uploads'), { recursive: true });

const db = new Database(path.join(DATA_DIR, 'platforma.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS rankings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  short TEXT,
  org TEXT,
  type TEXT NOT NULL DEFAULT 'xalqaro' CHECK (type IN ('xalqaro','milliy')),
  color TEXT,
  period TEXT,
  status TEXT DEFAULT 'Qatnashamiz',
  owner TEXT,
  url TEXT,
  notes TEXT
);
CREATE TABLE IF NOT EXISTS results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ranking_id INTEGER NOT NULL REFERENCES rankings(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  rank_text TEXT NOT NULL,
  score REAL,
  note TEXT
);
CREATE TABLE IF NOT EXISTS indicators (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ranking_id INTEGER NOT NULL REFERENCES rankings(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  weight REAL NOT NULL DEFAULT 0,
  explain TEXT,
  source TEXT,
  tip TEXT,
  sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ranking_id INTEGER REFERENCES rankings(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  kind TEXT DEFAULT 'Data submission',
  status TEXT DEFAULT 'Boshlanmagan',
  note TEXT
);
CREATE TABLE IF NOT EXISTS certificates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ranking_id INTEGER REFERENCES rankings(id) ON DELETE SET NULL,
  year INTEGER,
  title TEXT NOT NULL,
  filename TEXT,
  stored TEXT,
  size INTEGER,
  mime TEXT,
  uploaded_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS national_criteria (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  year INTEGER NOT NULL,
  group_name TEXT NOT NULL,
  name TEXT NOT NULL,
  score REAL NOT NULL DEFAULT 0,
  max REAL NOT NULL DEFAULT 0,
  place INTEGER,
  total INTEGER DEFAULT 38,
  sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS national_groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  year INTEGER NOT NULL,
  name TEXT NOT NULL,
  score REAL NOT NULL DEFAULT 0,
  max REAL NOT NULL DEFAULT 0,
  place INTEGER,
  total INTEGER DEFAULT 38,
  sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reminders_sent (
  event_id INTEGER NOT NULL,
  days INTEGER NOT NULL,
  PRIMARY KEY (event_id, days)
);
`);

module.exports = { db, DATA_DIR };
