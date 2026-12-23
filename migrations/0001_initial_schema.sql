-- Esquema relacional pragmático para Cloudflare D1 (SQLite)
-- Optimizado para D1 Free (100k escrituras de fila/día, máx. 100 parámetros por sentencia).

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  google_sub TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS characters (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  race TEXT NOT NULL,
  category TEXT NOT NULL,
  level INTEGER NOT NULL,
  gnosis INTEGER NOT NULL,
  portrait_url TEXT,
  -- Estado vivo de Modo Partida (actualizable en 1 sola fila)
  current_hp INTEGER,
  current_fatigue INTEGER,
  current_ki INTEGER,
  current_zeon INTEGER,
  current_cv INTEGER,
  -- Compartición pública solo lectura
  is_public INTEGER NOT NULL DEFAULT 0,
  share_id TEXT UNIQUE,
  -- Control
  schema_version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_characters_user_updated ON characters(user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_characters_share_id ON characters(share_id);

CREATE TABLE IF NOT EXISTS character_advantages (
  id TEXT PRIMARY KEY,
  character_id TEXT NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('ventaja', 'desventaja', 'legado')),
  name TEXT NOT NULL,
  cost REAL,
  detail_json TEXT
);

CREATE INDEX IF NOT EXISTS idx_character_advantages_char ON character_advantages(character_id, sort_order);

CREATE TABLE IF NOT EXISTS character_equipment (
  id TEXT PRIMARY KEY,
  character_id TEXT NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('arma', 'armadura', 'yelmo', 'municion', 'objeto')),
  name TEXT NOT NULL,
  equipped INTEGER NOT NULL DEFAULT 0,
  detail_json TEXT
);

CREATE INDEX IF NOT EXISTS idx_character_equipment_char ON character_equipment(character_id, sort_order);

CREATE TABLE IF NOT EXISTS character_spells (
  id TEXT PRIMARY KEY,
  character_id TEXT NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL,
  path TEXT NOT NULL,
  level INTEGER,
  name TEXT NOT NULL,
  detail_json TEXT
);

CREATE INDEX IF NOT EXISTS idx_character_spells_char ON character_spells(character_id, sort_order);

CREATE TABLE IF NOT EXISTS character_ki_techniques (
  id TEXT PRIMARY KEY,
  character_id TEXT NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL,
  name TEXT NOT NULL,
  level INTEGER NOT NULL,
  cm_cost INTEGER,
  school TEXT,
  detail_json TEXT
);

CREATE INDEX IF NOT EXISTS idx_character_ki_techniques_char ON character_ki_techniques(character_id, sort_order);

-- Relación 1:1 con bloques JSON densos por dominio para 0 % pérdida de campos respecto al Excel
CREATE TABLE IF NOT EXISTS character_subsystems (
  character_id TEXT PRIMARY KEY REFERENCES characters(id) ON DELETE CASCADE,
  identity_json TEXT NOT NULL,
  stats_json TEXT NOT NULL,
  development_json TEXT NOT NULL,
  combat_json TEXT NOT NULL,
  ki_json TEXT NOT NULL,
  magic_json TEXT NOT NULL,
  psychic_json TEXT NOT NULL,
  elan_json TEXT NOT NULL,
  customization_json TEXT NOT NULL,
  notes_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
