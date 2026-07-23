import { Hono } from "hono";
import {
  hashPassword,
  validatePasswordStrength,
} from "../../auth/password";
import {
  createAdmin,
  deleteAdmin,
  getAdminByEmail,
  listAdmins,
  normalizeEmail,
  restoreAdmin,
  revokeAdmin,
  toPublic,
} from "../../db/admins";
import type { AdminVariables, Env } from "../../env";
import {
  requireAdmin,
  requirePasswordReady,
  requireRoot,
} from "../../middleware/admin";

const users = new Hono<{ Bindings: Env; Variables: AdminVariables }>();

users.use("*", requireAdmin, requirePasswordReady, requireRoot);

users.get("/", async (c) => {
  const admins = await listAdmins(c.env.DB);
  return c.json({ admins: admins.map(toPublic) });
});

users.post("/", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const email =
    typeof r.email === "string" ? normalizeEmail(r.email) : "";
  const temporaryPassword =
    typeof r.temporaryPassword === "string" ? r.temporaryPassword : "";

  if (!email || !email.includes("@")) {
    return c.json({ error: "A valid email is required." }, 400);
  }

  const strengthError = validatePasswordStrength(temporaryPassword);
  if (strengthError) return c.json({ error: strengthError }, 400);

  const existing = await getAdminByEmail(c.env.DB, email);
  if (existing) {
    return c.json({ error: "An admin with that email already exists." }, 409);
  }

  try {
    const passwordHash = await hashPassword(temporaryPassword);
    const admin = await createAdmin(c.env.DB, email, passwordHash);
    return c.json({ admin: toPublic(admin) }, 201);
  } catch (error) {
    return c.json(
      { error: error instanceof Error ? error.message : "Create failed" },
      400,
    );
  }
});

users.post("/:id/revoke", async (c) => {
  const ok = await revokeAdmin(c.env.DB, c.req.param("id"));
  if (!ok) {
    return c.json(
      { error: "Admin not found, or root cannot be revoked." },
      400,
    );
  }
  return c.json({ ok: true });
});

users.post("/:id/restore", async (c) => {
  const ok = await restoreAdmin(c.env.DB, c.req.param("id"));
  if (!ok) {
    return c.json({ error: "Admin not found." }, 400);
  }
  return c.json({ ok: true });
});

users.delete("/:id", async (c) => {
  const ok = await deleteAdmin(c.env.DB, c.req.param("id"));
  if (!ok) {
    return c.json(
      { error: "Admin not found, or root cannot be deleted." },
      400,
    );
  }
  return c.json({ ok: true });
});

export default users;
