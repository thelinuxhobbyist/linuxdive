import { Hono } from "hono";
import type { AdminVariables, Env } from "../../env";
import auth from "./auth";
import catalog from "./catalog";
import learners from "./learners";
import pathways from "./pathways";
import site from "./site";
import users from "./users";

const admin = new Hono<{ Bindings: Env; Variables: AdminVariables }>();

admin.route("/", auth);
admin.route("/users", users);
admin.route("/learners", learners);
admin.route("/site", site);
admin.route("/pathways", pathways);
admin.route("/", catalog);

export default admin;
