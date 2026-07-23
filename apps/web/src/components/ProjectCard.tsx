import { Link } from "@tanstack/react-router";
import type { HomepageProject } from "@linuxdive/shared";
import { formatHours } from "../lib/api";
import { DifficultyBadge } from "./DifficultyBadge";

export function ProjectCard({ project }: { project: HomepageProject }) {
  return (
    <article className="flex h-full flex-col border border-line bg-mist p-5 transition-colors hover:border-leaf/50 hover:bg-sand md:p-6">
      <div className="flex flex-wrap items-center gap-2">
        <DifficultyBadge value={project.difficulty} />
        {project.estimatedHours != null ? (
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft/70">
            {formatHours(project.estimatedHours)}
          </span>
        ) : null}
      </div>
      <h3 className="mt-3 text-xl font-semibold tracking-tight text-ink">
        {project.title}
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">
        {project.summary}
      </p>
      {project.skills.length > 0 || project.technologies.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.skills.slice(0, 3).map((skill) => (
            <span
              key={skill.id}
              className="border border-line bg-foam px-2 py-0.5 text-xs text-ink-soft"
            >
              {skill.name}
            </span>
          ))}
          {project.technologies.slice(0, 3).map((tech) => (
            <span
              key={tech.id}
              className="border border-line bg-foam px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-soft"
            >
              {tech.name}
            </span>
          ))}
        </div>
      ) : null}
      {project.pathways.length > 0 ? (
        <div className="mt-4 border-t border-line pt-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft/60">
            Used in
          </p>
          <ul className="mt-2 space-y-1.5">
            {project.pathways.map((pathway) => (
              <li key={pathway.id}>
                <Link
                  to="/pathways/$slug"
                  params={{ slug: pathway.slug }}
                  className="text-sm text-leaf-deep transition-colors hover:text-ink"
                >
                  {pathway.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-4 text-sm text-ink-soft/60">
          Not linked to a published pathway yet.
        </p>
      )}
    </article>
  );
}
