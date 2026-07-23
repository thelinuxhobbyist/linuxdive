-- Curated homepage projects. Popular pathways now derive from pathways.view_count.

CREATE TABLE homepage_featured_projects (
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (project_id)
);

DROP TABLE IF EXISTS homepage_popular_pathways;
