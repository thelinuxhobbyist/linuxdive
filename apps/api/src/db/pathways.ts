import type {
  Difficulty,
  PathwayDetail,
  PathwayStep,
  PathwaySummary,
  Resource,
  ResourceType,
  Skill,
  StepType,
  Technology,
} from "@linuxdive/shared";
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

type ResourceRow = {
  id: string;
  slug: string;
  title: string;
  url: string;
  resource_type: ResourceType;
  description: string;
  body: string;
};

type ProjectRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  difficulty: Difficulty;
  estimated_hours: number | null;
};

type TechnologyRow = {
  id: string;
  slug: string;
  name: string;
};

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

function toResource(row: ResourceRow): Resource {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    url: row.url,
    resourceType: row.resource_type,
    description: row.description,
    body: row.body ?? "",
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

export async function listPublishedPathways(
  db: D1Database,
): Promise<PathwaySummary[]> {
  const { results } = await db
    .prepare(
      `SELECT id, slug, title, overview, difficulty, estimated_hours,
              why_it_matters, future_outlook, published
       FROM pathways
       WHERE published = 1
       ORDER BY sort_order ASC, title ASC`,
    )
    .all<PathwayRow>();

  return (results ?? []).map(toSummary);
}

export async function incrementPathwayViewCount(
  db: D1Database,
  pathwayId: string,
): Promise<void> {
  await db
    .prepare(
      `UPDATE pathways
       SET view_count = view_count + 1
       WHERE id = ? AND published = 1`,
    )
    .bind(pathwayId)
    .run();
}

export async function getPathwayBySlug(
  db: D1Database,
  slug: string,
): Promise<PathwayDetail | null> {
  const pathway = await db
    .prepare(
      `SELECT id, slug, title, overview, difficulty, estimated_hours,
              why_it_matters, future_outlook, published
       FROM pathways
       WHERE slug = ? AND published = 1`,
    )
    .bind(slug)
    .first<PathwayRow>();

  if (!pathway) return null;

  // Count public views for homepage popular ranking.
  await incrementPathwayViewCount(db, pathway.id);

  const [stepsResult, projectsResult, resourcesResult, relatedResult, techResult] =
    await Promise.all([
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
        .all<ProjectRow>(),
      db
        .prepare(
          `SELECT r.id, r.slug, r.title, r.url, r.resource_type, r.description, r.body
           FROM resources r
           INNER JOIN pathway_resources pr ON pr.resource_id = r.id
           WHERE pr.pathway_id = ?
           ORDER BY pr.position ASC, r.title ASC`,
        )
        .bind(pathway.id)
        .all<ResourceRow>(),
      db
        .prepare(
          `SELECT p.id, p.slug, p.title, p.overview, p.difficulty,
                  p.estimated_hours, p.why_it_matters, p.future_outlook, p.published
           FROM pathways p
           INNER JOIN pathway_related pr ON pr.related_pathway_id = p.id
           WHERE pr.pathway_id = ? AND p.published = 1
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
        .all<TechnologyRow>(),
    ]);

  const mappedSteps: PathwayStep[] = (stepsResult.results ?? []).map((step) => ({
    id: step.id,
    title: step.title,
    summary: step.summary,
    stepType: step.step_type,
    position: step.position,
    skill: toSkill(step),
  }));

  const technologies: Technology[] = (techResult.results ?? []).map((t) => ({
    id: t.id,
    slug: t.slug,
    name: t.name,
  }));

  const projects = await enrichProjects(
    db,
    (projectsResult.results ?? []).map(toProjectBase),
  );

  return {
    ...toSummary(pathway),
    whyItMatters: pathway.why_it_matters,
    futureOutlook: pathway.future_outlook,
    steps: mappedSteps,
    projects,
    resources: (resourcesResult.results ?? []).map(toResource),
    relatedPathways: (relatedResult.results ?? []).map(toSummary),
    technologies,
  };
}
