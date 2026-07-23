import type { AdminPublic, AdminRole } from "@linuxdive/shared";
import { ROOT_ADMIN_EMAIL } from "@linuxdive/shared";
import { newId } from "../lib/ids";

type AdminRow = {
  id: string;
  email: string;
  password_hash: string | null;
  role: AdminRole;
  must_change_password: number;
  revoked_at: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminRecord = {
  id: string;
  email: string;
  passwordHash: string | null;
  role: AdminRole;
  mustChangePassword: boolean;
  revokedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

function toRecord(row: AdminRow): AdminRecord {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
    mustChangePassword: row.must_change_password === 1,
    revokedAt: row.revoked_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toPublic(admin: AdminRecord): AdminPublic {
  return {
    id: admin.id,
    email: admin.email,
    role: admin.role,
    mustChangePassword: admin.mustChangePassword,
    revoked: Boolean(admin.revokedAt),
    createdAt: admin.createdAt,
  };
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function getAdminById(
  db: D1Database,
  id: string,
): Promise<AdminRecord | null> {
  const row = await db
    .prepare(
      `SELECT id, email, password_hash, role, must_change_password,
              revoked_at, created_at, updated_at
       FROM admins WHERE id = ?`,
    )
    .bind(id)
    .first<AdminRow>();
  return row ? toRecord(row) : null;
}

export async function getAdminByEmail(
  db: D1Database,
  email: string,
): Promise<AdminRecord | null> {
  const row = await db
    .prepare(
      `SELECT id, email, password_hash, role, must_change_password,
              revoked_at, created_at, updated_at
       FROM admins WHERE email = ?`,
    )
    .bind(normalizeEmail(email))
    .first<AdminRow>();
  return row ? toRecord(row) : null;
}

export async function getRootAdmin(db: D1Database): Promise<AdminRecord | null> {
  return getAdminByEmail(db, ROOT_ADMIN_EMAIL);
}

export async function rootNeedsSetup(db: D1Database): Promise<boolean> {
  const root = await getRootAdmin(db);
  return Boolean(root && !root.passwordHash);
}

export async function setAdminPassword(
  db: D1Database,
  id: string,
  passwordHash: string,
  mustChangePassword: boolean,
): Promise<void> {
  await db
    .prepare(
      `UPDATE admins
       SET password_hash = ?, must_change_password = ?, updated_at = datetime('now')
       WHERE id = ?`,
    )
    .bind(passwordHash, mustChangePassword ? 1 : 0, id)
    .run();
}

export async function listAdmins(db: D1Database): Promise<AdminRecord[]> {
  const { results } = await db
    .prepare(
      `SELECT id, email, password_hash, role, must_change_password,
              revoked_at, created_at, updated_at
       FROM admins
       ORDER BY
         CASE role WHEN 'root' THEN 0 ELSE 1 END,
         email ASC`,
    )
    .all<AdminRow>();
  return (results ?? []).map(toRecord);
}

export async function createAdmin(
  db: D1Database,
  email: string,
  passwordHash: string,
): Promise<AdminRecord> {
  const id = newId("admin");
  const normalized = normalizeEmail(email);
  await db
    .prepare(
      `INSERT INTO admins (
         id, email, password_hash, role, must_change_password
       ) VALUES (?, ?, ?, 'admin', 1)`,
    )
    .bind(id, normalized, passwordHash)
    .run();

  const created = await getAdminById(db, id);
  if (!created) throw new Error("Failed to create admin");
  return created;
}

export async function revokeAdmin(
  db: D1Database,
  id: string,
): Promise<boolean> {
  const admin = await getAdminById(db, id);
  if (!admin || admin.role === "root") return false;
  const result = await db
    .prepare(
      `UPDATE admins
       SET revoked_at = datetime('now'), updated_at = datetime('now')
       WHERE id = ? AND role != 'root'`,
    )
    .bind(id)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

export async function restoreAdmin(
  db: D1Database,
  id: string,
): Promise<boolean> {
  const admin = await getAdminById(db, id);
  if (!admin || admin.role === "root") return false;
  const result = await db
    .prepare(
      `UPDATE admins
       SET revoked_at = NULL, updated_at = datetime('now')
       WHERE id = ? AND role != 'root'`,
    )
    .bind(id)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

export async function deleteAdmin(db: D1Database, id: string): Promise<boolean> {
  const admin = await getAdminById(db, id);
  if (!admin || admin.role === "root") return false;
  const result = await db
    .prepare(`DELETE FROM admins WHERE id = ? AND role != 'root'`)
    .bind(id)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

export function isActiveAdmin(admin: AdminRecord): boolean {
  return !admin.revokedAt && Boolean(admin.passwordHash);
}
