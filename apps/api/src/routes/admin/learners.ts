import { Hono } from "hono";
import {
  clearUserPathwayProgress,
  clearUserProgress,
  deleteUser,
  getLearnerDetail,
  listLearners,
} from "../../db/users";
import type { AdminVariables, Env } from "../../env";
import {
  requireAdmin,
  requirePasswordReady,
} from "../../middleware/admin";

const learners = new Hono<{ Bindings: Env; Variables: AdminVariables }>();

learners.use("*", requireAdmin, requirePasswordReady);

learners.get("/", async (c) => {
  const users = await listLearners(c.env.DB);
  return c.json({ users });
});

learners.get("/:id", async (c) => {
  const user = await getLearnerDetail(c.env.DB, c.req.param("id"));
  if (!user) return c.json({ error: "Learner not found" }, 404);
  return c.json({ user });
});

learners.delete("/:id", async (c) => {
  const ok = await deleteUser(c.env.DB, c.req.param("id"));
  if (!ok) return c.json({ error: "Learner not found" }, 404);
  return c.json({ ok: true });
});

learners.delete("/:id/progress", async (c) => {
  const detail = await getLearnerDetail(c.env.DB, c.req.param("id"));
  if (!detail) return c.json({ error: "Learner not found" }, 404);
  const cleared = await clearUserProgress(c.env.DB, c.req.param("id"));
  return c.json({ ok: true, cleared });
});

learners.delete("/:id/progress/:pathwayId", async (c) => {
  const detail = await getLearnerDetail(c.env.DB, c.req.param("id"));
  if (!detail) return c.json({ error: "Learner not found" }, 404);
  const ok = await clearUserPathwayProgress(
    c.env.DB,
    c.req.param("id"),
    c.req.param("pathwayId"),
  );
  if (!ok) return c.json({ error: "No progress found for that pathway" }, 404);
  return c.json({ ok: true });
});

export default learners;
