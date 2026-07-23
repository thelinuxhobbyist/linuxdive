import type {
  ExperienceLevel,
  RecommendPathwaysInput,
} from "@linuxdive/shared";
import { Hono } from "hono";
import { recommendPathways } from "../db/recommendations";
import type { Env } from "../env";

const EXPERIENCE_VALUES = new Set<ExperienceLevel>([
  "new",
  "curious",
  "working",
  "advanced",
]);

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function parseInput(body: unknown): RecommendPathwaysInput | null {
  if (!body || typeof body !== "object") return null;

  const record = body as Record<string, unknown>;
  const experience = record.experience;
  if (typeof experience !== "string" || !EXPERIENCE_VALUES.has(experience as ExperienceLevel)) {
    return null;
  }

  const interestIds = record.interestIds ?? [];
  const technologyIds = record.technologyIds ?? [];
  if (!isStringArray(interestIds) || !isStringArray(technologyIds)) {
    return null;
  }

  const roleGoal = typeof record.roleGoal === "string" ? (record.roleGoal as any) : undefined;
  const terminalConfidence = typeof record.terminalConfidence === "number" ? record.terminalConfidence : undefined;
  const distro = typeof record.distro === "string" ? (record.distro as any) : undefined;
  const weeklyHours = typeof record.weeklyHours === "number" ? record.weeklyHours : undefined;

  return {
    experience: experience as ExperienceLevel,
    interestIds,
    technologyIds,
    roleGoal,
    terminalConfidence,
    distro,
    weeklyHours,
  };
}

const recommendations = new Hono<{ Bindings: Env }>();

recommendations.post("/", async (c) => {
  const body = await c.req.json().catch(() => null);
  const input = parseInput(body);

  if (!input) {
    return c.json(
      {
        error:
          "Invalid body. Expected { experience, interestIds: string[], technologyIds: string[] }.",
      },
      400,
    );
  }

  const items = await recommendPathways(c.env.DB, input);
  return c.json({ recommendations: items });
});

export default recommendations;
