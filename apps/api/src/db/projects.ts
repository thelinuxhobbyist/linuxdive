import type {
  Difficulty,
  Project,
  Skill,
  Technology,
} from "@linuxdive/shared";

type ProjectRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  difficulty: Difficulty;
  estimated_hours: number | null;
};

export function toProjectBase(row: ProjectRow): Omit<Project, "skills" | "technologies"> {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    difficulty: row.difficulty,
    estimatedHours: row.estimated_hours,
  };
}

/** Attach skills and technologies to project rows (preserves input order). */
export async function enrichProjects(
  db: D1Database,
  bases: Omit<Project, "skills" | "technologies">[],
): Promise<Project[]> {
  if (bases.length === 0) return [];

  const ids = bases.map((item) => item.id);
  const placeholders = ids.map(() => "?").join(", ");

  const [skillsResult, techResult] = await Promise.all([
    db
      .prepare(
        `SELECT ps.project_id, s.id, s.slug, s.name, s.description
         FROM project_skills ps
         INNER JOIN skills s ON s.id = ps.skill_id
         WHERE ps.project_id IN (${placeholders})
         ORDER BY s.name ASC`,
      )
      .bind(...ids)
      .all<{
        project_id: string;
        id: string;
        slug: string;
        name: string;
        description: string;
      }>(),
    db
      .prepare(
        `SELECT pt.project_id, t.id, t.slug, t.name
         FROM project_technologies pt
         INNER JOIN technologies t ON t.id = pt.technology_id
         WHERE pt.project_id IN (${placeholders})
         ORDER BY t.name ASC`,
      )
      .bind(...ids)
      .all<{
        project_id: string;
        id: string;
        slug: string;
        name: string;
      }>(),
  ]);

  const skillsByProject = new Map<string, Skill[]>();
  for (const row of skillsResult.results ?? []) {
    const list = skillsByProject.get(row.project_id) ?? [];
    list.push({
      id: row.id,
      slug: row.slug,
      name: row.name,
      description: row.description,
    });
    skillsByProject.set(row.project_id, list);
  }

  const techsByProject = new Map<string, Technology[]>();
  for (const row of techResult.results ?? []) {
    const list = techsByProject.get(row.project_id) ?? [];
    list.push({ id: row.id, slug: row.slug, name: row.name });
    techsByProject.set(row.project_id, list);
  }

  return bases.map((project) => ({
    ...project,
    skills: skillsByProject.get(project.id) ?? [],
    technologies: techsByProject.get(project.id) ?? [],
  }));
}

export async function replaceProjectSkills(
  db: D1Database,
  projectId: string,
  skillIds: string[],
): Promise<void> {
  await db
    .prepare(`DELETE FROM project_skills WHERE project_id = ?`)
    .bind(projectId)
    .run();
  for (const skillId of skillIds) {
    await db
      .prepare(
        `INSERT INTO project_skills (project_id, skill_id) VALUES (?, ?)`,
      )
      .bind(projectId, skillId)
      .run();
  }
}

export async function replaceProjectTechnologies(
  db: D1Database,
  projectId: string,
  technologyIds: string[],
): Promise<void> {
  await db
    .prepare(`DELETE FROM project_technologies WHERE project_id = ?`)
    .bind(projectId)
    .run();
  for (const technologyId of technologyIds) {
    await db
      .prepare(
        `INSERT INTO project_technologies (project_id, technology_id) VALUES (?, ?)`,
      )
      .bind(projectId, technologyId)
      .run();
  }
}
