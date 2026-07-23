import { Hono } from "hono";
import { getHomepagePayload } from "../db/site";
import type { Env } from "../env";

const homepage = new Hono<{ Bindings: Env }>();

homepage.get("/", async (c) => {
  const payload = await getHomepagePayload(c.env.DB);
  return c.json({ homepage: payload });
});

export default homepage;
