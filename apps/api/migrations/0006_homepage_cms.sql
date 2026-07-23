-- Categories, homepage curation, and editable site copy / footer links.

CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1 CHECK (published IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE pathway_categories (
  pathway_id TEXT NOT NULL REFERENCES pathways(id) ON DELETE CASCADE,
  category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  PRIMARY KEY (pathway_id, category_id)
);

CREATE INDEX pathway_categories_category_id_idx ON pathway_categories(category_id);

CREATE TABLE site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE homepage_featured_pathways (
  pathway_id TEXT NOT NULL REFERENCES pathways(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (pathway_id)
);

CREATE TABLE homepage_popular_pathways (
  pathway_id TEXT NOT NULL REFERENCES pathways(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (pathway_id)
);

CREATE TABLE footer_links (
  id TEXT PRIMARY KEY,
  column_key TEXT NOT NULL CHECK (column_key IN ('explore', 'learn', 'about')),
  label TEXT NOT NULL,
  href TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX footer_links_column_idx ON footer_links(column_key, position);

-- Pathway view counter for future popular ranking (manual curation used for now).
ALTER TABLE pathways ADD COLUMN view_count INTEGER NOT NULL DEFAULT 0;
