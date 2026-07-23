-- Interests catalog for onboarding recommendations

CREATE TABLE interests (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE pathway_interests (
  pathway_id TEXT NOT NULL REFERENCES pathways(id) ON DELETE CASCADE,
  interest_id TEXT NOT NULL REFERENCES interests(id) ON DELETE CASCADE,
  PRIMARY KEY (pathway_id, interest_id)
);

CREATE INDEX pathway_interests_interest_id_idx ON pathway_interests(interest_id);
