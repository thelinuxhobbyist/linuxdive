import type {
  AdminLearnerDetail,
  AdminLearnerSummary,
  AdminPathwayDetail,
  AdminPathwaySummary,
  AdminPublic,
  AdminSession,
  Category,
  CategoryWriteInput,
  FooterLink,
  FooterLinkWriteInput,
  HeaderLink,
  HomepagePayload,
  Interest,
  InterestWriteInput,
  PathwayStepWriteInput,
  PathwayWriteInput,
  Project,
  ProjectWriteInput,
  Resource,
  ResourceWriteInput,
  SiteSettings,
  Skill,
  SkillWriteInput,
  Technology,
  TechnologyWriteInput,
} from "@linuxdive/shared";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string;
      mustChangePassword?: boolean;
      needsSetup?: boolean;
    } | null;
    const error = new Error(body?.error ?? `Request failed (${response.status})`);
    (error as Error & { mustChangePassword?: boolean; needsSetup?: boolean }).mustChangePassword =
      body?.mustChangePassword;
    (error as Error & { needsSetup?: boolean }).needsSetup = body?.needsSetup;
    throw error;
  }

  return response.json() as Promise<T>;
}

export async function fetchAdminSetupStatus(): Promise<{
  needsSetup: boolean;
  rootEmail: string;
}> {
  return request("/api/admin/setup-status");
}

export async function adminSetup(
  email: string,
  password: string,
): Promise<AdminPublic> {
  const data = await request<{ ok: boolean; admin: AdminPublic }>(
    "/api/admin/setup",
    { method: "POST", body: JSON.stringify({ email, password }) },
  );
  return data.admin;
}

export async function adminLogin(
  email: string,
  password: string,
): Promise<AdminPublic> {
  const data = await request<{ ok: boolean; admin: AdminPublic }>(
    "/api/admin/login",
    { method: "POST", body: JSON.stringify({ email, password }) },
  );
  return data.admin;
}

export async function adminLogout(): Promise<void> {
  await request<{ ok: boolean }>("/api/admin/logout", { method: "POST" });
}

export async function adminMe(): Promise<AdminSession> {
  return request<AdminSession>("/api/admin/me");
}

export async function adminChangePassword(input: {
  currentPassword?: string;
  newPassword: string;
}): Promise<AdminPublic> {
  const data = await request<{ ok: boolean; admin: AdminPublic }>(
    "/api/admin/change-password",
    { method: "POST", body: JSON.stringify(input) },
  );
  return data.admin;
}

export async function fetchAdminUsers(): Promise<AdminPublic[]> {
  const data = await request<{ admins: AdminPublic[] }>("/api/admin/users");
  return data.admins;
}

export async function createAdminUser(input: {
  email: string;
  temporaryPassword: string;
}): Promise<AdminPublic> {
  const data = await request<{ admin: AdminPublic }>("/api/admin/users", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.admin;
}

export async function revokeAdminUser(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/admin/users/${id}/revoke`, {
    method: "POST",
  });
}

export async function restoreAdminUser(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/admin/users/${id}/restore`, {
    method: "POST",
  });
}

export async function deleteAdminUser(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/admin/users/${id}`, { method: "DELETE" });
}

export async function fetchAdminLearners(): Promise<AdminLearnerSummary[]> {
  const data = await request<{ users: AdminLearnerSummary[] }>(
    "/api/admin/learners",
  );
  return data.users;
}

export async function fetchAdminLearner(
  id: string,
): Promise<AdminLearnerDetail> {
  const data = await request<{ user: AdminLearnerDetail }>(
    `/api/admin/learners/${id}`,
  );
  return data.user;
}

export async function deleteAdminLearner(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/admin/learners/${id}`, {
    method: "DELETE",
  });
}

export async function clearAdminLearnerProgress(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/admin/learners/${id}/progress`, {
    method: "DELETE",
  });
}

export async function clearAdminLearnerPathwayProgress(
  id: string,
  pathwayId: string,
): Promise<void> {
  await request<{ ok: boolean }>(
    `/api/admin/learners/${id}/progress/${pathwayId}`,
    { method: "DELETE" },
  );
}

export async function fetchAdminPathways(): Promise<AdminPathwaySummary[]> {
  const data = await request<{ pathways: AdminPathwaySummary[] }>(
    "/api/admin/pathways",
  );
  return data.pathways;
}

export async function fetchAdminPathway(
  id: string,
): Promise<AdminPathwayDetail> {
  const data = await request<{ pathway: AdminPathwayDetail }>(
    `/api/admin/pathways/${id}`,
  );
  return data.pathway;
}

export async function createAdminPathway(
  input: PathwayWriteInput,
): Promise<AdminPathwayDetail> {
  const data = await request<{ pathway: AdminPathwayDetail }>(
    "/api/admin/pathways",
    { method: "POST", body: JSON.stringify(input) },
  );
  return data.pathway;
}

export async function updateAdminPathway(
  id: string,
  input: PathwayWriteInput,
): Promise<AdminPathwayDetail> {
  const data = await request<{ pathway: AdminPathwayDetail }>(
    `/api/admin/pathways/${id}`,
    { method: "PUT", body: JSON.stringify(input) },
  );
  return data.pathway;
}

export async function deleteAdminPathway(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/admin/pathways/${id}`, {
    method: "DELETE",
  });
}

export async function saveAdminPathwaySteps(
  id: string,
  steps: PathwayStepWriteInput[],
): Promise<AdminPathwayDetail> {
  const data = await request<{ pathway: AdminPathwayDetail }>(
    `/api/admin/pathways/${id}/steps`,
    { method: "PUT", body: JSON.stringify({ steps }) },
  );
  return data.pathway;
}

export async function saveAdminPathwayProjects(
  id: string,
  projectIds: string[],
): Promise<AdminPathwayDetail> {
  const data = await request<{ pathway: AdminPathwayDetail }>(
    `/api/admin/pathways/${id}/projects`,
    { method: "PUT", body: JSON.stringify({ projectIds }) },
  );
  return data.pathway;
}

export async function saveAdminPathwayResources(
  id: string,
  resourceIds: string[],
): Promise<AdminPathwayDetail> {
  const data = await request<{ pathway: AdminPathwayDetail }>(
    `/api/admin/pathways/${id}/resources`,
    { method: "PUT", body: JSON.stringify({ resourceIds }) },
  );
  return data.pathway;
}

export async function saveAdminPathwayTechnologies(
  id: string,
  technologyIds: string[],
): Promise<AdminPathwayDetail> {
  const data = await request<{ pathway: AdminPathwayDetail }>(
    `/api/admin/pathways/${id}/technologies`,
    { method: "PUT", body: JSON.stringify({ technologyIds }) },
  );
  return data.pathway;
}

export async function saveAdminPathwayInterests(
  id: string,
  interestIds: string[],
): Promise<AdminPathwayDetail> {
  const data = await request<{ pathway: AdminPathwayDetail }>(
    `/api/admin/pathways/${id}/interests`,
    { method: "PUT", body: JSON.stringify({ interestIds }) },
  );
  return data.pathway;
}

export async function saveAdminPathwayCategories(
  id: string,
  categoryIds: string[],
): Promise<AdminPathwayDetail> {
  const data = await request<{ pathway: AdminPathwayDetail }>(
    `/api/admin/pathways/${id}/categories`,
    { method: "PUT", body: JSON.stringify({ categoryIds }) },
  );
  return data.pathway;
}

export async function fetchAdminHomepage(): Promise<HomepagePayload> {
  const data = await request<{ homepage: HomepagePayload }>(
    "/api/admin/site/homepage",
  );
  return data.homepage;
}

export async function saveAdminSiteSettings(
  settings: SiteSettings,
): Promise<SiteSettings> {
  const data = await request<{ settings: SiteSettings }>(
    "/api/admin/site/settings",
    { method: "PUT", body: JSON.stringify(settings) },
  );
  return data.settings;
}

export async function saveAdminHeaderLinks(
  links: HeaderLink[],
): Promise<HeaderLink[]> {
  const data = await request<{ headerLinks: HeaderLink[] }>(
    "/api/admin/site/header-links",
    { method: "PUT", body: JSON.stringify({ links }) },
  );
  return data.headerLinks;
}

export async function saveAdminFeaturedPathways(
  pathwayIds: string[],
): Promise<HomepagePayload> {
  const data = await request<{ homepage: HomepagePayload }>(
    "/api/admin/site/featured-pathways",
    { method: "PUT", body: JSON.stringify({ pathwayIds }) },
  );
  return data.homepage;
}

export async function saveAdminFeaturedProjects(
  projectIds: string[],
): Promise<HomepagePayload> {
  const data = await request<{ homepage: HomepagePayload }>(
    "/api/admin/site/featured-projects",
    { method: "PUT", body: JSON.stringify({ projectIds }) },
  );
  return data.homepage;
}

export async function fetchAdminFooterLinks(): Promise<FooterLink[]> {
  const data = await request<{ footerLinks: FooterLink[] }>(
    "/api/admin/site/footer-links",
  );
  return data.footerLinks;
}

export async function saveAdminFooterLinks(
  links: FooterLinkWriteInput[],
): Promise<FooterLink[]> {
  const data = await request<{ footerLinks: FooterLink[] }>(
    "/api/admin/site/footer-links",
    { method: "PUT", body: JSON.stringify({ links }) },
  );
  return data.footerLinks;
}

export async function fetchAdminCategories(): Promise<Category[]> {
  const data = await request<{ categories: Category[] }>(
    "/api/admin/site/categories",
  );
  return data.categories;
}

export async function createAdminCategory(
  input: CategoryWriteInput,
): Promise<Category> {
  const data = await request<{ category: Category }>(
    "/api/admin/site/categories",
    { method: "POST", body: JSON.stringify(input) },
  );
  return data.category;
}

export async function updateAdminCategory(
  id: string,
  input: CategoryWriteInput,
): Promise<Category> {
  const data = await request<{ category: Category }>(
    `/api/admin/site/categories/${id}`,
    { method: "PUT", body: JSON.stringify(input) },
  );
  return data.category;
}

export async function deleteAdminCategory(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/admin/site/categories/${id}`, {
    method: "DELETE",
  });
}

export async function saveAdminPathwayRelated(
  id: string,
  relatedPathwayIds: string[],
): Promise<AdminPathwayDetail> {
  const data = await request<{ pathway: AdminPathwayDetail }>(
    `/api/admin/pathways/${id}/related`,
    { method: "PUT", body: JSON.stringify({ relatedPathwayIds }) },
  );
  return data.pathway;
}

export async function fetchAdminSkills(): Promise<Skill[]> {
  const data = await request<{ skills: Skill[] }>("/api/admin/skills");
  return data.skills;
}

export async function createAdminSkill(input: SkillWriteInput): Promise<Skill> {
  const data = await request<{ skill: Skill }>("/api/admin/skills", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.skill;
}

export async function updateAdminSkill(
  id: string,
  input: SkillWriteInput,
): Promise<Skill> {
  const data = await request<{ skill: Skill }>(`/api/admin/skills/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return data.skill;
}

export async function deleteAdminSkill(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/admin/skills/${id}`, { method: "DELETE" });
}

export async function fetchAdminTechnologies(): Promise<Technology[]> {
  const data = await request<{ technologies: Technology[] }>(
    "/api/admin/technologies",
  );
  return data.technologies;
}

export async function createAdminTechnology(
  input: TechnologyWriteInput,
): Promise<Technology> {
  const data = await request<{ technology: Technology }>(
    "/api/admin/technologies",
    { method: "POST", body: JSON.stringify(input) },
  );
  return data.technology;
}

export async function updateAdminTechnology(
  id: string,
  input: TechnologyWriteInput,
): Promise<Technology> {
  const data = await request<{ technology: Technology }>(
    `/api/admin/technologies/${id}`,
    { method: "PUT", body: JSON.stringify(input) },
  );
  return data.technology;
}

export async function deleteAdminTechnology(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/admin/technologies/${id}`, {
    method: "DELETE",
  });
}

export async function fetchAdminProjects(): Promise<Project[]> {
  const data = await request<{ projects: Project[] }>("/api/admin/projects");
  return data.projects;
}

export async function createAdminProject(
  input: ProjectWriteInput,
): Promise<Project> {
  const data = await request<{ project: Project }>("/api/admin/projects", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.project;
}

export async function updateAdminProject(
  id: string,
  input: ProjectWriteInput,
): Promise<Project> {
  const data = await request<{ project: Project }>(`/api/admin/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return data.project;
}

export async function deleteAdminProject(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/admin/projects/${id}`, {
    method: "DELETE",
  });
}

export async function fetchAdminResources(): Promise<Resource[]> {
  const data = await request<{ resources: Resource[] }>("/api/admin/resources");
  return data.resources;
}

export async function createAdminResource(
  input: ResourceWriteInput,
): Promise<Resource> {
  const data = await request<{ resource: Resource }>("/api/admin/resources", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.resource;
}

export async function updateAdminResource(
  id: string,
  input: ResourceWriteInput,
): Promise<Resource> {
  const data = await request<{ resource: Resource }>(
    `/api/admin/resources/${id}`,
    { method: "PUT", body: JSON.stringify(input) },
  );
  return data.resource;
}

export async function deleteAdminResource(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/admin/resources/${id}`, {
    method: "DELETE",
  });
}

export async function fetchAdminInterests(): Promise<Interest[]> {
  const data = await request<{ interests: Interest[] }>("/api/admin/interests");
  return data.interests;
}

export async function createAdminInterest(
  input: InterestWriteInput,
): Promise<Interest> {
  const data = await request<{ interest: Interest }>("/api/admin/interests", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.interest;
}

export async function updateAdminInterest(
  id: string,
  input: InterestWriteInput,
): Promise<Interest> {
  const data = await request<{ interest: Interest }>(
    `/api/admin/interests/${id}`,
    { method: "PUT", body: JSON.stringify(input) },
  );
  return data.interest;
}

export async function deleteAdminInterest(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/admin/interests/${id}`, {
    method: "DELETE",
  });
}
