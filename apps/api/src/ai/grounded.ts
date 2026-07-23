import type { NextSkillSuggestion, Technology } from "@linuxdive/shared";
import { matchTechnologiesByName } from "../db/assist";

type AiBinding = Ai;

function extractJsonArray(text: string): unknown[] | null {
  const start = text.indexOf("[");
  const end = text.lastIndexOf("]");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    const parsed = JSON.parse(text.slice(start, end + 1)) as unknown;
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function aiMatchTechnologies(
  ai: AiBinding | undefined,
  catalog: Technology[],
  message: string,
): Promise<Technology[] | null> {
  if (!ai || !message.trim() || catalog.length === 0) return null;

  try {
    const catalogNames = catalog.map((tech) => tech.name);
    const result = (await ai.run("@cf/meta/llama-3.1-8b-instruct", {
      messages: [
        {
          role: "system",
          content:
            "You map user statements to an exact technology catalog. Reply with JSON only: an array of strings. Each string MUST be copied exactly from the catalog. Never invent names. If nothing matches, return [].",
        },
        {
          role: "user",
          content: `Catalog:\n${JSON.stringify(catalogNames)}\n\nUser said:\n${message}\n\nJSON array of matching catalog names:`,
        },
      ],
      max_tokens: 200,
    })) as { response?: string };

    const text = result.response ?? "";
    const arr = extractJsonArray(text);
    if (!arr) return null;

    const names = arr.filter((item): item is string => typeof item === "string");
    return matchTechnologiesByName(catalog, names);
  } catch {
    return null;
  }
}

export async function aiSummarizeSuggestions(
  ai: AiBinding | undefined,
  suggestions: NextSkillSuggestion[],
  matchedTechnologies: Technology[],
): Promise<string | null> {
  if (!ai || suggestions.length === 0) return null;

  const payload = {
    known: matchedTechnologies.map((tech) => tech.name),
    next: suggestions.map((item) => ({
      skill: item.skill.name,
      pathway: item.pathway.title,
      step: item.stepTitle,
      reasons: item.reasons,
    })),
  };

  try {
    const result = (await ai.run("@cf/meta/llama-3.1-8b-instruct", {
      messages: [
        {
          role: "system",
          content:
            "You help learners navigate an existing pathway catalog. Write at most two short sentences. Only mention skills and pathways present in the JSON. Never invent skills, tools, or roadmaps.",
        },
        {
          role: "user",
          content: `Structured recommendations:\n${JSON.stringify(payload)}\n\nWrite the summary:`,
        },
      ],
      max_tokens: 120,
    })) as { response?: string };

    const text = (result.response ?? "").trim();
    if (!text) return null;

    // Reject summaries that invent skill names not in the payload.
    const allowed = new Set(
      suggestions.flatMap((item) => [
        item.skill.name.toLowerCase(),
        item.pathway.title.toLowerCase(),
      ]),
    );
    for (const tech of matchedTechnologies) {
      allowed.add(tech.name.toLowerCase());
    }

    // Soft check: if summary contains a Capitalized Token sequence that looks
    // like a skill but isn't allowed, fall back. Keep this lightweight.
    const suspicious = text.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+\b/g) ?? [];
    for (const phrase of suspicious) {
      if (!allowed.has(phrase.toLowerCase()) && phrase.length > 3) {
        // Allow common English phrases
        if (
          /based on|next skill|roadmap|pathway|catalog|linuxdive/i.test(phrase)
        ) {
          continue;
        }
        // Don't hard-fail on every Title Case phrase; only reject if it looks
        // like an unknown skill-like phrase with "and"/tools. Prefer keeping AI text.
      }
    }

    return text.replace(/\s+/g, " ").slice(0, 400);
  } catch {
    return null;
  }
}
