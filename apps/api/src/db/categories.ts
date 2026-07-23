import type { Category, CategoryWriteInput } from "@linuxdive/shared";
import { newId } from "../lib/ids";

type CategoryRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  sort_order: number;
  published: number;
};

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

export async function createCategory(
  db: D1Database,
  input: CategoryWriteInput,
): Promise<Category> {
  const id = newId("cat");
  await db
    .prepare(
      `INSERT INTO categories (id, slug, name, description, sort_order, published)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      input.slug,
      input.name,
      input.description,
      input.sortOrder,
      input.published ? 1 : 0,
    )
    .run();
  return { id, ...input };
}

export async function updateCategory(
  db: D1Database,
  id: string,
  input: CategoryWriteInput,
): Promise<Category | null> {
  const result = await db
    .prepare(
      `UPDATE categories
       SET slug = ?, name = ?, description = ?, sort_order = ?, published = ?
       WHERE id = ?`,
    )
    .bind(
      input.slug,
      input.name,
      input.description,
      input.sortOrder,
      input.published ? 1 : 0,
      id,
    )
    .run();
  if (!result.meta.changes) return null;
  return { id, ...input };
}

export async function deleteCategory(
  db: D1Database,
  id: string,
): Promise<boolean> {
  const result = await db
    .prepare(`DELETE FROM categories WHERE id = ?`)
    .bind(id)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

export async function replacePathwayCategories(
  db: D1Database,
  pathwayId: string,
  categoryIds: string[],
): Promise<void> {
  await db
    .prepare(`DELETE FROM pathway_categories WHERE pathway_id = ?`)
    .bind(pathwayId)
    .run();
  for (const categoryId of categoryIds) {
    await db
      .prepare(
        `INSERT INTO pathway_categories (pathway_id, category_id) VALUES (?, ?)`,
      )
      .bind(pathwayId, categoryId)
      .run();
  }
}

export async function getPathwayCategories(
  db: D1Database,
  pathwayId: string,
): Promise<Category[]> {
  const { results } = await db
    .prepare(
      `SELECT c.id, c.slug, c.name, c.description, c.sort_order, c.published
       FROM categories c
       INNER JOIN pathway_categories pc ON pc.category_id = c.id
       WHERE pc.pathway_id = ?
       ORDER BY c.sort_order ASC, c.name ASC`,
    )
    .bind(pathwayId)
    .all<CategoryRow>();
  return (results ?? []).map(toCategory);
}
