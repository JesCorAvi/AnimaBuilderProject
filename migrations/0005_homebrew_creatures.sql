-- Criaturas propias (homebrew) vinculadas a campañas del Máster.
-- Compatible con Cloudflare D1 (SQLite).

CREATE TABLE IF NOT EXISTS campaign_creatures (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  owner_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  entry_json TEXT NOT NULL,
  lore_json TEXT,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_campaign_creatures_campaign ON campaign_creatures(campaign_id, updated_at DESC);
