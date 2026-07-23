import type {
  Category,
  Difficulty,
  FooterColumnKey,
  FooterLink,
  HeaderLink,
  HomepageCategory,
  HomepagePayload,
  HomepageProject,
  PathwaySummary,
  SiteSettings,
} from "@linuxdive/shared";
import { enrichProjects, toProjectBase } from "./projects";

type PathwayRow = {
  id: string;
  slug: string;
  title: string;
  overview: string;
  difficulty: Difficulty;
  estimated_hours: number;
  published: number;
};

type CategoryRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  sort_order: number;
  published: number;
};

type FooterRow = {
  id: string;
  column_key: FooterColumnKey;
  label: string;
  href: string;
  position: number;
};

type ProjectRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  difficulty: Difficulty;
  estimated_hours: number | null;
};

const SETTINGS_KEYS = [
  "hero_brand",
  "hero_headline",
  "hero_subcopy",
  "hero_primary_cta_label",
  "hero_primary_cta_href",
  "hero_secondary_cta_label",
  "hero_secondary_cta_href",
  "why_title",
  "why_body",
  "getting_started_title",
  "getting_started_body",
  "getting_started_cta_label",
  "getting_started_cta_href",
  "featured_projects_title",
  "featured_projects_body",
  "footer_tagline",
  "footer_closing",
] as const;

type SettingKey = (typeof SETTINGS_KEYS)[number];

const DEFAULT_SETTINGS: Record<SettingKey, string> = {
  hero_brand: "LinuxDive",
  hero_headline: "Roadmaps for Linux and infrastructure careers.",
  hero_subcopy:
    "Know what to learn next, why it matters, what to build, and where that path can take you—without another course catalog.",
  hero_primary_cta_label: "Find your pathway",
  hero_primary_cta_href: "/onboarding",
  hero_secondary_cta_label: "Browse pathways",
  hero_secondary_cta_href: "#featured",
  why_title: "Why LinuxDive?",
  why_body:
    "LinuxDive is a pathway platform, not a course library or docs site. Every roadmap is curated, ordered, and editable—so you always know the next skill, the project that proves it, and the resources worth your time.",
  getting_started_title: "Where should I begin?",
  getting_started_body:
    "Answer a few short questions about your experience and interests. LinuxDive recommends pathways from the published catalog—never invents a curriculum.",
  getting_started_cta_label: "Open pathway finder",
  getting_started_cta_href: "/onboarding",
  featured_projects_title: "Featured projects",
  featured_projects_body:
    "Hands-on work that proves pathway skills. Each project links back to the roadmaps that use it.",
  footer_tagline: "Roadmaps for Linux and infrastructure careers.",
  footer_closing: "Built to help you learn what comes next.",
};

const DEFAULT_HEADER_LINKS: HeaderLink[] = [
  { label: "Home", href: "/" },
  { label: "Pathways", href: "/#featured" },
  { label: "Categories", href: "/#categories" },
  { label: "Projects", href: "/#projects" },
  { label: "Assist", href: "/assist" },
  { label: "Find pathway", href: "/onboarding", emphasis: true },
];

function parseHeaderLinks(raw: string | undefined): HeaderLink[] {
  if (!raw?.trim()) return DEFAULT_HEADER_LINKS;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return DEFAULT_HEADER_LINKS;
    const links: HeaderLink[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const r = item as Record<string, unknown>;
      const label = typeof r.label === "string" ? r.label.trim() : "";
      const href = typeof r.href === "string" ? r.href.trim() : "";
      if (!label || !href) continue;
      // Never surface admin entry points in the public header.
      if (href.startsWith("/admin")) continue;
      links.push({
        label,
        href,
        emphasis: Boolean(r.emphasis),
      });
    }
    return links.length > 0 ? links : DEFAULT_HEADER_LINKS;
  } catch {
    return DEFAULT_HEADER_LINKS;
  }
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

function toCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    sortOrder: row.sort_order,
    published: row.published === 1,
  };
}

function mapSettings(rows: Record<string, string>): SiteSettings {
  const get = (key: SettingKey) => rows[key] ?? DEFAULT_SETTINGS[key];
  return {
    heroBrand: get("hero_brand"),
    heroHeadline: get("hero_headline"),
    heroSubcopy: get("hero_subcopy"),
    heroPrimaryCtaLabel: get("hero_primary_cta_label"),
    heroPrimaryCtaHref: get("hero_primary_cta_href"),
    heroSecondaryCtaLabel: get("hero_secondary_cta_label"),
    heroSecondaryCtaHref: get("hero_secondary_cta_href"),
    whyTitle: get("why_title"),
    whyBody: get("why_body"),
    gettingStartedTitle: get("getting_started_title"),
    gettingStartedBody: get("getting_started_body"),
    gettingStartedCtaLabel: get("getting_started_cta_label"),
    gettingStartedCtaHref: get("getting_started_cta_href"),
    featuredProjectsTitle: get("featured_projects_title"),
    featuredProjectsBody: get("featured_projects_body"),
    footerTagline: get("footer_tagline"),
    footerClosing: get("footer_closing"),
  };
}

async function loadSettingsMap(
  db: D1Database,
): Promise<Record<string, string>> {
  const { results } = await db
    .prepare(`SELECT key, value FROM site_settings`)
    .all<{ key: string; value: string }>();
  const map: Record<string, string> = {};
  for (const row of results ?? []) map[row.key] = row.value;
  return map;
}

export async function getSiteSettings(db: D1Database): Promise<SiteSettings> {
  return mapSettings(await loadSettingsMap(db));
}

export async function getHeaderLinks(db: D1Database): Promise<HeaderLink[]> {
  const map = await loadSettingsMap(db);
  return parseHeaderLinks(map.header_nav);
}

export async function replaceHeaderLinks(
  db: D1Database,
  links: HeaderLink[],
): Promise<HeaderLink[]> {
  const cleaned = links
    .map((link) => ({
      label: link.label.trim(),
      href: link.href.trim(),
      emphasis: Boolean(link.emphasis),
    }))
    .filter(
      (link) =>
        link.label &&
        link.href &&
        !link.href.startsWith("/admin"),
    );
  const value = JSON.stringify(
    cleaned.length > 0 ? cleaned : DEFAULT_HEADER_LINKS,
  );
  await db
    .prepare(
      `INSERT INTO site_settings (key, value, updated_at)
       VALUES ('header_nav', ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET
         value = excluded.value,
         updated_at = datetime('now')`,
    )
    .bind(value)
    .run();
  return parseHeaderLinks(value);
}

export async function upsertSiteSettings(
  db: D1Database,
  settings: SiteSettings,
): Promise<SiteSettings> {
  const pairs: [SettingKey, string][] = [
    ["hero_brand", settings.heroBrand],
    ["hero_headline", settings.heroHeadline],
    ["hero_subcopy", settings.heroSubcopy],
    ["hero_primary_cta_label", settings.heroPrimaryCtaLabel],
    ["hero_primary_cta_href", settings.heroPrimaryCtaHref],
    ["hero_secondary_cta_label", settings.heroSecondaryCtaLabel],
    ["hero_secondary_cta_href", settings.heroSecondaryCtaHref],
    ["why_title", settings.whyTitle],
    ["why_body", settings.whyBody],
    ["getting_started_title", settings.gettingStartedTitle],
    ["getting_started_body", settings.gettingStartedBody],
    ["getting_started_cta_label", settings.gettingStartedCtaLabel],
    ["getting_started_cta_href", settings.gettingStartedCtaHref],
    ["featured_projects_title", settings.featuredProjectsTitle],
    ["featured_projects_body", settings.featuredProjectsBody],
    ["footer_tagline", settings.footerTagline],
    ["footer_closing", settings.footerClosing],
  ];

  for (const [key, value] of pairs) {
    await db
      .prepare(
        `INSERT INTO site_settings (key, value, updated_at)
         VALUES (?, ?, datetime('now'))
         ON CONFLICT(key) DO UPDATE SET
           value = excluded.value,
           updated_at = datetime('now')`,
      )
      .bind(key, value)
      .run();
  }

  return getSiteSettings(db);
}

export async function listPublishedCategories(
  db: D1Database,
): Promise<Category[]> {
  const { results } = await db
    .prepare(
      `SELECT id, slug, name, description, sort_order, published
       FROM categories
       WHERE published = 1
       ORDER BY sort_order ASC, name ASC`,
    )
    .all<CategoryRow>();
  return (results ?? []).map(toCategory);
}

export async function listAllCategories(db: D1Database): Promise<Category[]> {
  const { results } = await db
    .prepare(
      `SELECT id, slug, name, description, sort_order, published
       FROM categories
       ORDER BY sort_order ASC, name ASC`,
    )
    .all<CategoryRow>();
  return (results ?? []).map(toCategory);
}

export async function listFooterLinks(db: D1Database): Promise<FooterLink[]> {
  const { results } = await db
    .prepare(
      `SELECT id, column_key, label, href, position
       FROM footer_links
       ORDER BY column_key ASC, position ASC`,
    )
    .all<FooterRow>();
  return (results ?? [])
    .filter((row) => !row.href.startsWith("/admin"))
    .map((row) => ({
      id: row.id,
      columnKey: row.column_key,
      label: row.label,
      href: row.href,
      position: row.position,
    }));
}

async function pathwaysByIdsOrdered(
  db: D1Database,
  ids: string[],
): Promise<PathwaySummary[]> {
  if (ids.length === 0) return [];
  const placeholders = ids.map(() => "?").join(", ");
  const { results } = await db
    .prepare(
      `SELECT id, slug, title, overview, difficulty, estimated_hours, published
       FROM pathways
       WHERE published = 1 AND id IN (${placeholders})`,
    )
    .bind(...ids)
    .all<PathwayRow>();
  const byId = new Map((results ?? []).map((row) => [row.id, toSummary(row)]));
  return ids.map((id) => byId.get(id)).filter(Boolean) as PathwaySummary[];
}

async function featuredProjectsOrdered(
  db: D1Database,
  projectIds: string[],
): Promise<HomepageProject[]> {
  if (projectIds.length === 0) return [];

  const placeholders = projectIds.map(() => "?").join(", ");
  const [{ results: projectRows }, { results: linkRows }] = await Promise.all([
    db
      .prepare(
        `SELECT id, slug, title, summary, difficulty, estimated_hours
         FROM projects
         WHERE id IN (${placeholders})`,
      )
      .bind(...projectIds)
      .all<ProjectRow>(),
    db
      .prepare(
        `SELECT pp.project_id,
                p.id, p.slug, p.title, p.overview, p.difficulty,
                p.estimated_hours, p.published
         FROM pathway_projects pp
         INNER JOIN pathways p ON p.id = pp.pathway_id
         WHERE p.published = 1 AND pp.project_id IN (${placeholders})
         ORDER BY p.sort_order ASC, p.title ASC`,
      )
      .bind(...projectIds)
      .all<PathwayRow & { project_id: string }>(),
  ]);

  const pathwaysByProject = new Map<string, PathwaySummary[]>();
  for (const row of linkRows ?? []) {
    const list = pathwaysByProject.get(row.project_id) ?? [];
    list.push(toSummary(row));
    pathwaysByProject.set(row.project_id, list);
  }

  const enriched = await enrichProjects(
    db,
    (projectRows ?? []).map(toProjectBase),
  );
  const byId = new Map(
    enriched.map((project) => [
      project.id,
      {
        ...project,
        pathways: pathwaysByProject.get(project.id) ?? [],
      } satisfies HomepageProject,
    ]),
  );

  return projectIds
    .map((id) => byId.get(id))
    .filter(Boolean) as HomepageProject[];
}

export async function getHomepagePayload(
  db: D1Database,
): Promise<HomepagePayload> {
  const [
    settings,
    featuredIds,
    featuredProjectIds,
    recentResult,
    popularResult,
    categories,
    footerLinks,
  ] = await Promise.all([
    getSiteSettings(db),
    db
      .prepare(
        `SELECT pathway_id FROM homepage_featured_pathways ORDER BY position ASC`,
      )
      .all<{ pathway_id: string }>(),
    db
      .prepare(
        `SELECT project_id FROM homepage_featured_projects ORDER BY position ASC`,
      )
      .all<{ project_id: string }>(),
    db
      .prepare(
        `SELECT id, slug, title, overview, difficulty, estimated_hours, published
         FROM pathways
         WHERE published = 1
         ORDER BY created_at DESC, title ASC
         LIMIT 6`,
      )
      .all<PathwayRow>(),
    db
      .prepare(
        `SELECT id, slug, title, overview, difficulty, estimated_hours, published
         FROM pathways
         WHERE published = 1
         ORDER BY view_count DESC, title ASC
         LIMIT 4`,
      )
      .all<PathwayRow>(),
    listPublishedCategories(db),
    listFooterLinks(db),
  ]);

  const featuredPathways = await pathwaysByIdsOrdered(
    db,
    (featuredIds.results ?? []).map((row) => row.pathway_id),
  );
  const featuredProjects = await featuredProjectsOrdered(
    db,
    (featuredProjectIds.results ?? []).map((row) => row.project_id),
  );

  const { results: categoryPathwayRows } = await db
    .prepare(
      `SELECT pc.category_id,
              p.id, p.slug, p.title, p.overview, p.difficulty,
              p.estimated_hours, p.published
       FROM pathway_categories pc
       INNER JOIN pathways p ON p.id = pc.pathway_id
       WHERE p.published = 1
       ORDER BY p.title ASC`,
    )
    .all<PathwayRow & { category_id: string }>();

  const pathwaysByCategory = new Map<string, PathwaySummary[]>();
  for (const row of categoryPathwayRows ?? []) {
    const list = pathwaysByCategory.get(row.category_id) ?? [];
    list.push(toSummary(row));
    pathwaysByCategory.set(row.category_id, list);
  }

  const homepageCategories: HomepageCategory[] = categories.map((category) => ({
    ...category,
    pathways: pathwaysByCategory.get(category.id) ?? [],
  }));

  return {
    settings,
    headerLinks: await getHeaderLinks(db),
    featuredPathways,
    recentPathways: (recentResult.results ?? []).map(toSummary),
    popularPathways: (popularResult.results ?? []).map(toSummary),
    featuredProjects,
    categories: homepageCategories,
    footerLinks,
  };
}

export { DEFAULT_HEADER_LINKS };

export async function replaceFeaturedPathways(
  db: D1Database,
  pathwayIds: string[],
): Promise<void> {
  await db.prepare(`DELETE FROM homepage_featured_pathways`).run();
  for (const [index, id] of pathwayIds.entries()) {
    await db
      .prepare(
        `INSERT INTO homepage_featured_pathways (pathway_id, position) VALUES (?, ?)`,
      )
      .bind(id, index + 1)
      .run();
  }
}

export async function replaceFeaturedProjects(
  db: D1Database,
  projectIds: string[],
): Promise<void> {
  await db.prepare(`DELETE FROM homepage_featured_projects`).run();
  for (const [index, id] of projectIds.entries()) {
    await db
      .prepare(
        `INSERT INTO homepage_featured_projects (project_id, position) VALUES (?, ?)`,
      )
      .bind(id, index + 1)
      .run();
  }
}

export async function replaceFooterLinks(
  db: D1Database,
  links: Omit<FooterLink, "id">[],
): Promise<FooterLink[]> {
  await db.prepare(`DELETE FROM footer_links`).run();
  for (const [index, link] of links.entries()) {
    const id = `footer-${link.columnKey}-${index + 1}`;
    await db
      .prepare(
        `INSERT INTO footer_links (id, column_key, label, href, position)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .bind(id, link.columnKey, link.label, link.href, link.position || index + 1)
      .run();
  }
  return listFooterLinks(db);
}

export { DEFAULT_SETTINGS, SETTINGS_KEYS };
