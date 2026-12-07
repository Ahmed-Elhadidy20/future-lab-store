-- Future Lab store schema (rebuilt 2026-12-06 from the live API shapes).
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  cat TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL DEFAULT '',
  brand TEXT DEFAULT '',
  price INTEGER NOT NULL DEFAULT 0,
  unit TEXT DEFAULT 'للقطعة',
  "desc" TEXT DEFAULT '',
  specs TEXT DEFAULT '[]',
  img TEXT DEFAULT '',
  img_note TEXT DEFAULT '',
  stock INTEGER DEFAULT 1,
  from_flag INTEGER DEFAULT 0,
  hidden INTEGER DEFAULT 0,
  sort INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  icon TEXT DEFAULT '📦',
  sort INTEGER DEFAULT 0,
  hidden INTEGER DEFAULT 0,
  locked INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS bundles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  cam_type TEXT DEFAULT '',
  cam_count INTEGER DEFAULT 0,
  camera_slug TEXT DEFAULT '',
  recorder_slug TEXT DEFAULT '',
  power_slug TEXT DEFAULT '',
  cable_qty INTEGER DEFAULT 0,
  hdd_slug TEXT DEFAULT '',
  hdd_qty INTEGER DEFAULT 0,
  bnc_qty INTEGER DEFAULT 0,
  dc_qty INTEGER DEFAULT 0,
  box_qty INTEGER DEFAULT 0,
  hidden INTEGER DEFAULT 0,
  sort INTEGER DEFAULT 0,
  note TEXT DEFAULT ''
);
CREATE TABLE IF NOT EXISTS uploads (
  key TEXT PRIMARY KEY,
  mime TEXT,
  data TEXT,
  created_at INTEGER
);
