import { createMiddleware } from "hono/factory";
import {
  readSessionCookie,
  verifySessionToken,
} from "../auth/session";
import { getUserById } from "../db/users";
import type { Env, UserVariables } from "../env";

export const requireUser = createMiddleware<{
  Bindings: Env;
  Variables: UserVariables;
}>(async (c, next) => {
  const secret = c.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    return c.json(
      { error: "Auth is not configured on this environment." },
      503,
    );
  }

  const token = readSessionCookie(c.req.header("Cookie"), "user");
  if (!token) return c.json({ error: "Unauthorized" }, 401);

  const verified = await verifySessionToken(secret, token);
  if (!verified) return c.json({ error: "Unauthorized" }, 401);

  const user = await getUserById(c.env.DB, verified.subjectId);
  if (!user) return c.json({ error: "Unauthorized" }, 401);

  c.set("user", user);
  await next();
});
