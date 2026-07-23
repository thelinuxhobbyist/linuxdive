import { Hono } from "hono";
import { cors } from "hono/cors";
import type { Env } from "./env";
import admin from "./routes/admin";
import assist from "./routes/assist";
import auth from "./routes/auth";
import catalog from "./routes/catalog";
import homepage from "./routes/homepage";
import pathways from "./routes/pathways";
import recommendations from "./routes/recommendations";
import resources from "./routes/resources";

const app = new Hono<{ Bindings: Env }>();

app.use(
  "/api/*",
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
  }),
);

app.get("/api/health", (c) =>
  c.json({ ok: true, service: "linuxdive", version: "0.8.0" }),
);

app.route("/api/pathways", pathways);
app.route("/api/resources", resources);
app.route("/api/homepage", homepage);
app.route("/api/assist", assist);
app.route("/api", catalog);
app.route("/api/recommendations", recommendations);
app.route("/api/auth", auth);
app.route("/api/admin", admin);

app.notFound((c) => {
  if (c.req.path.startsWith("/api/")) {
    return c.json({ error: "Not found" }, 404);
  }
  return c.text("Not found", 404);
});

export default app;
