export type Difficulty = "beginner" | "intermediate" | "advanced";

export type ResourceType =
  | "docs"
  | "video"
  | "book"
  | "course"
  | "repo"
  | "blog"
  | "other";

export type StepType = "skill" | "milestone";

/** Self-reported experience used by onboarding recommendations. */
export type ExperienceLevel = "new" | "curious" | "working" | "advanced";

export interface PathwaySummary {
  id: string;
  slug: string;
  title: string;
  overview: string;
  difficulty: Difficulty;
  estimatedHours: number;
  published: boolean;
}

export interface Interest {
  id: string;
  slug: string;
  name: string;
  description: string;
}

export interface Skill {
  id: string;
  slug: string;
  name: string;
  description: string;
}

export type LinuxDistro = "ubuntu" | "fedora" | "arch" | "alpine";

export type RoleGoal =
  | "beginner"
  | "sysadmin"
  | "devops"
  | "cloud"
  | "security";

export interface Technology {
  id: string;
  slug: string;
  name: string;
}

export interface RecommendPathwaysInput {
  experience: ExperienceLevel;
  interestIds: string[];
  technologyIds: string[];
  roleGoal?: RoleGoal;
  terminalConfidence?: number;
  distro?: LinuxDistro;
  weeklyHours?: number;
}

export interface PathwayRecommendation {
  pathway: PathwaySummary;
  score: number;
  reasons: string[];
  matchedInterests: Interest[];
  knownTechnologies: Technology[];
  remainingTechnologies: Technology[];
  estimatedWeeks?: number;
}

export interface Resource {
  id: string;
  slug: string;
  title: string;
  /** External URL; empty when the resource is hosted as LinuxDive details only. */
  url: string;
  resourceType: ResourceType;
  description: string;
  /** Long-form details. When non-empty, the resource has an internal details page. */
  body: string;
}

/** True when the resource should open `/resources/:slug` instead of linking out directly. */
export function resourceHasDetails(resource: Pick<Resource, "body">): boolean {
  return resource.body.trim().length > 0;
}

export function resourceHasExternalUrl(resource: Pick<Resource, "url">): boolean {
  return resource.url.trim().length > 0;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  summary: string;
  difficulty: Difficulty;
  estimatedHours: number | null;
  skills: Skill[];
  technologies: Technology[];
}

/** Journey state for roadmap UI. Completion/locking can be wired later. */
export type RoadmapStepStatus = "complete" | "current" | "upcoming" | "locked";

export interface PathwayStep {
  id: string;
  title: string;
  summary: string;
  stepType: StepType;
  position: number;
  skill: Skill | null;
  /** Optional per-step estimate — reserved for future CMS support. */
  estimatedHours?: number | null;
  /** Optional per-step difficulty — reserved for future CMS support. */
  difficulty?: Difficulty | null;
}

export interface PathwayDetail extends PathwaySummary {
  whyItMatters: string;
  futureOutlook: string;
  steps: PathwayStep[];
  projects: Project[];
  resources: Resource[];
  relatedPathways: PathwaySummary[];
  technologies: Technology[];
}

export interface AdminPathwaySummary extends PathwaySummary {
  sortOrder: number;
  updatedAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
  published: boolean;
}

export interface CategoryWriteInput {
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
  published: boolean;
}

export interface AdminPathwayDetail extends PathwayDetail {
  sortOrder: number;
  interests: Interest[];
  categories: Category[];
}

export type FooterColumnKey = "explore" | "learn" | "about";

export interface HeaderLink {
  label: string;
  href: string;
  /** Renders as the emphasised CTA-style control (e.g. Find pathway). */
  emphasis?: boolean;
}

export interface FooterLink {
  id: string;
  columnKey: FooterColumnKey;
  label: string;
  href: string;
  position: number;
}

export interface FooterLinkWriteInput {
  columnKey: FooterColumnKey;
  label: string;
  href: string;
  position: number;
}

export interface SiteSettings {
  heroBrand: string;
  heroHeadline: string;
  heroSubcopy: string;
  heroPrimaryCtaLabel: string;
  heroPrimaryCtaHref: string;
  heroSecondaryCtaLabel: string;
  heroSecondaryCtaHref: string;
  whyTitle: string;
  whyBody: string;
  gettingStartedTitle: string;
  gettingStartedBody: string;
  gettingStartedCtaLabel: string;
  gettingStartedCtaHref: string;
  featuredProjectsTitle: string;
  featuredProjectsBody: string;
  footerTagline: string;
  footerClosing: string;
}

export interface HomepageCategory extends Category {
  pathways: PathwaySummary[];
}

/** Project surfaced on the homepage, with pathways that include it. */
export interface HomepageProject extends Project {
  pathways: PathwaySummary[];
}

export interface HomepagePayload {
  settings: SiteSettings;
  headerLinks: HeaderLink[];
  featuredPathways: PathwaySummary[];
  recentPathways: PathwaySummary[];
  /** Ordered by pathway view_count (most viewed first). */
  popularPathways: PathwaySummary[];
  featuredProjects: HomepageProject[];
  categories: HomepageCategory[];
  footerLinks: FooterLink[];
}

export interface PathwayWriteInput {
  slug: string;
  title: string;
  overview: string;
  difficulty: Difficulty;
  estimatedHours: number;
  whyItMatters: string;
  futureOutlook: string;
  published: boolean;
  sortOrder: number;
}

export interface PathwayStepWriteInput {
  id?: string;
  title: string;
  summary: string;
  stepType: StepType;
  skillId: string | null;
  position: number;
}

export interface SkillWriteInput {
  slug: string;
  name: string;
  description: string;
}

export interface TechnologyWriteInput {
  slug: string;
  name: string;
}

export interface ProjectWriteInput {
  slug: string;
  title: string;
  summary: string;
  difficulty: Difficulty;
  estimatedHours: number | null;
  skillIds?: string[];
  technologyIds?: string[];
}

export interface ResourceWriteInput {
  slug: string;
  title: string;
  /** Empty string means no external link. */
  url: string;
  resourceType: ResourceType;
  description: string;
  /** Empty string means no details page; list links out (or shows title only). */
  body: string;
}

export interface InterestWriteInput {
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface NextSkillsAssistInput {
  /** Free-text context, e.g. "I know Linux and Git." Matched against the tech catalog only. */
  message?: string;
  technologyIds?: string[];
  /** Focus suggestions on one pathway roadmap. */
  pathwaySlug?: string;
  /** Step ids already marked complete (usually from local progress). */
  completedStepIds?: string[];
}

export interface NextSkillSuggestion {
  skill: Skill;
  pathway: PathwaySummary;
  stepId: string;
  stepTitle: string;
  stepPosition: number;
  reasons: string[];
}

export interface NextSkillsAssistResult {
  suggestions: NextSkillSuggestion[];
  summary: string;
  /** Which layers produced the answer. Suggestions always come from rules over DB data. */
  source: "rules" | "rules+ai";
  matchedTechnologies: Technology[];
}

export type AdminRole = "root" | "admin";

export const ROOT_ADMIN_EMAIL = "publish.linux@gmail.com";

export interface AdminPublic {
  id: string;
  email: string;
  role: AdminRole;
  mustChangePassword: boolean;
  revoked: boolean;
  createdAt: string;
}

export interface AdminSession {
  authenticated: boolean;
  admin?: AdminPublic;
  needsSetup?: boolean;
}

/** Public learner account (separate from CMS admins). */
export interface UserPublic {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
}

export interface UserSession {
  authenticated: boolean;
  user?: UserPublic;
}

export interface PathwayProgressPayload {
  pathwaySlug: string;
  completedStepIds: string[];
}

/** Learner account as seen in the admin CMS. */
export interface AdminLearnerSummary extends UserPublic {
  pathwayProgressCount: number;
  totalCompletedSteps: number;
}

export interface AdminLearnerPathwayProgress {
  pathwayId: string;
  pathwaySlug: string;
  pathwayTitle: string;
  completedStepIds: string[];
  completedCount: number;
  totalSteps: number;
  updatedAt: string;
}

export interface AdminLearnerDetail extends UserPublic {
  progress: AdminLearnerPathwayProgress[];
}

export interface ApiError {
  error: string;
}

export const EXPERIENCE_LEVELS: {
  value: ExperienceLevel;
  label: string;
  description: string;
}[] = [
  {
    value: "new",
    label: "Just starting",
    description: "Little or no Linux or infrastructure experience yet.",
  },
  {
    value: "curious",
    label: "Curious tinkerer",
    description: "Used a terminal, VM, or home lab a bit—still building foundations.",
  },
  {
    value: "working",
    label: "Using it regularly",
    description: "Comfortable day-to-day with Linux or related tools at work or study.",
  },
  {
    value: "advanced",
    label: "Experienced operator",
    description: "Already operate systems or platforms and want a sharper path forward.",
  },
];
