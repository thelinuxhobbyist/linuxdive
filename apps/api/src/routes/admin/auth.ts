import { ROOT_ADMIN_EMAIL } from "@linuxdive/shared";
import { Hono } from "hono";
import {
  hashPassword,
  validatePasswordStrength,
  verifyPassword,
} from "../../auth/password";
import {
  buildSessionCookie,
  clearSessionCookie,
  createSessionToken,
  readSessionCookie,
  verifySessionToken,
} from "../../auth/session";
import {
  getAdminByEmail,
  getAdminById,
  getRootAdmin,
  rootNeedsSetup,
  setAdminPassword,
  toPublic,
} from "../../db/admins";
import type { AdminVariables, Env } from "../../env";
import { requireAdmin } from "../../middleware/admin";

const auth = new Hono<{ Bindings: Env; Variables: AdminVariables }>();

function isSecureRequest(c: { req: { url: string } }): boolean {
  return new URL(c.req.url).protocol === "https:";
}

auth.get("/setup-status", async (c) => {
  const needsSetup = await rootNeedsSetup(c.env.DB);
  return c.json({
    needsSetup,
    rootEmail: ROOT_ADMIN_EMAIL,
  });
});

auth.post("/setup", async (c) => {
  const secret = c.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    return c.json(
      { error: "Admin auth is not configured on this environment." },
      503,
    );
  }

  if (!(await rootNeedsSetup(c.env.DB))) {
    return c.json({ error: "Root admin is already set up." }, 400);
  }

  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const email =
    typeof r.email === "string" ? r.email.trim().toLowerCase() : "";
  const password = typeof r.password === "string" ? r.password : "";

  if (email !== ROOT_ADMIN_EMAIL) {
    return c.json(
      { error: `Root setup is only allowed for ${ROOT_ADMIN_EMAIL}.` },
      400,
    );
  }

  const strengthError = validatePasswordStrength(password);
  if (strengthError) return c.json({ error: strengthError }, 400);

  const root = await getRootAdmin(c.env.DB);
  if (!root) return c.json({ error: "Root admin record missing." }, 500);

  const passwordHash = await hashPassword(password);
  await setAdminPassword(c.env.DB, root.id, passwordHash, false);

  const token = await createSessionToken(secret, root.id);
  c.header("Set-Cookie", buildSessionCookie(token, isSecureRequest(c)));

  const updated = await getAdminById(c.env.DB, root.id);
  return c.json({ ok: true, admin: updated ? toPublic(updated) : null });
});

auth.post("/login", async (c) => {
  const secret = c.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    return c.json(
      { error: "Admin auth is not configured on this environment." },
      503,
    );
  }

  if (await rootNeedsSetup(c.env.DB)) {
    return c.json(
      { error: "Root admin password has not been set yet.", needsSetup: true },
      403,
    );
  }

  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const email =
    typeof r.email === "string" ? r.email.trim().toLowerCase() : "";
  const password = typeof r.password === "string" ? r.password : "";

  const admin = await getAdminByEmail(c.env.DB, email);
  if (!admin || admin.revokedAt || !admin.passwordHash) {
    return c.json({ error: "Invalid email or password" }, 401);
  }

  if (!(await verifyPassword(password, admin.passwordHash))) {
    return c.json({ error: "Invalid email or password" }, 401);
  }

  const token = await createSessionToken(secret, admin.id);
  c.header("Set-Cookie", buildSessionCookie(token, isSecureRequest(c)));
  return c.json({ ok: true, admin: toPublic(admin) });
});

auth.post("/logout", async (c) => {
  c.header("Set-Cookie", clearSessionCookie(isSecureRequest(c)));
  return c.json({ ok: true });
});

auth.get("/me", async (c) => {
  const secret = c.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    return c.json({ authenticated: false, needsSetup: false });
  }

  const needsSetup = await rootNeedsSetup(c.env.DB);
  const token = readSessionCookie(c.req.header("Cookie"));
  if (!token) {
    return c.json({ authenticated: false, needsSetup });
  }

  const verified = await verifySessionToken(secret, token);
  if (!verified) {
    return c.json({ authenticated: false, needsSetup });
  }

  const admin = await getAdminById(c.env.DB, verified.subjectId);
  if (!admin || admin.revokedAt || !admin.passwordHash) {
    return c.json({ authenticated: false, needsSetup });
  }

  return c.json({
    authenticated: true,
    needsSetup: false,
    admin: toPublic(admin),
  });
});

auth.post("/change-password", requireAdmin, async (c) => {
  const admin = c.get("admin");
  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const currentPassword =
    typeof r.currentPassword === "string" ? r.currentPassword : "";
  const newPassword = typeof r.newPassword === "string" ? r.newPassword : "";

  const strengthError = validatePasswordStrength(newPassword);
  if (strengthError) return c.json({ error: strengthError }, 400);

  if (!admin.mustChangePassword) {
    if (!(await verifyPassword(currentPassword, admin.passwordHash))) {
      return c.json({ error: "Current password is incorrect" }, 401);
    }
  }

  const passwordHash = await hashPassword(newPassword);
  await setAdminPassword(c.env.DB, admin.id, passwordHash, false);
  const updated = await getAdminById(c.env.DB, admin.id);
  return c.json({ ok: true, admin: updated ? toPublic(updated) : null });
});

export default auth;
