import type {
  Difficulty,
  PathwayStepWriteInput,
  PathwayWriteInput,
  StepType,
} from "@linuxdive/shared";
import { Hono } from "hono";
import {
  createPathway,
  deletePathway,
  getAdminPathwayById,
  listAdminPathways,
  replacePathwayInterests,
  replacePathwayProjects,
  replacePathwayRelated,
  replacePathwayResources,
  replacePathwaySteps,
  replacePathwayTechnologies,
  updatePathway,
} from "../../db/admin-pathways";
import { replacePathwayCategories } from "../../db/categories";
import type { AdminVariables, Env } from "../../env";
import { slugify } from "../../lib/ids";
import { requireAdmin, requirePasswordReady } from "../../middleware/admin";

const DIFFICULTIES = new Set<Difficulty>([
  "beginner",
  "intermediate",
  "advanced",
]);
const STEP_TYPES = new Set<StepType>(["skill", "milestone"]);

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function parsePathwayWrite(body: unknown): PathwayWriteInput | null {
  if (!body || typeof body !== "object") return null;
  const r = body as Record<string, unknown>;

  const title = typeof r.title === "string" ? r.title.trim() : "";
  const slugRaw = typeof r.slug === "string" ? r.slug.trim() : "";
  const slug = slugify(slugRaw || title);
  const overview = typeof r.overview === "string" ? r.overview.trim() : "";
  const difficulty = r.difficulty;
  const estimatedHours = Number(r.estimatedHours);
  const whyItMatters =
    typeof r.whyItMatters === "string" ? r.whyItMatters.trim() : "";
  const futureOutlook =
    typeof r.futureOutlook === "string" ? r.futureOutlook.trim() : "";
  const published = Boolean(r.published);
  const sortOrder = Number(r.sortOrder ?? 0);

  if (
    !title ||
    !slug ||
    !overview ||
    typeof difficulty !== "string" ||
    !DIFFICULTIES.has(difficulty as Difficulty) ||
    !Number.isFinite(estimatedHours) ||
    estimatedHours < 0 ||
    !whyItMatters ||
    !futureOutlook ||
    !Number.isFinite(sortOrder)
  ) {
    return null;
  }

  return {
    title,
    slug,
    overview,
    difficulty: difficulty as Difficulty,
    estimatedHours: Math.round(estimatedHours),
    whyItMatters,
    futureOutlook,
    published,
    sortOrder: Math.round(sortOrder),
  };
}

function parseSteps(body: unknown): PathwayStepWriteInput[] | null {
  if (!body || typeof body !== "object") return null;
  const steps = (body as { steps?: unknown }).steps;
  if (!Array.isArray(steps)) return null;

  const parsed: PathwayStepWriteInput[] = [];
  for (const [index, item] of steps.entries()) {
    if (!item || typeof item !== "object") return null;
    const r = item as Record<string, unknown>;
    const title = typeof r.title === "string" ? r.title.trim() : "";
    const summary = typeof r.summary === "string" ? r.summary.trim() : "";
    const stepType = r.stepType;
    const skillId =
      r.skillId === null
        ? null
        : typeof r.skillId === "string"
          ? r.skillId
          : null;
    const position = Number(r.position ?? index + 1);
    const id = typeof r.id === "string" && r.id.trim() ? r.id.trim() : undefined;

    if (
      !title ||
      typeof stepType !== "string" ||
      !STEP_TYPES.has(stepType as StepType) ||
      !Number.isFinite(position)
    ) {
      return null;
    }

    parsed.push({
      id,
      title,
      summary,
      stepType: stepType as StepType,
      skillId,
      position: Math.round(position),
    });
  }
  return parsed;
}

function parseIdList(body: unknown, key: string): string[] | null {
  if (!body || typeof body !== "object") return null;
  const value = (body as Record<string, unknown>)[key];
  return isStringArray(value) ? value : null;
}

const pathways = new Hono<{ Bindings: Env; Variables: AdminVariables }>();
pathways.use("*", requireAdmin, requirePasswordReady);

pathways.get("/", async (c) => {
  const items = await listAdminPathways(c.env.DB);
  return c.json({ pathways: items });
});

pathways.get("/:id", async (c) => {
  const pathway = await getAdminPathwayById(c.env.DB, c.req.param("id"));
  if (!pathway) return c.json({ error: "Pathway not found" }, 404);
  return c.json({ pathway });
});

pathways.post("/", async (c) => {
  const input = parsePathwayWrite(await c.req.json().catch(() => null));
  if (!input) return c.json({ error: "Invalid pathway payload" }, 400);

  try {
    const pathway = await createPathway(c.env.DB, input);
    return c.json({ pathway }, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Create failed";
    return c.json({ error: message }, 400);
  }
});

pathways.put("/:id", async (c) => {
  const input = parsePathwayWrite(await c.req.json().catch(() => null));
  if (!input) return c.json({ error: "Invalid pathway payload" }, 400);

  try {
    const pathway = await updatePathway(c.env.DB, c.req.param("id"), input);
    if (!pathway) return c.json({ error: "Pathway not found" }, 404);
    return c.json({ pathway });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Update failed";
    return c.json({ error: message }, 400);
  }
});

pathways.delete("/:id", async (c) => {
  const deleted = await deletePathway(c.env.DB, c.req.param("id"));
  if (!deleted) return c.json({ error: "Pathway not found" }, 404);
  return c.json({ ok: true });
});

pathways.put("/:id/steps", async (c) => {
  const steps = parseSteps(await c.req.json().catch(() => null));
  if (!steps) return c.json({ error: "Invalid steps payload" }, 400);

  try {
    await replacePathwaySteps(c.env.DB, c.req.param("id"), steps);
    const pathway = await getAdminPathwayById(c.env.DB, c.req.param("id"));
    return c.json({ pathway });
  } catch {
    return c.json({ error: "Pathway not found" }, 404);
  }
});

pathways.put("/:id/projects", async (c) => {
  const ids = parseIdList(await c.req.json().catch(() => null), "projectIds");
  if (!ids) return c.json({ error: "Invalid projectIds payload" }, 400);
  try {
    await replacePathwayProjects(c.env.DB, c.req.param("id"), ids);
    const pathway = await getAdminPathwayById(c.env.DB, c.req.param("id"));
    return c.json({ pathway });
  } catch {
    return c.json({ error: "Pathway not found" }, 404);
  }
});

pathways.put("/:id/resources", async (c) => {
  const ids = parseIdList(await c.req.json().catch(() => null), "resourceIds");
  if (!ids) return c.json({ error: "Invalid resourceIds payload" }, 400);
  try {
    await replacePathwayResources(c.env.DB, c.req.param("id"), ids);
    const pathway = await getAdminPathwayById(c.env.DB, c.req.param("id"));
    return c.json({ pathway });
  } catch {
    return c.json({ error: "Pathway not found" }, 404);
  }
});

pathways.put("/:id/technologies", async (c) => {
  const ids = parseIdList(await c.req.json().catch(() => null), "technologyIds");
  if (!ids) return c.json({ error: "Invalid technologyIds payload" }, 400);
  try {
    await replacePathwayTechnologies(c.env.DB, c.req.param("id"), ids);
    const pathway = await getAdminPathwayById(c.env.DB, c.req.param("id"));
    return c.json({ pathway });
  } catch {
    return c.json({ error: "Pathway not found" }, 404);
  }
});

pathways.put("/:id/interests", async (c) => {
  const ids = parseIdList(await c.req.json().catch(() => null), "interestIds");
  if (!ids) return c.json({ error: "Invalid interestIds payload" }, 400);
  try {
    await replacePathwayInterests(c.env.DB, c.req.param("id"), ids);
    const pathway = await getAdminPathwayById(c.env.DB, c.req.param("id"));
    return c.json({ pathway });
  } catch {
    return c.json({ error: "Pathway not found" }, 404);
  }
});

pathways.put("/:id/related", async (c) => {
  const ids = parseIdList(
    await c.req.json().catch(() => null),
    "relatedPathwayIds",
  );
  if (!ids) return c.json({ error: "Invalid relatedPathwayIds payload" }, 400);
  try {
    await replacePathwayRelated(c.env.DB, c.req.param("id"), ids);
    const pathway = await getAdminPathwayById(c.env.DB, c.req.param("id"));
    return c.json({ pathway });
  } catch {
    return c.json({ error: "Pathway not found" }, 404);
  }
});

pathways.put("/:id/categories", async (c) => {
  const ids = parseIdList(await c.req.json().catch(() => null), "categoryIds");
  if (!ids) return c.json({ error: "Invalid categoryIds payload" }, 400);
  try {
    await replacePathwayCategories(c.env.DB, c.req.param("id"), ids);
    const pathway = await getAdminPathwayById(c.env.DB, c.req.param("id"));
    return c.json({ pathway });
  } catch {
    return c.json({ error: "Pathway not found" }, 404);
  }
});

export default pathways;
