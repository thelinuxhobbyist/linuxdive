import { Link } from "@tanstack/react-router";

const SECTIONS = [
  {
    to: "/admin/pathways" as const,
    title: "Pathways",
    body: "Add and edit roadmaps: steps, projects, resources, categories, technologies, interests, and related pathways. Publish when ready.",
    action: "Manage pathways",
  },
  {
    to: "/admin/catalog" as const,
    title: "Catalog",
    body: "Create the building blocks pathways attach to: skills, technologies, projects, resources, and onboarding interests.",
    action: "Manage catalog",
  },
  {
    to: "/admin/site" as const,
    title: "Site",
    body: "Edit homepage copy, header navigation, featured pathways/projects, categories, and footer links—without changing code.",
    action: "Edit site content",
  },
  {
    to: "/admin/learners" as const,
    title: "Learners",
    body: "See who has registered, inspect synced roadmap progress, clear progress, or delete a learner account.",
    action: "Manage learners",
  },
];

export function AdminDashboardPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-10 md:px-8">
      <h1 className="text-3xl font-semibold tracking-tight text-ink">Admin</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
        Everything visitors see should be manageable here. Use Pathways for
        roadmaps, Catalog for reusable items, and Site for homepage/navigation
        content.
      </p>

      <ol className="mt-8 space-y-3">
        {SECTIONS.map((section, index) => (
          <li
            key={section.to}
            className="border border-line bg-mist/50 p-5 transition-colors hover:border-leaf/40"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft/70">
              {index + 1}
            </p>
            <h2 className="mt-2 text-xl font-semibold text-ink">{section.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              {section.body}
            </p>
            <Link
              to={section.to}
              className="mt-4 inline-flex text-sm font-semibold text-leaf-deep hover:underline"
            >
              {section.action} →
            </Link>
          </li>
        ))}
      </ol>

      <div className="mt-8 border border-line p-5 text-sm text-ink-soft">
        <p className="font-medium text-ink">Typical workflow</p>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5">
          <li>Add skills / technologies / projects / resources in Catalog.</li>
          <li>Create or edit a pathway and attach those items.</li>
          <li>Publish the pathway, then feature it from Site if you want it on the homepage.</li>
          <li>Update header/footer links from Site when navigation should change.</li>
        </ol>
        <p className="mt-4">
          Open the public site in another tab after saving — refresh to see CMS
          changes.
        </p>
      </div>
    </main>
  );
}
