import type { Interest, Technology } from "@linuxdive/shared";

type InterestRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
};

type TechnologyRow = {
  id: string;
  slug: string;
  name: string;
};

function toInterest(row: InterestRow): Interest {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
  };
}

function toTechnology(row: TechnologyRow): Technology {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
  };
}

export async function listInterests(db: D1Database): Promise<Interest[]> {
  const { results } = await db
    .prepare(
      `SELECT id, slug, name, description
       FROM interests
       ORDER BY sort_order ASC, name ASC`,
    )
    .all<InterestRow>();

  return (results ?? []).map(toInterest);
}

export async function searchTechnologies(
  db: D1Database,
  query: string,
  limit = 12,
): Promise<Technology[]> {
  const trimmed = query.trim();
  const capped = Math.min(Math.max(limit, 1), 25);

  if (!trimmed) {
    const { results } = await db
      .prepare(
        `SELECT id, slug, name
         FROM technologies
         ORDER BY name ASC
         LIMIT ?`,
      )
      .bind(capped)
      .all<TechnologyRow>();
    return (results ?? []).map(toTechnology);
  }

  const like = `%${trimmed.replace(/%/g, "").replace(/_/g, "")}%`;
  const { results } = await db
    .prepare(
      `SELECT id, slug, name
       FROM technologies
       WHERE name LIKE ? COLLATE NOCASE OR slug LIKE ? COLLATE NOCASE
       ORDER BY
         CASE
           WHEN name LIKE ? COLLATE NOCASE THEN 0
           WHEN slug LIKE ? COLLATE NOCASE THEN 1
           ELSE 2
         END,
         name ASC
       LIMIT ?`,
    )
    .bind(like, like, `${trimmed}%`, `${trimmed}%`, capped)
    .all<TechnologyRow>();

  return (results ?? []).map(toTechnology);
}
