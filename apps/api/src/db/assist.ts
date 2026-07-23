import type {
  Difficulty,
  NextSkillSuggestion,
  NextSkillsAssistInput,
  PathwaySummary,
  Skill,
  Technology,
} from "@linuxdive/shared";

type PathwayRow = {
  id: string;
  slug: string;
  title: string;
  overview: string;
  difficulty: Difficulty;
  estimated_hours: number;
  published: number;
};

type StepRow = {
  pathway_id: string;
  step_id: string;
  step_title: string;
  step_position: number;
  step_type: string;
  skill_id: string;
  skill_slug: string;
  skill_name: string;
  skill_description: string;
};

type TechLinkRow = {
  pathway_id: string;
  id: string;
  slug: string;
  name: string;
};

function toSummary(row: PathwayRow): PathwaySummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    overview: row.overview,
    difficulty: row.difficulty,
    estimatedHours: row.estimated_hours,
    published: row.published === 1,
  };
}

function toSkill(row: StepRow): Skill {
  return {
    id: row.skill_id,
    slug: row.skill_slug,
    name: row.skill_name,
    description: row.skill_description ?? "",
  };
}

export async function listTechnologyCatalog(
  db: D1Database,
): Promise<Technology[]> {
  const { results } = await db
    .prepare(`SELECT id, slug, name FROM technologies ORDER BY name ASC`)
    .all<{ id: string; slug: string; name: string }>();
  return (results ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
  }));
}

export function matchTechnologiesByName(
  catalog: Technology[],
  names: string[],
): Technology[] {
  const byName = new Map(
    catalog.map((tech) => [tech.name.toLowerCase(), tech] as const),
  );
  const bySlug = new Map(
    catalog.map((tech) => [tech.slug.toLowerCase(), tech] as const),
  );
  const matched = new Map<string, Technology>();

  for (const raw of names) {
    const key = raw.trim().toLowerCase();
    if (!key) continue;
    const hit = byName.get(key) ?? bySlug.get(key);
    if (hit) matched.set(hit.id, hit);
  }

  return [...matched.values()];
}

export function matchTechnologiesFromMessage(
  catalog: Technology[],
  message: string,
): Technology[] {
  const lower = message.toLowerCase();
  const matched = new Map<string, Technology>();

  for (const tech of catalog) {
    const name = tech.name.toLowerCase();
    const slug = tech.slug.toLowerCase();
    // Word-boundary-ish match so "Git" does not hit inside longer tokens poorly.
    const namePattern = new RegExp(
      `(^|[^a-z0-9])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`,
      "i",
    );
    const slugPattern = new RegExp(
      `(^|[^a-z0-9])${slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`,
      "i",
    );
    if (namePattern.test(lower) || slugPattern.test(lower)) {
      matched.set(tech.id, tech);
    }
  }

  return [...matched.values()];
}

export async function suggestNextSkills(
  db: D1Database,
  input: NextSkillsAssistInput,
  matchedTechnologies: Technology[],
): Promise<NextSkillSuggestion[]> {
  const completed = new Set(input.completedStepIds ?? []);
  const knownTechIds = new Set([
    ...(input.technologyIds ?? []),
    ...matchedTechnologies.map((tech) => tech.id),
  ]);

  const pathwaysQuery = input.pathwaySlug
    ? db
        .prepare(
          `SELECT id, slug, title, overview, difficulty, estimated_hours, published
           FROM pathways
           WHERE published = 1 AND slug = ?`,
        )
        .bind(input.pathwaySlug)
    : db.prepare(
        `SELECT id, slug, title, overview, difficulty, estimated_hours, published
         FROM pathways
         WHERE published = 1
         ORDER BY sort_order ASC, title ASC`,
      );

  const [{ results: pathwayRows }, stepsResult, techLinksResult] =
    await Promise.all([
      pathwaysQuery.all<PathwayRow>(),
      db
        .prepare(
          `SELECT ps.pathway_id, ps.id AS step_id, ps.title AS step_title,
                  ps.position AS step_position, ps.step_type,
                  s.id AS skill_id, s.slug AS skill_slug, s.name AS skill_name,
                  s.description AS skill_description
           FROM pathway_steps ps
           INNER JOIN skills s ON s.id = ps.skill_id
           INNER JOIN pathways p ON p.id = ps.pathway_id
           WHERE p.published = 1
           ORDER BY ps.position ASC`,
        )
        .all<StepRow>(),
      db
        .prepare(
          `SELECT pt.pathway_id, t.id, t.slug, t.name
           FROM pathway_technologies pt
           INNER JOIN technologies t ON t.id = pt.technology_id
           INNER JOIN pathways p ON p.id = pt.pathway_id
           WHERE p.published = 1`,
        )
        .all<TechLinkRow>(),
    ]);

  const pathways = (pathwayRows ?? []).map(toSummary);
  if (pathways.length === 0) return [];

  const pathwayById = new Map(pathways.map((p) => [p.id, p]));
  const techsByPathway = new Map<string, Technology[]>();
  for (const row of techLinksResult.results ?? []) {
    const list = techsByPathway.get(row.pathway_id) ?? [];
    list.push({ id: row.id, slug: row.slug, name: row.name });
    techsByPathway.set(row.pathway_id, list);
  }

  const candidates: Array<NextSkillSuggestion & { score: number }> = [];

  for (const step of stepsResult.results ?? []) {
    const pathway = pathwayById.get(step.pathway_id);
    if (!pathway) continue;
    if (completed.has(step.step_id)) continue;

    const pathwayTechs = techsByPathway.get(step.pathway_id) ?? [];
    const knownOnPathway = pathwayTechs.filter((tech) =>
      knownTechIds.has(tech.id),
    );
    const coverage =
      pathwayTechs.length === 0
        ? 0
        : knownOnPathway.length / pathwayTechs.length;

    let score = 100 - step.step_position * 8;
    const reasons: string[] = [];

    if (input.pathwaySlug) {
      score += 40;
      reasons.push(`Next incomplete skill on the ${pathway.title} roadmap.`);
    } else if (knownTechIds.size > 0) {
      if (coverage > 0 && coverage < 0.85) {
        score += 35;
        reasons.push(
          `You already know ${knownOnPathway
            .map((t) => t.name)
            .slice(0, 3)
            .join(", ")} on this pathway.`,
        );
      } else if (coverage === 0) {
        score += 8;
        reasons.push(`A logical next skill if you are exploring ${pathway.title}.`);
      } else {
        score -= 10;
        reasons.push(
          `You already know most tools on ${pathway.title}; this fills a remaining gap.`,
        );
      }
    } else {
      reasons.push(`Early skill on the ${pathway.title} pathway.`);
    }

    reasons.push(`Roadmap step ${step.step_position}: ${step.step_title}.`);
    if (step.skill_description) {
      reasons.push(step.skill_description);
    }

    candidates.push({
      skill: toSkill(step),
      pathway,
      stepId: step.step_id,
      stepTitle: step.step_title,
      stepPosition: step.step_position,
      reasons: reasons.slice(0, 3),
      score,
    });
  }

  // Prefer earlier incomplete steps when focused on one pathway.
  if (input.pathwaySlug) {
    return candidates
      .sort((a, b) => a.stepPosition - b.stepPosition || b.score - a.score)
      .slice(0, 3)
      .map(({ score: _score, ...rest }) => rest);
  }

  // Global: unique skills, highest score first.
  const seenSkills = new Set<string>();
  const ranked = candidates.sort(
    (a, b) => b.score - a.score || a.stepPosition - b.stepPosition,
  );
  const picked: NextSkillSuggestion[] = [];

  for (const item of ranked) {
    if (seenSkills.has(item.skill.id)) continue;
    seenSkills.add(item.skill.id);
    const { score: _score, ...rest } = item;
    picked.push(rest);
    if (picked.length >= 3) break;
  }

  return picked;
}

export function buildRulesSummary(
  suggestions: NextSkillSuggestion[],
  matchedTechnologies: Technology[],
): string {
  if (suggestions.length === 0) {
    return "No matching next skills were found in the published pathway data. Try a different pathway or mark fewer steps complete.";
  }

  const known =
    matchedTechnologies.length > 0
      ? `Based on ${matchedTechnologies.map((t) => t.name).join(", ")}, `
      : "";
  const names = suggestions.map((item) => item.skill.name);
  if (names.length === 1) {
    return `${known}the next skill from the catalog is ${names[0]}.`;
  }
  if (names.length === 2) {
    return `${known}the next skills from the catalog are ${names[0]} and ${names[1]}.`;
  }
  return `${known}the next skills from the catalog are ${names.slice(0, -1).join(", ")}, and ${names.at(-1)}.`;
}
