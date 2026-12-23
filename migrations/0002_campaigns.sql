-- Sistema de Campañas (Máster y Jugadores) + Recursos/Handouts revelables
-- Compatible con Cloudflare D1 (SQLite) y claves foráneas activas.

CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY,
  master_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  invite_code TEXT UNIQUE NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_campaigns_master ON campaigns(master_user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_campaigns_invite ON campaigns(invite_code);

CREATE TABLE IF NOT EXISTS campaign_members (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  character_id TEXT NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  is_revealed INTEGER NOT NULL DEFAULT 1,
  joined_at TEXT NOT NULL,
  UNIQUE(campaign_id, character_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_members_campaign ON campaign_members(campaign_id, joined_at);
CREATE INDEX IF NOT EXISTS idx_campaign_members_user ON campaign_members(user_id);
CREATE INDEX IF NOT EXISTS idx_campaign_members_character ON campaign_members(character_id);

CREATE TABLE IF NOT EXISTS campaign_handouts (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('note', 'image', 'file')),
  content TEXT NOT NULL DEFAULT '',
  url TEXT,
  is_revealed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_campaign_handouts_campaign ON campaign_handouts(campaign_id, created_at DESC);
