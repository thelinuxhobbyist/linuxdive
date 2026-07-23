import type {
  Difficulty,
  Interest,
  InterestWriteInput,
  Project,
  ProjectWriteInput,
  Resource,
  ResourceType,
  ResourceWriteInput,
  Skill,
  SkillWriteInput,
  Technology,
  TechnologyWriteInput,
} from "@linuxdive/shared";
import { newId } from "../lib/ids";
import {
  enrichProjects,
  replaceProjectSkills,
  replaceProjectTechnologies,
  toProjectBase,
} from "./projects";

export async function listAllSkills(db: D1Database): Promise<Skill[]> {
  const { results } = await db
    .prepare(
      `SELECT id, slug, name, description FROM skills ORDER BY name ASC`,
    )
    .all<{ id: string; slug: string; name: string; description: string }>();
  return (results ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
  }));
}

export async function createSkill(
  db: D1Database,
  input: SkillWriteInput,
): Promise<Skill> {
  const id = newId("skill");
  await db
    .prepare(
      `INSERT INTO skills (id, slug, name, description) VALUES (?, ?, ?, ?)`,
    )
    .bind(id, input.slug, input.name, input.description)
    .run();
  return { id, ...input };
}

export async function updateSkill(
  db: D1Database,
  id: string,
  input: SkillWriteInput,
): Promise<Skill | null> {
  const result = await db
    .prepare(
      `UPDATE skills SET slug = ?, name = ?, description = ? WHERE id = ?`,
    )
    .bind(input.slug, input.name, input.description, id)
    .run();
  if (!result.meta.changes) return null;
  return { id, ...input };
}

export async function deleteSkill(db: D1Database, id: string): Promise<boolean> {
  const result = await db.prepare(`DELETE FROM skills WHERE id = ?`).bind(id).run();
  return (result.meta.changes ?? 0) > 0;
}

export async function listAllTechnologies(db: D1Database): Promise<Technology[]> {
  const { results } = await db
    .prepare(`SELECT id, slug, name FROM technologies ORDER BY name ASC`)
    .all<{ id: string; slug: string; name: string }>();
  return (results ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
  }));
}

export async function createTechnology(
  db: D1Database,
  input: TechnologyWriteInput,
): Promise<Technology> {
  const id = newId("tech");
  await db
    .prepare(`INSERT INTO technologies (id, slug, name) VALUES (?, ?, ?)`)
    .bind(id, input.slug, input.name)
    .run();
  return { id, ...input };
}

export async function updateTechnology(
  db: D1Database,
  id: string,
  input: TechnologyWriteInput,
): Promise<Technology | null> {
  const result = await db
    .prepare(`UPDATE technologies SET slug = ?, name = ? WHERE id = ?`)
    .bind(input.slug, input.name, id)
    .run();
  if (!result.meta.changes) return null;
  return { id, ...input };
}

export async function deleteTechnology(
  db: D1Database,
  id: string,
): Promise<boolean> {
  const result = await db
    .prepare(`DELETE FROM technologies WHERE id = ?`)
    .bind(id)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

export async function listAllProjects(db: D1Database): Promise<Project[]> {
  const { results } = await db
    .prepare(
      `SELECT id, slug, title, summary, difficulty, estimated_hours
       FROM projects
       ORDER BY title ASC`,
    )
    .all<{
      id: string;
      slug: string;
      title: string;
      summary: string;
      difficulty: Difficulty;
      estimated_hours: number | null;
    }>();
  return enrichProjects(db, (results ?? []).map(toProjectBase));
}

export async function createProject(
  db: D1Database,
  input: ProjectWriteInput,
): Promise<Project> {
  const id = newId("proj");
  await db
    .prepare(
      `INSERT INTO projects (id, slug, title, summary, difficulty, estimated_hours)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      input.slug,
      input.title,
      input.summary,
      input.difficulty,
      input.estimatedHours,
    )
    .run();
  await replaceProjectSkills(db, id, input.skillIds ?? []);
  await replaceProjectTechnologies(db, id, input.technologyIds ?? []);
  const [project] = await enrichProjects(db, [
    {
      id,
      slug: input.slug,
      title: input.title,
      summary: input.summary,
      difficulty: input.difficulty,
      estimatedHours: input.estimatedHours,
    },
  ]);
  return project!;
}

export async function updateProject(
  db: D1Database,
  id: string,
  input: ProjectWriteInput,
): Promise<Project | null> {
  const result = await db
    .prepare(
      `UPDATE projects
       SET slug = ?, title = ?, summary = ?, difficulty = ?, estimated_hours = ?
       WHERE id = ?`,
    )
    .bind(
      input.slug,
      input.title,
      input.summary,
      input.difficulty,
      input.estimatedHours,
      id,
    )
    .run();
  if (!result.meta.changes) return null;
  if (input.skillIds) {
    await replaceProjectSkills(db, id, input.skillIds);
  }
  if (input.technologyIds) {
    await replaceProjectTechnologies(db, id, input.technologyIds);
  }
  const [project] = await enrichProjects(db, [
    {
      id,
      slug: input.slug,
      title: input.title,
      summary: input.summary,
      difficulty: input.difficulty,
      estimatedHours: input.estimatedHours,
    },
  ]);
  return project ?? null;
}

export async function deleteProject(
  db: D1Database,
  id: string,
): Promise<boolean> {
  const result = await db
    .prepare(`DELETE FROM projects WHERE id = ?`)
    .bind(id)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

export async function listAllResources(db: D1Database): Promise<Resource[]> {
  const { results } = await db
    .prepare(
      `SELECT id, slug, title, url, resource_type, description, body
       FROM resources
       ORDER BY title ASC`,
    )
    .all<{
      id: string;
      slug: string;
      title: string;
      url: string;
      resource_type: ResourceType;
      description: string;
      body: string;
    }>();
  return (results ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    url: row.url,
    resourceType: row.resource_type,
    description: row.description,
    body: row.body ?? "",
  }));
}

export async function createResource(
  db: D1Database,
  input: ResourceWriteInput,
): Promise<Resource> {
  const id = newId("res");
  await db
    .prepare(
      `INSERT INTO resources (id, slug, title, url, resource_type, description, body)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      input.slug,
      input.title,
      input.url,
      input.resourceType,
      input.description,
      input.body,
    )
    .run();
  return { id, ...input };
}

export async function updateResource(
  db: D1Database,
  id: string,
  input: ResourceWriteInput,
): Promise<Resource | null> {
  const result = await db
    .prepare(
      `UPDATE resources
       SET slug = ?, title = ?, url = ?, resource_type = ?, description = ?, body = ?
       WHERE id = ?`,
    )
    .bind(
      input.slug,
      input.title,
      input.url,
      input.resourceType,
      input.description,
      input.body,
      id,
    )
    .run();
  if (!result.meta.changes) return null;
  return { id, ...input };
}

export async function deleteResource(
  db: D1Database,
  id: string,
): Promise<boolean> {
  const result = await db
    .prepare(`DELETE FROM resources WHERE id = ?`)
    .bind(id)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

export async function listAllInterests(db: D1Database): Promise<Interest[]> {
  const { results } = await db
    .prepare(
      `SELECT id, slug, name, description
       FROM interests
       ORDER BY sort_order ASC, name ASC`,
    )
    .all<{ id: string; slug: string; name: string; description: string }>();
  return (results ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
  }));
}

export async function createInterest(
  db: D1Database,
  input: InterestWriteInput,
): Promise<Interest> {
  const id = newId("int");
  await db
    .prepare(
      `INSERT INTO interests (id, slug, name, description, sort_order)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .bind(id, input.slug, input.name, input.description, input.sortOrder)
    .run();
  return {
    id,
    slug: input.slug,
    name: input.name,
    description: input.description,
  };
}

export async function updateInterest(
  db: D1Database,
  id: string,
  input: InterestWriteInput,
): Promise<Interest | null> {
  const result = await db
    .prepare(
      `UPDATE interests
       SET slug = ?, name = ?, description = ?, sort_order = ?
       WHERE id = ?`,
    )
    .bind(input.slug, input.name, input.description, input.sortOrder, id)
    .run();
  if (!result.meta.changes) return null;
  return {
    id,
    slug: input.slug,
    name: input.name,
    description: input.description,
  };
}

export async function deleteInterest(
  db: D1Database,
  id: string,
): Promise<boolean> {
  const result = await db
    .prepare(`DELETE FROM interests WHERE id = ?`)
    .bind(id)
    .run();
  return (result.meta.changes ?? 0) > 0;
}
