import type {
  AdminPathwayDetail,
  AdminPathwaySummary,
  Difficulty,
  Interest,
  PathwayStep,
  PathwayStepWriteInput,
  PathwaySummary,
  PathwayWriteInput,
  Resource,
  ResourceType,
  Skill,
  StepType,
  Technology,
} from "@linuxdive/shared";
import { getPathwayCategories } from "./categories";
import { newId } from "../lib/ids";
import { enrichProjects, toProjectBase } from "./projects";

type PathwayRow = {
  id: string;
  slug: string;
  title: string;
  overview: string;
  difficulty: Difficulty;
  estimated_hours: number;
  why_it_matters: string;
  future_outlook: string;
  published: number;
  sort_order: number;
  updated_at: string;
};

type StepRow = {
  id: string;
  title: string;
  summary: string;
  step_type: StepType;
  position: number;
  skill_id: string | null;
  skill_slug: string | null;
  skill_name: string | null;
  skill_description: string | null;
};

function toAdminSummary(row: PathwayRow): AdminPathwaySummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    overview: row.overview,
    difficulty: row.difficulty,
    estimatedHours: row.estimated_hours,
    published: row.published === 1,
    sortOrder: row.sort_order,
    updatedAt: row.updated_at,
  };
}

function toSummary(row: PathwayRow): PathwaySummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    overview: row.overview,
    difficulty: row.difficulty,
    estimatedHours: row.estimated_hours,
    published: row.published === 1,
  };
}

function toSkill(row: StepRow): Skill | null {
  if (!row.skill_id || !row.skill_slug || !row.skill_name) return null;
  return {
    id: row.skill_id,
    slug: row.skill_slug,
    name: row.skill_name,
    description: row.skill_description ?? "",
  };
}

export async function listAdminPathways(
  db: D1Database,
): Promise<AdminPathwaySummary[]> {
  const { results } = await db
    .prepare(
      `SELECT id, slug, title, overview, difficulty, estimated_hours,
              why_it_matters, future_outlook, published, sort_order, updated_at
       FROM pathways
       ORDER BY sort_order ASC, title ASC`,
    )
    .all<PathwayRow>();

  return (results ?? []).map(toAdminSummary);
}

export async function getAdminPathwayById(
  db: D1Database,
  id: string,
): Promise<AdminPathwayDetail | null> {
  const pathway = await db
    .prepare(
      `SELECT id, slug, title, overview, difficulty, estimated_hours,
              why_it_matters, future_outlook, published, sort_order, updated_at
       FROM pathways
       WHERE id = ?`,
    )
    .bind(id)
    .first<PathwayRow>();

  if (!pathway) return null;

  const [
    stepsResult,
    projectsResult,
    resourcesResult,
    relatedResult,
    techResult,
    interestResult,
  ] = await Promise.all([
    db
      .prepare(
        `SELECT ps.id, ps.title, ps.summary, ps.step_type, ps.position,
                s.id AS skill_id, s.slug AS skill_slug, s.name AS skill_name,
                s.description AS skill_description
         FROM pathway_steps ps
         LEFT JOIN skills s ON s.id = ps.skill_id
         WHERE ps.pathway_id = ?
         ORDER BY ps.position ASC`,
      )
      .bind(pathway.id)
      .all<StepRow>(),
    db
      .prepare(
        `SELECT p.id, p.slug, p.title, p.summary, p.difficulty, p.estimated_hours
         FROM projects p
         INNER JOIN pathway_projects pp ON pp.project_id = p.id
         WHERE pp.pathway_id = ?
         ORDER BY pp.position ASC, p.title ASC`,
      )
      .bind(pathway.id)
      .all<{
        id: string;
        slug: string;
        title: string;
        summary: string;
        difficulty: Difficulty;
        estimated_hours: number | null;
      }>(),
    db
      .prepare(
        `SELECT r.id, r.slug, r.title, r.url, r.resource_type, r.description, r.body
         FROM resources r
         INNER JOIN pathway_resources pr ON pr.resource_id = r.id
         WHERE pr.pathway_id = ?
         ORDER BY pr.position ASC, r.title ASC`,
      )
      .bind(pathway.id)
      .all<{
        id: string;
        slug: string;
        title: string;
        url: string;
        resource_type: ResourceType;
        description: string;
        body: string;
      }>(),
    db
      .prepare(
        `SELECT p.id, p.slug, p.title, p.overview, p.difficulty,
                p.estimated_hours, p.why_it_matters, p.future_outlook,
                p.published, p.sort_order, p.updated_at
         FROM pathways p
         INNER JOIN pathway_related pr ON pr.related_pathway_id = p.id
         WHERE pr.pathway_id = ?
         ORDER BY p.sort_order ASC, p.title ASC`,
      )
      .bind(pathway.id)
      .all<PathwayRow>(),
    db
      .prepare(
        `SELECT t.id, t.slug, t.name
         FROM technologies t
         INNER JOIN pathway_technologies pt ON pt.technology_id = t.id
         WHERE pt.pathway_id = ?
         ORDER BY t.name ASC`,
      )
      .bind(pathway.id)
      .all<{ id: string; slug: string; name: string }>(),
    db
      .prepare(
        `SELECT i.id, i.slug, i.name, i.description
         FROM interests i
         INNER JOIN pathway_interests pi ON pi.interest_id = i.id
         WHERE pi.pathway_id = ?
         ORDER BY i.sort_order ASC, i.name ASC`,
      )
      .bind(pathway.id)
      .all<{ id: string; slug: string; name: string; description: string }>(),
  ]);

  const steps: PathwayStep[] = (stepsResult.results ?? []).map((step) => ({
    id: step.id,
    title: step.title,
    summary: step.summary,
    stepType: step.step_type,
    position: step.position,
    skill: toSkill(step),
  }));

  const projects = await enrichProjects(
    db,
    (projectsResult.results ?? []).map(toProjectBase),
  );

  const resources: Resource[] = (resourcesResult.results ?? []).map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    url: r.url,
    resourceType: r.resource_type,
    description: r.description,
    body: r.body ?? "",
  }));

  const technologies: Technology[] = (techResult.results ?? []).map((t) => ({
    id: t.id,
    slug: t.slug,
    name: t.name,
  }));

  const interests: Interest[] = (interestResult.results ?? []).map((i) => ({
    id: i.id,
    slug: i.slug,
    name: i.name,
    description: i.description,
  }));

  const categories = await getPathwayCategories(db, pathway.id);

  return {
    ...toAdminSummary(pathway),
    whyItMatters: pathway.why_it_matters,
    futureOutlook: pathway.future_outlook,
    steps,
    projects,
    resources,
    relatedPathways: (relatedResult.results ?? []).map(toSummary),
    technologies,
    interests,
    categories,
  };
}

export async function createPathway(
  db: D1Database,
  input: PathwayWriteInput,
): Promise<AdminPathwayDetail> {
  const id = newId("path");
  await db
    .prepare(
      `INSERT INTO pathways (
         id, slug, title, overview, difficulty, estimated_hours,
         why_it_matters, future_outlook, published, sort_order
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      input.slug,
      input.title,
      input.overview,
      input.difficulty,
      input.estimatedHours,
      input.whyItMatters,
      input.futureOutlook,
      input.published ? 1 : 0,
      input.sortOrder,
    )
    .run();

  const created = await getAdminPathwayById(db, id);
  if (!created) throw new Error("Failed to create pathway");
  return created;
}

export async function updatePathway(
  db: D1Database,
  id: string,
  input: PathwayWriteInput,
): Promise<AdminPathwayDetail | null> {
  const result = await db
    .prepare(
      `UPDATE pathways
       SET slug = ?, title = ?, overview = ?, difficulty = ?, estimated_hours = ?,
           why_it_matters = ?, future_outlook = ?, published = ?, sort_order = ?,
           updated_at = datetime('now')
       WHERE id = ?`,
    )
    .bind(
      input.slug,
      input.title,
      input.overview,
      input.difficulty,
      input.estimatedHours,
      input.whyItMatters,
      input.futureOutlook,
      input.published ? 1 : 0,
      input.sortOrder,
      id,
    )
    .run();

  if (!result.meta.changes) return null;
  return getAdminPathwayById(db, id);
}

export async function deletePathway(db: D1Database, id: string): Promise<boolean> {
  const result = await db.prepare(`DELETE FROM pathways WHERE id = ?`).bind(id).run();
  return (result.meta.changes ?? 0) > 0;
}

export async function replacePathwaySteps(
  db: D1Database,
  pathwayId: string,
  steps: PathwayStepWriteInput[],
): Promise<void> {
  const exists = await db
    .prepare(`SELECT id FROM pathways WHERE id = ?`)
    .bind(pathwayId)
    .first<{ id: string }>();
  if (!exists) throw new Error("Pathway not found");

  await db
    .prepare(`DELETE FROM pathway_steps WHERE pathway_id = ?`)
    .bind(pathwayId)
    .run();

  for (const [index, step] of steps.entries()) {
    const id = step.id?.trim() || newId("step");
    await db
      .prepare(
        `INSERT INTO pathway_steps (
           id, pathway_id, skill_id, title, summary, step_type, position
         ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        id,
        pathwayId,
        step.skillId,
        step.title,
        step.summary,
        step.stepType,
        step.position || index + 1,
      )
      .run();
  }

  await db
    .prepare(`UPDATE pathways SET updated_at = datetime('now') WHERE id = ?`)
    .bind(pathwayId)
    .run();
}

async function replaceOrderedLinks(
  db: D1Database,
  pathwayId: string,
  table: string,
  column: string,
  ids: string[],
): Promise<void> {
  const exists = await db
    .prepare(`SELECT id FROM pathways WHERE id = ?`)
    .bind(pathwayId)
    .first<{ id: string }>();
  if (!exists) throw new Error("Pathway not found");

  await db.prepare(`DELETE FROM ${table} WHERE pathway_id = ?`).bind(pathwayId).run();

  for (const [index, id] of ids.entries()) {
    await db
      .prepare(
        `INSERT INTO ${table} (pathway_id, ${column}, position) VALUES (?, ?, ?)`,
      )
      .bind(pathwayId, id, index + 1)
      .run();
  }

  await db
    .prepare(`UPDATE pathways SET updated_at = datetime('now') WHERE id = ?`)
    .bind(pathwayId)
    .run();
}

export async function replacePathwayProjects(
  db: D1Database,
  pathwayId: string,
  projectIds: string[],
): Promise<void> {
  await replaceOrderedLinks(
    db,
    pathwayId,
    "pathway_projects",
    "project_id",
    projectIds,
  );
}

export async function replacePathwayResources(
  db: D1Database,
  pathwayId: string,
  resourceIds: string[],
): Promise<void> {
  await replaceOrderedLinks(
    db,
    pathwayId,
    "pathway_resources",
    "resource_id",
    resourceIds,
  );
}

export async function replacePathwayTechnologies(
  db: D1Database,
  pathwayId: string,
  technologyIds: string[],
): Promise<void> {
  const exists = await db
    .prepare(`SELECT id FROM pathways WHERE id = ?`)
    .bind(pathwayId)
    .first<{ id: string }>();
  if (!exists) throw new Error("Pathway not found");

  await db
    .prepare(`DELETE FROM pathway_technologies WHERE pathway_id = ?`)
    .bind(pathwayId)
    .run();

  for (const id of technologyIds) {
    await db
      .prepare(
        `INSERT INTO pathway_technologies (pathway_id, technology_id) VALUES (?, ?)`,
      )
      .bind(pathwayId, id)
      .run();
  }

  await db
    .prepare(`UPDATE pathways SET updated_at = datetime('now') WHERE id = ?`)
    .bind(pathwayId)
    .run();
}

export async function replacePathwayInterests(
  db: D1Database,
  pathwayId: string,
  interestIds: string[],
): Promise<void> {
  const exists = await db
    .prepare(`SELECT id FROM pathways WHERE id = ?`)
    .bind(pathwayId)
    .first<{ id: string }>();
  if (!exists) throw new Error("Pathway not found");

  await db
    .prepare(`DELETE FROM pathway_interests WHERE pathway_id = ?`)
    .bind(pathwayId)
    .run();

  for (const id of interestIds) {
    await db
      .prepare(
        `INSERT INTO pathway_interests (pathway_id, interest_id) VALUES (?, ?)`,
      )
      .bind(pathwayId, id)
      .run();
  }

  await db
    .prepare(`UPDATE pathways SET updated_at = datetime('now') WHERE id = ?`)
    .bind(pathwayId)
    .run();
}

export async function replacePathwayRelated(
  db: D1Database,
  pathwayId: string,
  relatedPathwayIds: string[],
): Promise<void> {
  const exists = await db
    .prepare(`SELECT id FROM pathways WHERE id = ?`)
    .bind(pathwayId)
    .first<{ id: string }>();
  if (!exists) throw new Error("Pathway not found");

  await db
    .prepare(`DELETE FROM pathway_related WHERE pathway_id = ?`)
    .bind(pathwayId)
    .run();

  for (const relatedId of relatedPathwayIds) {
    if (relatedId === pathwayId) continue;
    await db
      .prepare(
        `INSERT INTO pathway_related (pathway_id, related_pathway_id) VALUES (?, ?)`,
      )
      .bind(pathwayId, relatedId)
      .run();
  }

  await db
    .prepare(`UPDATE pathways SET updated_at = datetime('now') WHERE id = ?`)
    .bind(pathwayId)
    .run();
}
