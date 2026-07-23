import type {
  Difficulty,
  ExperienceLevel,
  Interest,
  PathwayRecommendation,
  PathwaySummary,
  RecommendPathwaysInput,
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

type InterestLinkRow = {
  pathway_id: string;
  id: string;
  slug: string;
  name: string;
  description: string;
};

type TechnologyLinkRow = {
  pathway_id: string;
  id: string;
  slug: string;
  name: string;
};

const EXPERIENCE_DIFFICULTY: Record<ExperienceLevel, Difficulty[]> = {
  new: ["beginner"],
  curious: ["beginner", "intermediate"],
  working: ["intermediate", "advanced"],
  advanced: ["intermediate", "advanced"],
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

function difficultyFitScore(
  experience: ExperienceLevel,
  difficulty: Difficulty,
): { score: number; reason: string | null } {
  const preferred = EXPERIENCE_DIFFICULTY[experience];
  if (preferred[0] === difficulty) {
    return {
      score: 40,
      reason: `Fits a ${difficulty} starting point for your experience level.`,
    };
  }
  if (preferred.includes(difficulty)) {
    return {
      score: 28,
      reason: `A sensible ${difficulty} next step from where you are.`,
    };
  }
  if (experience === "new" && difficulty !== "beginner") {
    return { score: -12, reason: null };
  }
  if (experience === "advanced" && difficulty === "beginner") {
    return { score: -8, reason: null };
  }
  return { score: 8, reason: null };
}

export async function recommendPathways(
  db: D1Database,
  input: RecommendPathwaysInput,
): Promise<PathwayRecommendation[]> {
  const interestIds = new Set([...new Set(input.interestIds)].slice(0, 20));
  const technologyIds = new Set([...new Set(input.technologyIds)].slice(0, 40));

  const [{ results: pathwayRows }, interestLinks, techLinks] = await Promise.all([
    db
      .prepare(
        `SELECT id, slug, title, overview, difficulty, estimated_hours, published
         FROM pathways
         WHERE published = 1
         ORDER BY sort_order ASC, title ASC`,
      )
      .all<PathwayRow>(),
    db
      .prepare(
        `SELECT pi.pathway_id, i.id, i.slug, i.name, i.description
         FROM pathway_interests pi
         INNER JOIN interests i ON i.id = pi.interest_id
         INNER JOIN pathways p ON p.id = pi.pathway_id
         WHERE p.published = 1
         ORDER BY i.sort_order ASC, i.name ASC`,
      )
      .all<InterestLinkRow>(),
    db
      .prepare(
        `SELECT pt.pathway_id, t.id, t.slug, t.name
         FROM pathway_technologies pt
         INNER JOIN technologies t ON t.id = pt.technology_id
         INNER JOIN pathways p ON p.id = pt.pathway_id
         WHERE p.published = 1
         ORDER BY t.name ASC`,
      )
      .all<TechnologyLinkRow>(),
  ]);

  const pathways = pathwayRows ?? [];
  if (pathways.length === 0) return [];

  const interestsByPathway = new Map<string, Interest[]>();
  for (const row of interestLinks.results ?? []) {
    const list = interestsByPathway.get(row.pathway_id) ?? [];
    list.push({
      id: row.id,
      slug: row.slug,
      name: row.name,
      description: row.description,
    });
    interestsByPathway.set(row.pathway_id, list);
  }

  const techsByPathway = new Map<string, Technology[]>();
  for (const row of techLinks.results ?? []) {
    const list = techsByPathway.get(row.pathway_id) ?? [];
    list.push({
      id: row.id,
      slug: row.slug,
      name: row.name,
    });
    techsByPathway.set(row.pathway_id, list);
  }

  const recommendations: PathwayRecommendation[] = [];

  for (const row of pathways) {
    const pathwayInterests = interestsByPathway.get(row.id) ?? [];
    const pathwayTechs = techsByPathway.get(row.id) ?? [];

    const matchedInterests = pathwayInterests.filter((interest) =>
      interestIds.has(interest.id),
    );
    const knownTechnologies = pathwayTechs.filter((tech) =>
      technologyIds.has(tech.id),
    );
    const remainingTechnologies = pathwayTechs.filter(
      (tech) => !technologyIds.has(tech.id),
    );

    let score = 0;
    const reasons: string[] = [];

    const fit = difficultyFitScore(input.experience, row.difficulty);
    score += fit.score;
    if (fit.reason) reasons.push(fit.reason);

    if (matchedInterests.length > 0) {
      score += Math.min(matchedInterests.length * 18, 36);
      const names = matchedInterests.map((i) => i.name).slice(0, 2);
      reasons.push(
        names.length === 1
          ? `Matches your interest in ${names[0]}.`
          : `Matches your interests in ${names.join(" and ")}.`,
      );
    }

    const techCount = pathwayTechs.length;
    const knownCount = knownTechnologies.length;
    const coverage = techCount === 0 ? 0 : knownCount / techCount;

    if (techCount > 0) {
      if (knownCount === 0) {
        if (input.experience === "new" || input.experience === "curious") {
          score += 12;
          reasons.push("A clean starting point for the tools on this roadmap.");
        } else {
          score += 4;
        }
      } else if (coverage < 0.7) {
        score += 22;
        const knownNames = knownTechnologies.map((t) => t.name).slice(0, 3);
        reasons.push(
          `You already know ${knownNames.join(", ")}, with room to grow on this path.`,
        );
      } else if (coverage < 1) {
        score += 6;
        reasons.push(
          "You already know most of the listed tools—use this to fill the remaining gaps.",
        );
      } else {
        score -= 18;
        reasons.push(
          "You already know the core tools on this pathway; consider it only as a refresher.",
        );
      }
    }

    if (input.roleGoal) {
      const titleLower = row.title.toLowerCase();
      const overviewLower = row.overview.toLowerCase();
      if (
        (input.roleGoal === "devops" && (titleLower.includes("devops") || titleLower.includes("docker") || titleLower.includes("container"))) ||
        (input.roleGoal === "sysadmin" && (titleLower.includes("admin") || titleLower.includes("system") || titleLower.includes("server"))) ||
        (input.roleGoal === "cloud" && (titleLower.includes("cloud") || overviewLower.includes("cloud") || titleLower.includes("kubernetes"))) ||
        (input.roleGoal === "security" && (titleLower.includes("security") || overviewLower.includes("security") || titleLower.includes("hardening")))
      ) {
        score += 35;
        reasons.unshift(`Directly aligns with your career target: ${input.roleGoal.toUpperCase()}.`);
      }
    }

    if (reasons.length === 0) {
      reasons.push(row.overview);
    }

    const weekly = input.weeklyHours && input.weeklyHours > 0 ? input.weeklyHours : 5;
    const estimatedWeeks = Math.max(1, Math.ceil(row.estimated_hours / weekly));

    recommendations.push({
      pathway: toSummary(row),
      score,
      reasons: reasons.slice(0, 3),
      matchedInterests,
      knownTechnologies,
      remainingTechnologies,
      estimatedWeeks,
    });
  }

  return recommendations
    .sort(
      (a, b) =>
        b.score - a.score || a.pathway.title.localeCompare(b.pathway.title),
    )
    .slice(0, 3);
}
