-- Visibilidad configurable por el creador del cuaderno de campaña:
--   'private'  -> solo el creador y el Máster
--   'selected' -> el creador, el Máster y los usuarios elegidos en campaign_notebook_shares
--   'public'   -> todos los participantes de la campaña y el Máster

ALTER TABLE campaign_notebooks
  ADD COLUMN visibility TEXT NOT NULL DEFAULT 'private'
  CHECK (visibility IN ('private', 'selected', 'public'));

CREATE TABLE IF NOT EXISTS campaign_notebook_shares (
  notebook_id TEXT NOT NULL REFERENCES campaign_notebooks(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  PRIMARY KEY (notebook_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_notebook_shares_user
  ON campaign_notebook_shares(user_id);
