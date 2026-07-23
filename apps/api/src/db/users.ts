import type {
  AdminLearnerDetail,
  AdminLearnerSummary,
  UserPublic,
} from "@linuxdive/shared";
import { newId } from "../lib/ids";

export type UserRecord = {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  createdAt: string;
  updatedAt: string;
};

type UserRow = {
  id: string;
  email: string;
  password_hash: string;
  display_name: string;
  created_at: string;
  updated_at: string;
};

function fromRow(row: UserRow): UserRecord {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    displayName: row.display_name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toPublic(user: UserRecord): UserPublic {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    createdAt: user.createdAt,
  };
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  if (email.length < 5 || email.length > 254) return false;
  // Practical check — not a full RFC parser.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function getUserById(
  db: D1Database,
  id: string,
): Promise<UserRecord | null> {
  const row = await db
    .prepare(
      `SELECT id, email, password_hash, display_name, created_at, updated_at
       FROM users WHERE id = ?`,
    )
    .bind(id)
    .first<UserRow>();
  return row ? fromRow(row) : null;
}

export async function getUserByEmail(
  db: D1Database,
  email: string,
): Promise<UserRecord | null> {
  const row = await db
    .prepare(
      `SELECT id, email, password_hash, display_name, created_at, updated_at
       FROM users WHERE email = ?`,
    )
    .bind(normalizeEmail(email))
    .first<UserRow>();
  return row ? fromRow(row) : null;
}

export async function createUser(
  db: D1Database,
  input: { email: string; passwordHash: string; displayName: string },
): Promise<UserRecord> {
  const id = newId("user");
  const email = normalizeEmail(input.email);
  await db
    .prepare(
      `INSERT INTO users (id, email, password_hash, display_name)
       VALUES (?, ?, ?, ?)`,
    )
    .bind(id, email, input.passwordHash, input.displayName.trim())
    .run();
  const created = await getUserById(db, id);
  if (!created) throw new Error("Failed to create user");
  return created;
}

export function parseCompletedStepIds(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

export async function getPathwayProgress(
  db: D1Database,
  userId: string,
  pathwayId: string,
): Promise<string[]> {
  const row = await db
    .prepare(
      `SELECT completed_step_ids
       FROM user_pathway_progress
       WHERE user_id = ? AND pathway_id = ?`,
    )
    .bind(userId, pathwayId)
    .first<{ completed_step_ids: string }>();
  if (!row) return [];
  return parseCompletedStepIds(row.completed_step_ids);
}

export async function upsertPathwayProgress(
  db: D1Database,
  userId: string,
  pathwayId: string,
  completedStepIds: string[],
): Promise<string[]> {
  const unique = [...new Set(completedStepIds)];
  const payload = JSON.stringify(unique);
  await db
    .prepare(
      `INSERT INTO user_pathway_progress (user_id, pathway_id, completed_step_ids, updated_at)
       VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(user_id, pathway_id) DO UPDATE SET
         completed_step_ids = excluded.completed_step_ids,
         updated_at = datetime('now')`,
    )
    .bind(userId, pathwayId, payload)
    .run();
  return unique;
}

export function mergeCompletedStepIds(a: string[], b: string[]): string[] {
  return [...new Set([...a, ...b])];
}

export async function listLearners(
  db: D1Database,
): Promise<AdminLearnerSummary[]> {
  const [usersResult, progressResult] = await Promise.all([
    db
      .prepare(
        `SELECT id, email, display_name, created_at
         FROM users
         ORDER BY created_at DESC`,
      )
      .all<{
        id: string;
        email: string;
        display_name: string;
        created_at: string;
      }>(),
    db
      .prepare(
        `SELECT user_id, completed_step_ids
         FROM user_pathway_progress`,
      )
      .all<{ user_id: string; completed_step_ids: string }>(),
  ]);

  const stats = new Map<
    string,
    { pathwayProgressCount: number; totalCompletedSteps: number }
  >();
  for (const row of progressResult.results ?? []) {
    const current = stats.get(row.user_id) ?? {
      pathwayProgressCount: 0,
      totalCompletedSteps: 0,
    };
    current.pathwayProgressCount += 1;
    current.totalCompletedSteps += parseCompletedStepIds(
      row.completed_step_ids,
    ).length;
    stats.set(row.user_id, current);
  }

  return (usersResult.results ?? []).map((row) => {
    const userStats = stats.get(row.id);
    return {
      id: row.id,
      email: row.email,
      displayName: row.display_name,
      createdAt: row.created_at,
      pathwayProgressCount: userStats?.pathwayProgressCount ?? 0,
      totalCompletedSteps: userStats?.totalCompletedSteps ?? 0,
    };
  });
}

export async function getLearnerDetail(
  db: D1Database,
  userId: string,
): Promise<AdminLearnerDetail | null> {
  const user = await getUserById(db, userId);
  if (!user) return null;

  const progressResult = await db
    .prepare(
      `SELECT
         upp.pathway_id,
         upp.completed_step_ids,
         upp.updated_at,
         p.slug AS pathway_slug,
         p.title AS pathway_title,
         (SELECT COUNT(*) FROM pathway_steps ps WHERE ps.pathway_id = p.id) AS total_steps
       FROM user_pathway_progress upp
       INNER JOIN pathways p ON p.id = upp.pathway_id
       WHERE upp.user_id = ?
       ORDER BY upp.updated_at DESC`,
    )
    .bind(userId)
    .all<{
      pathway_id: string;
      completed_step_ids: string;
      updated_at: string;
      pathway_slug: string;
      pathway_title: string;
      total_steps: number;
    }>();

  return {
    ...toPublic(user),
    progress: (progressResult.results ?? []).map((row) => {
      const completedStepIds = parseCompletedStepIds(row.completed_step_ids);
      return {
        pathwayId: row.pathway_id,
        pathwaySlug: row.pathway_slug,
        pathwayTitle: row.pathway_title,
        completedStepIds,
        completedCount: completedStepIds.length,
        totalSteps: Number(row.total_steps) || 0,
        updatedAt: row.updated_at,
      };
    }),
  };
}

export async function deleteUser(db: D1Database, userId: string): Promise<boolean> {
  const result = await db
    .prepare(`DELETE FROM users WHERE id = ?`)
    .bind(userId)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

export async function clearUserProgress(
  db: D1Database,
  userId: string,
): Promise<number> {
  const result = await db
    .prepare(`DELETE FROM user_pathway_progress WHERE user_id = ?`)
    .bind(userId)
    .run();
  return result.meta.changes ?? 0;
}

export async function clearUserPathwayProgress(
  db: D1Database,
  userId: string,
  pathwayId: string,
): Promise<boolean> {
  const result = await db
    .prepare(
      `DELETE FROM user_pathway_progress WHERE user_id = ? AND pathway_id = ?`,
    )
    .bind(userId, pathwayId)
    .run();
  return (result.meta.changes ?? 0) > 0;
}
