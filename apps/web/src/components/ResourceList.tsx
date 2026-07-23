import { Link } from "@tanstack/react-router";
import {
  resourceHasDetails,
  resourceHasExternalUrl,
  type Resource,
  type ResourceType,
} from "@linuxdive/shared";
import { resourceTypeLabel } from "../lib/api";

const TYPE_META: Record<
  ResourceType,
  { title: string; icon: string; tone: string }
> = {
  docs: {
    title: "Official Documentation",
    icon: "Doc",
    tone: "border-leaf/30 bg-leaf/5 text-leaf-deep",
  },
  book: {
    title: "Book",
    icon: "Book",
    tone: "border-copper/30 bg-copper/5 text-copper",
  },
  video: {
    title: "Video",
    icon: "Play",
    tone: "border-line bg-mist text-ink-soft",
  },
  course: {
    title: "Course",
    icon: "Learn",
    tone: "border-leaf/30 bg-leaf/5 text-leaf-deep",
  },
  repo: {
    title: "GitHub Repository",
    icon: "Repo",
    tone: "border-line bg-mist text-ink",
  },
  blog: {
    title: "Blog",
    icon: "Post",
    tone: "border-copper/30 bg-copper/5 text-copper",
  },
  other: {
    title: "Resource",
    icon: "Link",
    tone: "border-line bg-mist text-ink-soft",
  },
};

export function ResourceList({ resources }: { resources: Resource[] }) {
  if (resources.length === 0) {
    return (
      <p className="text-sm text-ink-soft">
        No curated resources for this pathway yet.
      </p>
    );
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {resources.map((resource) => (
        <li key={resource.id}>
          <ResourceCard resource={resource} />
        </li>
      ))}
    </ul>
  );
}

function ResourceCard({ resource }: { resource: Resource }) {
  const meta = TYPE_META[resource.resourceType] ?? TYPE_META.other;
  const className =
    "group flex h-full flex-col border border-line bg-mist p-4 transition-colors hover:border-leaf/45 hover:bg-sand";

  const body = (
    <>
      <div className="flex items-start gap-3">
        <span
          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center border font-mono text-[10px] font-semibold uppercase tracking-[0.08em] ${meta.tone}`}
        >
          {meta.icon}
        </span>
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft/70">
            {meta.title}
          </p>
          <h3 className="mt-1 font-semibold tracking-tight text-ink transition-colors group-hover:text-leaf-deep">
            {resource.title}
          </h3>
        </div>
      </div>
      {resource.description ? (
        <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">
          {resource.description}
        </p>
      ) : (
        <p className="mt-3 flex-1 text-sm text-ink-soft/60">
          {resourceTypeLabel(resource.resourceType)}
        </p>
      )}
      <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-leaf-deep">
        {resourceHasDetails(resource)
          ? "Open details →"
          : resourceHasExternalUrl(resource)
            ? "Open external →"
            : "View"}
      </p>
    </>
  );

  if (resourceHasDetails(resource)) {
    return (
      <Link
        to="/resources/$slug"
        params={{ slug: resource.slug }}
        className={className}
      >
        {body}
      </Link>
    );
  }

  if (resourceHasExternalUrl(resource)) {
    return (
      <a
        href={resource.url}
        target="_blank"
        rel="noreferrer"
        className={className}
      >
        {body}
      </a>
    );
  }

  return <div className={className}>{body}</div>;
}
