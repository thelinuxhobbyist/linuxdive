import type {
  CategoryWriteInput,
  FooterColumnKey,
  SiteSettings,
} from "@linuxdive/shared";
import { Hono } from "hono";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "../../db/categories";
import type { AdminVariables, Env } from "../../env";
import { slugify } from "../../lib/ids";
import {
  requireAdmin,
  requirePasswordReady,
} from "../../middleware/admin";
import {
  getHomepagePayload,
  listAllCategories,
  listFooterLinks,
  replaceFeaturedPathways,
  replaceFeaturedProjects,
  replaceFooterLinks,
  replaceHeaderLinks,
  upsertSiteSettings,
} from "../../db/site";

const COLUMNS = new Set<FooterColumnKey>(["explore", "learn", "about"]);

const site = new Hono<{ Bindings: Env; Variables: AdminVariables }>();
site.use("*", requireAdmin, requirePasswordReady);

site.get("/homepage", async (c) => {
  const homepage = await getHomepagePayload(c.env.DB);
  return c.json({ homepage });
});

site.put("/settings", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid settings payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const settings: SiteSettings = {
    heroBrand: String(r.heroBrand ?? ""),
    heroHeadline: String(r.heroHeadline ?? ""),
    heroSubcopy: String(r.heroSubcopy ?? ""),
    heroPrimaryCtaLabel: String(r.heroPrimaryCtaLabel ?? ""),
    heroPrimaryCtaHref: String(r.heroPrimaryCtaHref ?? ""),
    heroSecondaryCtaLabel: String(r.heroSecondaryCtaLabel ?? ""),
    heroSecondaryCtaHref: String(r.heroSecondaryCtaHref ?? ""),
    whyTitle: String(r.whyTitle ?? ""),
    whyBody: String(r.whyBody ?? ""),
    gettingStartedTitle: String(r.gettingStartedTitle ?? ""),
    gettingStartedBody: String(r.gettingStartedBody ?? ""),
    gettingStartedCtaLabel: String(r.gettingStartedCtaLabel ?? ""),
    gettingStartedCtaHref: String(r.gettingStartedCtaHref ?? ""),
    featuredProjectsTitle: String(r.featuredProjectsTitle ?? ""),
    featuredProjectsBody: String(r.featuredProjectsBody ?? ""),
    footerTagline: String(r.footerTagline ?? ""),
    footerClosing: String(r.footerClosing ?? ""),
  };
  const saved = await upsertSiteSettings(c.env.DB, settings);
  return c.json({ settings: saved });
});

site.put("/header-links", async (c) => {
  const body = await c.req.json().catch(() => null);
  const links =
    body && typeof body === "object" && Array.isArray((body as { links?: unknown }).links)
      ? (body as { links: unknown[] }).links
      : null;
  if (!links) return c.json({ error: "Invalid links payload" }, 400);

  const parsed = [];
  for (const item of links) {
    if (!item || typeof item !== "object") {
      return c.json({ error: "Invalid link entry" }, 400);
    }
    const r = item as Record<string, unknown>;
    const label = typeof r.label === "string" ? r.label.trim() : "";
    const href = typeof r.href === "string" ? r.href.trim() : "";
    if (!label || !href) {
      return c.json({ error: "Invalid link entry" }, 400);
    }
    if (href.startsWith("/admin")) {
      return c.json({ error: "Header links cannot point to /admin" }, 400);
    }
    parsed.push({
      label,
      href,
      emphasis: Boolean(r.emphasis),
    });
  }

  const saved = await replaceHeaderLinks(c.env.DB, parsed);
  return c.json({ headerLinks: saved });
});

site.put("/featured-pathways", async (c) => {
  const body = await c.req.json().catch(() => null);
  const ids =
    body && typeof body === "object" && Array.isArray((body as { pathwayIds?: unknown }).pathwayIds)
      ? ((body as { pathwayIds: unknown[] }).pathwayIds).filter(
          (item): item is string => typeof item === "string",
        )
      : null;
  if (!ids) return c.json({ error: "Invalid pathwayIds" }, 400);
  await replaceFeaturedPathways(c.env.DB, ids);
  return c.json({ homepage: await getHomepagePayload(c.env.DB) });
});

site.put("/featured-projects", async (c) => {
  const body = await c.req.json().catch(() => null);
  const ids =
    body && typeof body === "object" && Array.isArray((body as { projectIds?: unknown }).projectIds)
      ? ((body as { projectIds: unknown[] }).projectIds).filter(
          (item): item is string => typeof item === "string",
        )
      : null;
  if (!ids) return c.json({ error: "Invalid projectIds" }, 400);
  await replaceFeaturedProjects(c.env.DB, ids);
  return c.json({ homepage: await getHomepagePayload(c.env.DB) });
});

site.put("/footer-links", async (c) => {
  const body = await c.req.json().catch(() => null);
  const links =
    body && typeof body === "object" && Array.isArray((body as { links?: unknown }).links)
      ? (body as { links: unknown[] }).links
      : null;
  if (!links) return c.json({ error: "Invalid links payload" }, 400);

  const parsed = [];
  for (const [index, item] of links.entries()) {
    if (!item || typeof item !== "object") {
      return c.json({ error: "Invalid link entry" }, 400);
    }
    const r = item as Record<string, unknown>;
    const columnKey = r.columnKey;
    const label = typeof r.label === "string" ? r.label.trim() : "";
    const href = typeof r.href === "string" ? r.href.trim() : "";
    if (
      typeof columnKey !== "string" ||
      !COLUMNS.has(columnKey as FooterColumnKey) ||
      !label ||
      !href
    ) {
      return c.json({ error: "Invalid link entry" }, 400);
    }
    if (href.startsWith("/admin")) {
      return c.json({ error: "Footer links cannot point to /admin" }, 400);
    }
    parsed.push({
      columnKey: columnKey as FooterColumnKey,
      label,
      href,
      position: Number(r.position ?? index + 1),
    });
  }

  const saved = await replaceFooterLinks(c.env.DB, parsed);
  return c.json({ footerLinks: saved });
});

site.get("/categories", async (c) => {
  return c.json({ categories: await listAllCategories(c.env.DB) });
});

site.post("/categories", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid category payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const name = typeof r.name === "string" ? r.name.trim() : "";
  const slug = slugify(
    typeof r.slug === "string" && r.slug.trim() ? r.slug : name,
  );
  const description = typeof r.description === "string" ? r.description : "";
  const sortOrder = Number(r.sortOrder ?? 0);
  const published = Boolean(r.published ?? true);
  if (!name || !slug || !Number.isFinite(sortOrder)) {
    return c.json({ error: "Invalid category payload" }, 400);
  }
  const input: CategoryWriteInput = {
    name,
    slug,
    description,
    sortOrder: Math.round(sortOrder),
    published,
  };
  try {
    return c.json({ category: await createCategory(c.env.DB, input) }, 201);
  } catch (error) {
    return c.json(
      { error: error instanceof Error ? error.message : "Create failed" },
      400,
    );
  }
});

site.put("/categories/:id", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid category payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const name = typeof r.name === "string" ? r.name.trim() : "";
  const slug = slugify(
    typeof r.slug === "string" && r.slug.trim() ? r.slug : name,
  );
  const description = typeof r.description === "string" ? r.description : "";
  const sortOrder = Number(r.sortOrder ?? 0);
  const published = Boolean(r.published ?? true);
  if (!name || !slug || !Number.isFinite(sortOrder)) {
    return c.json({ error: "Invalid category payload" }, 400);
  }
  const category = await updateCategory(c.env.DB, c.req.param("id"), {
    name,
    slug,
    description,
    sortOrder: Math.round(sortOrder),
    published,
  });
  if (!category) return c.json({ error: "Category not found" }, 404);
  return c.json({ category });
});

site.delete("/categories/:id", async (c) => {
  if (!(await deleteCategory(c.env.DB, c.req.param("id")))) {
    return c.json({ error: "Category not found" }, 404);
  }
  return c.json({ ok: true });
});

site.get("/footer-links", async (c) => {
  return c.json({ footerLinks: await listFooterLinks(c.env.DB) });
});

export default site;
