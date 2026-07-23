-- Public learner accounts (separate from CMS admins) and synced pathway progress.

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE user_pathway_progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pathway_id TEXT NOT NULL REFERENCES pathways(id) ON DELETE CASCADE,
  completed_step_ids TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, pathway_id)
);

CREATE INDEX user_pathway_progress_pathway_id_idx
  ON user_pathway_progress(pathway_id);
