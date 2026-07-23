import type {
  Difficulty,
  InterestWriteInput,
  ProjectWriteInput,
  ResourceType,
  ResourceWriteInput,
  SkillWriteInput,
  TechnologyWriteInput,
} from "@linuxdive/shared";
import { Hono } from "hono";
import {
  createInterest,
  createProject,
  createResource,
  createSkill,
  createTechnology,
  deleteInterest,
  deleteProject,
  deleteResource,
  deleteSkill,
  deleteTechnology,
  listAllInterests,
  listAllProjects,
  listAllResources,
  listAllSkills,
  listAllTechnologies,
  updateInterest,
  updateProject,
  updateResource,
  updateSkill,
  updateTechnology,
} from "../../db/admin-catalog";
import type { AdminVariables, Env } from "../../env";
import { slugify } from "../../lib/ids";
import { requireAdmin, requirePasswordReady } from "../../middleware/admin";

const DIFFICULTIES = new Set<Difficulty>([
  "beginner",
  "intermediate",
  "advanced",
]);
const RESOURCE_TYPES = new Set<ResourceType>([
  "docs",
  "video",
  "book",
  "course",
  "repo",
  "blog",
  "other",
]);

const catalog = new Hono<{ Bindings: Env; Variables: AdminVariables }>();
catalog.use("*", requireAdmin, requirePasswordReady);

catalog.get("/skills", async (c) => c.json({ skills: await listAllSkills(c.env.DB) }));
catalog.post("/skills", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid skill payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const name = typeof r.name === "string" ? r.name.trim() : "";
  const slug = slugify(
    typeof r.slug === "string" && r.slug.trim() ? r.slug : name,
  );
  const description = typeof r.description === "string" ? r.description : "";
  if (!name || !slug) return c.json({ error: "Invalid skill payload" }, 400);
  const input: SkillWriteInput = { name, slug, description };
  try {
    return c.json({ skill: await createSkill(c.env.DB, input) }, 201);
  } catch (error) {
    return c.json(
      { error: error instanceof Error ? error.message : "Create failed" },
      400,
    );
  }
});
catalog.put("/skills/:id", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid skill payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const name = typeof r.name === "string" ? r.name.trim() : "";
  const slug = slugify(
    typeof r.slug === "string" && r.slug.trim() ? r.slug : name,
  );
  const description = typeof r.description === "string" ? r.description : "";
  if (!name || !slug) return c.json({ error: "Invalid skill payload" }, 400);
  const skill = await updateSkill(c.env.DB, c.req.param("id"), {
    name,
    slug,
    description,
  });
  if (!skill) return c.json({ error: "Skill not found" }, 404);
  return c.json({ skill });
});
catalog.delete("/skills/:id", async (c) => {
  if (!(await deleteSkill(c.env.DB, c.req.param("id")))) {
    return c.json({ error: "Skill not found" }, 404);
  }
  return c.json({ ok: true });
});

catalog.get("/technologies", async (c) =>
  c.json({ technologies: await listAllTechnologies(c.env.DB) }),
);
catalog.post("/technologies", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid technology payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const name = typeof r.name === "string" ? r.name.trim() : "";
  const slug = slugify(
    typeof r.slug === "string" && r.slug.trim() ? r.slug : name,
  );
  if (!name || !slug) return c.json({ error: "Invalid technology payload" }, 400);
  const input: TechnologyWriteInput = { name, slug };
  try {
    return c.json({ technology: await createTechnology(c.env.DB, input) }, 201);
  } catch (error) {
    return c.json(
      { error: error instanceof Error ? error.message : "Create failed" },
      400,
    );
  }
});
catalog.put("/technologies/:id", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid technology payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const name = typeof r.name === "string" ? r.name.trim() : "";
  const slug = slugify(
    typeof r.slug === "string" && r.slug.trim() ? r.slug : name,
  );
  if (!name || !slug) return c.json({ error: "Invalid technology payload" }, 400);
  const technology = await updateTechnology(c.env.DB, c.req.param("id"), {
    name,
    slug,
  });
  if (!technology) return c.json({ error: "Technology not found" }, 404);
  return c.json({ technology });
});
catalog.delete("/technologies/:id", async (c) => {
  if (!(await deleteTechnology(c.env.DB, c.req.param("id")))) {
    return c.json({ error: "Technology not found" }, 404);
  }
  return c.json({ ok: true });
});

catalog.get("/projects", async (c) =>
  c.json({ projects: await listAllProjects(c.env.DB) }),
);
catalog.post("/projects", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid project payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const title = typeof r.title === "string" ? r.title.trim() : "";
  const slug = slugify(
    typeof r.slug === "string" && r.slug.trim() ? r.slug : title,
  );
  const summary = typeof r.summary === "string" ? r.summary.trim() : "";
  const difficulty = r.difficulty;
  const estimatedHours =
    r.estimatedHours === null || r.estimatedHours === ""
      ? null
      : Number(r.estimatedHours);
  if (
    !title ||
    !slug ||
    !summary ||
    typeof difficulty !== "string" ||
    !DIFFICULTIES.has(difficulty as Difficulty) ||
    (estimatedHours !== null && !Number.isFinite(estimatedHours))
  ) {
    return c.json({ error: "Invalid project payload" }, 400);
  }
  const skillIds = Array.isArray(r.skillIds)
    ? r.skillIds.filter((item): item is string => typeof item === "string")
    : [];
  const technologyIds = Array.isArray(r.technologyIds)
    ? r.technologyIds.filter((item): item is string => typeof item === "string")
    : [];
  const input: ProjectWriteInput = {
    title,
    slug,
    summary,
    difficulty: difficulty as Difficulty,
    estimatedHours:
      estimatedHours === null ? null : Math.round(estimatedHours),
    skillIds,
    technologyIds,
  };
  try {
    return c.json({ project: await createProject(c.env.DB, input) }, 201);
  } catch (error) {
    return c.json(
      { error: error instanceof Error ? error.message : "Create failed" },
      400,
    );
  }
});
catalog.put("/projects/:id", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid project payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const title = typeof r.title === "string" ? r.title.trim() : "";
  const slug = slugify(
    typeof r.slug === "string" && r.slug.trim() ? r.slug : title,
  );
  const summary = typeof r.summary === "string" ? r.summary.trim() : "";
  const difficulty = r.difficulty;
  const estimatedHours =
    r.estimatedHours === null || r.estimatedHours === ""
      ? null
      : Number(r.estimatedHours);
  if (
    !title ||
    !slug ||
    !summary ||
    typeof difficulty !== "string" ||
    !DIFFICULTIES.has(difficulty as Difficulty) ||
    (estimatedHours !== null && !Number.isFinite(estimatedHours))
  ) {
    return c.json({ error: "Invalid project payload" }, 400);
  }
  const skillIds = Array.isArray(r.skillIds)
    ? r.skillIds.filter((item): item is string => typeof item === "string")
    : undefined;
  const technologyIds = Array.isArray(r.technologyIds)
    ? r.technologyIds.filter((item): item is string => typeof item === "string")
    : undefined;
  const project = await updateProject(c.env.DB, c.req.param("id"), {
    title,
    slug,
    summary,
    difficulty: difficulty as Difficulty,
    estimatedHours:
      estimatedHours === null ? null : Math.round(estimatedHours),
    skillIds,
    technologyIds,
  });
  if (!project) return c.json({ error: "Project not found" }, 404);
  return c.json({ project });
});
catalog.delete("/projects/:id", async (c) => {
  if (!(await deleteProject(c.env.DB, c.req.param("id")))) {
    return c.json({ error: "Project not found" }, 404);
  }
  return c.json({ ok: true });
});

catalog.get("/resources", async (c) =>
  c.json({ resources: await listAllResources(c.env.DB) }),
);
catalog.post("/resources", async (c) => {
  const payload = await c.req.json().catch(() => null);
  if (!payload || typeof payload !== "object") {
    return c.json({ error: "Invalid resource payload" }, 400);
  }
  const r = payload as Record<string, unknown>;
  const title = typeof r.title === "string" ? r.title.trim() : "";
  const slug = slugify(
    typeof r.slug === "string" && r.slug.trim() ? r.slug : title,
  );
  const url = typeof r.url === "string" ? r.url.trim() : "";
  const detailsBody = typeof r.body === "string" ? r.body.trim() : "";
  const resourceType = r.resourceType;
  const description = typeof r.description === "string" ? r.description : "";
  if (
    !title ||
    !slug ||
    (!url && !detailsBody) ||
    typeof resourceType !== "string" ||
    !RESOURCE_TYPES.has(resourceType as ResourceType)
  ) {
    return c.json(
      {
        error:
          "Invalid resource payload. Provide a title and either an external URL, details body, or both.",
      },
      400,
    );
  }
  const input: ResourceWriteInput = {
    slug,
    title,
    url,
    resourceType: resourceType as ResourceType,
    description,
    body: detailsBody,
  };
  try {
    return c.json({ resource: await createResource(c.env.DB, input) }, 201);
  } catch (error) {
    return c.json(
      { error: error instanceof Error ? error.message : "Create failed" },
      400,
    );
  }
});
catalog.put("/resources/:id", async (c) => {
  const payload = await c.req.json().catch(() => null);
  if (!payload || typeof payload !== "object") {
    return c.json({ error: "Invalid resource payload" }, 400);
  }
  const r = payload as Record<string, unknown>;
  const title = typeof r.title === "string" ? r.title.trim() : "";
  const slug = slugify(
    typeof r.slug === "string" && r.slug.trim() ? r.slug : title,
  );
  const url = typeof r.url === "string" ? r.url.trim() : "";
  const detailsBody = typeof r.body === "string" ? r.body.trim() : "";
  const resourceType = r.resourceType;
  const description = typeof r.description === "string" ? r.description : "";
  if (
    !title ||
    !slug ||
    (!url && !detailsBody) ||
    typeof resourceType !== "string" ||
    !RESOURCE_TYPES.has(resourceType as ResourceType)
  ) {
    return c.json(
      {
        error:
          "Invalid resource payload. Provide a title and either an external URL, details body, or both.",
      },
      400,
    );
  }
  const resource = await updateResource(c.env.DB, c.req.param("id"), {
    slug,
    title,
    url,
    resourceType: resourceType as ResourceType,
    description,
    body: detailsBody,
  });
  if (!resource) return c.json({ error: "Resource not found" }, 404);
  return c.json({ resource });
});
catalog.delete("/resources/:id", async (c) => {
  if (!(await deleteResource(c.env.DB, c.req.param("id")))) {
    return c.json({ error: "Resource not found" }, 404);
  }
  return c.json({ ok: true });
});

catalog.get("/interests", async (c) =>
  c.json({ interests: await listAllInterests(c.env.DB) }),
);
catalog.post("/interests", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid interest payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const name = typeof r.name === "string" ? r.name.trim() : "";
  const slug = slugify(
    typeof r.slug === "string" && r.slug.trim() ? r.slug : name,
  );
  const description = typeof r.description === "string" ? r.description : "";
  const sortOrder = Number(r.sortOrder ?? 0);
  if (!name || !slug || !Number.isFinite(sortOrder)) {
    return c.json({ error: "Invalid interest payload" }, 400);
  }
  const input: InterestWriteInput = {
    name,
    slug,
    description,
    sortOrder: Math.round(sortOrder),
  };
  try {
    return c.json({ interest: await createInterest(c.env.DB, input) }, 201);
  } catch (error) {
    return c.json(
      { error: error instanceof Error ? error.message : "Create failed" },
      400,
    );
  }
});
catalog.put("/interests/:id", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid interest payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const name = typeof r.name === "string" ? r.name.trim() : "";
  const slug = slugify(
    typeof r.slug === "string" && r.slug.trim() ? r.slug : name,
  );
  const description = typeof r.description === "string" ? r.description : "";
  const sortOrder = Number(r.sortOrder ?? 0);
  if (!name || !slug || !Number.isFinite(sortOrder)) {
    return c.json({ error: "Invalid interest payload" }, 400);
  }
  const interest = await updateInterest(c.env.DB, c.req.param("id"), {
    name,
    slug,
    description,
    sortOrder: Math.round(sortOrder),
  });
  if (!interest) return c.json({ error: "Interest not found" }, 404);
  return c.json({ interest });
});
catalog.delete("/interests/:id", async (c) => {
  if (!(await deleteInterest(c.env.DB, c.req.param("id")))) {
    return c.json({ error: "Interest not found" }, 404);
  }
  return c.json({ ok: true });
});

export default catalog;
