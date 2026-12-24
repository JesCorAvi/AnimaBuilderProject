-- Sistema de Cuadernos con páginas (Tiptap JSON) para Personajes y Campañas compartidas
-- Nota: los cuadernos viven en tablas separadas de `characters` para garantizar que nunca
-- se incluyan en exportaciones `.xlsm`, JSON ni PDF de la ficha.

CREATE TABLE IF NOT EXISTS character_notebook_pages (
  id TEXT PRIMARY KEY,
  character_id TEXT NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content_json TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_char_notebook_pages_char
  ON character_notebook_pages(character_id, sort_order);

CREATE TABLE IF NOT EXISTS campaign_notebooks (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  owner_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  character_id TEXT REFERENCES characters(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_campaign_notebooks_campaign
  ON campaign_notebooks(campaign_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_campaign_notebooks_owner
  ON campaign_notebooks(owner_user_id);

CREATE TABLE IF NOT EXISTS campaign_notebook_pages (
  id TEXT PRIMARY KEY,
  notebook_id TEXT NOT NULL REFERENCES campaign_notebooks(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content_json TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  version INTEGER NOT NULL DEFAULT 1,
  last_edited_by_user_id TEXT,
  last_edited_by_name TEXT,
  editing_user_id TEXT,
  editing_user_name TEXT,
  editing_expires_at TEXT,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_campaign_notebook_pages_nb
  ON campaign_notebook_pages(notebook_id, sort_order);
