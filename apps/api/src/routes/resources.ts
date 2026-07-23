import { Hono } from "hono";
import { getResourceBySlug } from "../db/resources";
import type { Env } from "../env";

const resources = new Hono<{ Bindings: Env }>();

resources.get("/:slug", async (c) => {
  const resource = await getResourceBySlug(c.env.DB, c.req.param("slug"));
  if (!resource) {
    return c.json({ error: "Resource not found" }, 404);
  }

  // Details pages only exist when a body is provided.
  if (!resource.body.trim()) {
    return c.json({ error: "Resource has no details page" }, 404);
  }

  return c.json({ resource });
});

export default resources;
