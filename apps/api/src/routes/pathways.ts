import { Hono } from "hono";
import { getPathwayBySlug, listPublishedPathways } from "../db/pathways";
import type { Env } from "../env";

const pathways = new Hono<{ Bindings: Env }>();

pathways.get("/", async (c) => {
  const items = await listPublishedPathways(c.env.DB);
  return c.json({ pathways: items });
});

pathways.get("/:slug", async (c) => {
  const slug = c.req.param("slug");
  const pathway = await getPathwayBySlug(c.env.DB, slug);

  if (!pathway) {
    return c.json({ error: "Pathway not found" }, 404);
  }

  return c.json({ pathway });
});

export default pathways;
