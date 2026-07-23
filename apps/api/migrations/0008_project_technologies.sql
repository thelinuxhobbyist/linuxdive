-- Technologies practised by a project (alongside existing project_skills).

CREATE TABLE project_technologies (
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  technology_id TEXT NOT NULL REFERENCES technologies(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, technology_id)
);

CREATE INDEX project_technologies_technology_id_idx
  ON project_technologies(technology_id);
