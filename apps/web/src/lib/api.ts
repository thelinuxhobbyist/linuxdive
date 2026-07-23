import type {
  HomepagePayload,
  Interest,
  NextSkillsAssistInput,
  NextSkillsAssistResult,
  PathwayDetail,
  PathwayRecommendation,
  PathwaySummary,
  RecommendPathwaysInput,
  Resource,
  Technology,
} from "@linuxdive/shared";

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(body?.error ?? `Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(payload?.error ?? `Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

export async function fetchPathways(): Promise<PathwaySummary[]> {
  const data = await getJson<{ pathways: PathwaySummary[] }>("/api/pathways");
  return data.pathways;
}

export async function fetchHomepage(): Promise<HomepagePayload> {
  const data = await getJson<{ homepage: HomepagePayload }>("/api/homepage");
  return data.homepage;
}

export async function fetchPathway(slug: string): Promise<PathwayDetail> {
  const data = await getJson<{ pathway: PathwayDetail }>(
    `/api/pathways/${slug}`,
  );
  return data.pathway;
}

export async function fetchResource(slug: string): Promise<Resource> {
  const data = await getJson<{ resource: Resource }>(`/api/resources/${slug}`);
  return data.resource;
}

export async function fetchInterests(): Promise<Interest[]> {
  const data = await getJson<{ interests: Interest[] }>("/api/interests");
  return data.interests;
}

export async function searchTechnologies(query: string): Promise<Technology[]> {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  const suffix = params.toString() ? `?${params}` : "";
  const data = await getJson<{ technologies: Technology[] }>(
    `/api/technologies${suffix}`,
  );
  return data.technologies;
}

export async function fetchRecommendations(
  input: RecommendPathwaysInput,
): Promise<PathwayRecommendation[]> {
  const data = await postJson<{ recommendations: PathwayRecommendation[] }>(
    "/api/recommendations",
    input,
  );
  return data.recommendations;
}

export async function fetchNextSkillsAssist(
  input: NextSkillsAssistInput,
): Promise<NextSkillsAssistResult> {
  const data = await postJson<{ result: NextSkillsAssistResult }>(
    "/api/assist/next-skills",
    input,
  );
  return data.result;
}

export function formatHours(hours: number): string {
  if (hours < 40) return `~${hours} hours`;
  const weeks = Math.round(hours / 8);
  if (weeks < 8) return `~${weeks} focused days`;
  const months = Math.round(hours / 40);
  return `~${months} months part-time`;
}

export function difficultyLabel(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function resourceTypeLabel(value: string): string {
  const labels: Record<string, string> = {
    docs: "Docs",
    video: "Video",
    book: "Book",
    course: "Course",
    repo: "Repo",
    blog: "Blog",
    other: "Resource",
  };
  return labels[value] ?? "Resource";
}
