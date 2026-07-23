import type { NextSkillsAssistInput } from "@linuxdive/shared";
import { Hono } from "hono";
import { aiMatchTechnologies, aiSummarizeSuggestions } from "../ai/grounded";
import {
  buildRulesSummary,
  listTechnologyCatalog,
  matchTechnologiesFromMessage,
  suggestNextSkills,
} from "../db/assist";
import type { Env } from "../env";

function parseInput(body: unknown): NextSkillsAssistInput | null {
  if (!body || typeof body !== "object") return null;
  const r = body as Record<string, unknown>;

  const message =
    typeof r.message === "string" ? r.message.trim().slice(0, 500) : undefined;
  const pathwaySlug =
    typeof r.pathwaySlug === "string" ? r.pathwaySlug.trim() : undefined;
  const technologyIds = Array.isArray(r.technologyIds)
    ? r.technologyIds.filter((item): item is string => typeof item === "string")
    : undefined;
  const completedStepIds = Array.isArray(r.completedStepIds)
    ? r.completedStepIds.filter((item): item is string => typeof item === "string")
    : undefined;

  if (
    !message &&
    !pathwaySlug &&
    (!technologyIds || technologyIds.length === 0)
  ) {
    return null;
  }

  return {
    message: message || undefined,
    pathwaySlug: pathwaySlug || undefined,
    technologyIds,
    completedStepIds,
  };
}

const assist = new Hono<{ Bindings: Env }>();

assist.post("/next-skills", async (c) => {
  const input = parseInput(await c.req.json().catch(() => null));
  if (!input) {
    return c.json(
      {
        error:
          "Provide message, pathwaySlug, and/or technologyIds so suggestions can be grounded in catalog data.",
      },
      400,
    );
  }

  const catalog = await listTechnologyCatalog(c.env.DB);

  let matched = input.message
    ? matchTechnologiesFromMessage(catalog, input.message)
    : [];

  let usedAi = false;
  if (input.message && matched.length === 0) {
    const aiMatched = await aiMatchTechnologies(c.env.AI, catalog, input.message);
    if (aiMatched && aiMatched.length > 0) {
      matched = aiMatched;
      usedAi = true;
    }
  }

  if (input.technologyIds?.length) {
    const byId = new Map(catalog.map((tech) => [tech.id, tech]));
    for (const id of input.technologyIds) {
      const tech = byId.get(id);
      if (tech && !matched.some((item) => item.id === tech.id)) {
        matched.push(tech);
      }
    }
  }

  const suggestions = await suggestNextSkills(c.env.DB, input, matched);

  let summary = buildRulesSummary(suggestions, matched);
  const aiSummary = await aiSummarizeSuggestions(c.env.AI, suggestions, matched);
  if (aiSummary) {
    summary = aiSummary;
    usedAi = true;
  }

  return c.json({
    result: {
      suggestions,
      summary,
      source: usedAi ? "rules+ai" : "rules",
      matchedTechnologies: matched,
    },
  });
});

export default assist;
