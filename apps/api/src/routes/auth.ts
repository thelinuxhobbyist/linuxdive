import { Hono } from "hono";
import {
  hashPassword,
  validatePasswordStrength,
  verifyPassword,
} from "../auth/password";
import {
  buildSessionCookie,
  clearSessionCookie,
  createSessionToken,
  readSessionCookie,
  verifySessionToken,
} from "../auth/session";
import {
  createUser,
  getPathwayProgress,
  getUserByEmail,
  getUserById,
  isValidEmail,
  mergeCompletedStepIds,
  normalizeEmail,
  toPublic,
  upsertPathwayProgress,
} from "../db/users";
import type { Env, UserVariables } from "../env";
import { requireUser } from "../middleware/user";

const auth = new Hono<{ Bindings: Env; Variables: UserVariables }>();

function isSecureRequest(c: { req: { url: string } }): boolean {
  return new URL(c.req.url).protocol === "https:";
}

function defaultDisplayName(email: string, provided: string): string {
  const trimmed = provided.trim();
  if (trimmed) return trimmed.slice(0, 80);
  const local = email.split("@")[0] ?? "learner";
  return local.slice(0, 80);
}

async function getPublishedPathwayMeta(
  db: D1Database,
  slug: string,
): Promise<{ id: string; stepIds: string[] } | null> {
  const pathway = await db
    .prepare(
      `SELECT id FROM pathways WHERE slug = ? AND published = 1`,
    )
    .bind(slug)
    .first<{ id: string }>();
  if (!pathway) return null;

  const steps = await db
    .prepare(
      `SELECT id FROM pathway_steps WHERE pathway_id = ? ORDER BY position ASC`,
    )
    .bind(pathway.id)
    .all<{ id: string }>();

  return {
    id: pathway.id,
    stepIds: (steps.results ?? []).map((row) => row.id),
  };
}

auth.post("/register", async (c) => {
  const secret = c.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    return c.json({ error: "Auth is not configured on this environment." }, 503);
  }

  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const email = typeof r.email === "string" ? normalizeEmail(r.email) : "";
  const password = typeof r.password === "string" ? r.password : "";
  const displayName =
    typeof r.displayName === "string" ? r.displayName : "";

  if (!isValidEmail(email)) {
    return c.json({ error: "Enter a valid email address." }, 400);
  }
  const strengthError = validatePasswordStrength(password);
  if (strengthError) return c.json({ error: strengthError }, 400);

  if (await getUserByEmail(c.env.DB, email)) {
    return c.json({ error: "An account with that email already exists." }, 409);
  }

  const passwordHash = await hashPassword(password);
  const user = await createUser(c.env.DB, {
    email,
    passwordHash,
    displayName: defaultDisplayName(email, displayName),
  });

  const token = await createSessionToken(secret, user.id);
  c.header("Set-Cookie", buildSessionCookie(token, isSecureRequest(c), "user"));
  return c.json({ ok: true, user: toPublic(user) }, 201);
});

auth.post("/login", async (c) => {
  const secret = c.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    return c.json({ error: "Auth is not configured on this environment." }, 503);
  }

  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const email = typeof r.email === "string" ? normalizeEmail(r.email) : "";
  const password = typeof r.password === "string" ? r.password : "";

  const user = await getUserByEmail(c.env.DB, email);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return c.json({ error: "Invalid email or password" }, 401);
  }

  const token = await createSessionToken(secret, user.id);
  c.header("Set-Cookie", buildSessionCookie(token, isSecureRequest(c), "user"));
  return c.json({ ok: true, user: toPublic(user) });
});

auth.post("/logout", async (c) => {
  c.header("Set-Cookie", clearSessionCookie(isSecureRequest(c), "user"));
  return c.json({ ok: true });
});

auth.get("/me", async (c) => {
  const secret = c.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    return c.json({ authenticated: false });
  }

  const token = readSessionCookie(c.req.header("Cookie"), "user");
  if (!token) return c.json({ authenticated: false });

  const verified = await verifySessionToken(secret, token);
  if (!verified) return c.json({ authenticated: false });

  const user = await getUserById(c.env.DB, verified.subjectId);
  if (!user) return c.json({ authenticated: false });

  return c.json({ authenticated: true, user: toPublic(user) });
});

auth.get("/progress/:slug", requireUser, async (c) => {
  const slug = c.req.param("slug");
  const meta = await getPublishedPathwayMeta(c.env.DB, slug);
  if (!meta) return c.json({ error: "Pathway not found" }, 404);

  const user = c.get("user");
  const completedStepIds = await getPathwayProgress(
    c.env.DB,
    user.id,
    meta.id,
  );
  return c.json({
    pathwaySlug: slug,
    completedStepIds,
  });
});

auth.put("/progress/:slug", requireUser, async (c) => {
  const slug = c.req.param("slug");
  const meta = await getPublishedPathwayMeta(c.env.DB, slug);
  if (!meta) return c.json({ error: "Pathway not found" }, 404);

  const body = await c.req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return c.json({ error: "Invalid payload" }, 400);
  }
  const r = body as Record<string, unknown>;
  const incoming = Array.isArray(r.completedStepIds)
    ? r.completedStepIds.filter((item): item is string => typeof item === "string")
    : null;
  if (!incoming) {
    return c.json({ error: "completedStepIds must be a string array" }, 400);
  }

  const allowed = new Set(meta.stepIds);
  const filtered = incoming.filter((id) => allowed.has(id));
  const merge =
    r.merge === true
      ? mergeCompletedStepIds(
          await getPathwayProgress(c.env.DB, c.get("user").id, meta.id),
          filtered,
        )
      : filtered;

  const completedStepIds = await upsertPathwayProgress(
    c.env.DB,
    c.get("user").id,
    meta.id,
    merge,
  );

  return c.json({
    pathwaySlug: slug,
    completedStepIds,
  });
});

export default auth;
