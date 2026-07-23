import type { Resource, ResourceType } from "@linuxdive/shared";

type ResourceRow = {
  id: string;
  slug: string;
  title: string;
  url: string;
  resource_type: ResourceType;
  description: string;
  body: string;
};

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

export async function getResourceBySlug(
  db: D1Database,
  slug: string,
): Promise<Resource | null> {
  const row = await db
    .prepare(
      `SELECT id, slug, title, url, resource_type, description, body
       FROM resources
       WHERE slug = ?`,
    )
    .bind(slug)
    .first<ResourceRow>();

  return row ? toResource(row) : null;
}
