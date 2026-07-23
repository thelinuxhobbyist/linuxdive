import { Hono } from "hono";
import { listInterests, searchTechnologies } from "../db/catalog";
import type { Env } from "../env";

const catalog = new Hono<{ Bindings: Env }>();

catalog.get("/interests", async (c) => {
  const interests = await listInterests(c.env.DB);
  return c.json({ interests });
});

catalog.get("/technologies", async (c) => {
  const q = c.req.query("q") ?? "";
  const technologies = await searchTechnologies(c.env.DB, q);
  return c.json({ technologies });
});

export default catalog;
