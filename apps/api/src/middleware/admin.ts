import { createMiddleware } from "hono/factory";
import {
  readSessionCookie,
  verifySessionToken,
} from "../auth/session";
import { getAdminById, type AdminRecord } from "../db/admins";
import type { AdminVariables, Env } from "../env";

export const requireAdmin = createMiddleware<{
  Bindings: Env;
  Variables: AdminVariables;
}>(async (c, next) => {
  const secret = c.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    return c.json(
      { error: "Admin auth is not configured on this environment." },
      503,
    );
  }

  const token = readSessionCookie(c.req.header("Cookie"));
  if (!token) return c.json({ error: "Unauthorized" }, 401);

  const verified = await verifySessionToken(secret, token);
  if (!verified) return c.json({ error: "Unauthorized" }, 401);

  const admin = await getAdminById(c.env.DB, verified.subjectId);
  if (!admin || admin.revokedAt || !admin.passwordHash) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  c.set("admin", admin);
  await next();
});

export const requireRoot = createMiddleware<{
  Bindings: Env;
  Variables: AdminVariables;
}>(async (c, next) => {
  const admin = c.get("admin") as AdminRecord | undefined;
  if (!admin || admin.role !== "root") {
    return c.json({ error: "Root admin access required" }, 403);
  }
  await next();
});

/** Block content APIs until a temporary password has been changed. */
export const requirePasswordReady = createMiddleware<{
  Bindings: Env;
  Variables: AdminVariables;
}>(async (c, next) => {
  const admin = c.get("admin") as AdminRecord | undefined;
  if (admin?.mustChangePassword) {
    return c.json(
      { error: "Password change required", mustChangePassword: true },
      403,
    );
  }
  await next();
});
