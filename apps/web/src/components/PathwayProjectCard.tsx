import type { Project } from "@linuxdive/shared";
import { formatHours } from "../lib/api";
import { DifficultyBadge } from "./DifficultyBadge";

export function PathwayProjectCard({ project }: { project: Project }) {
  return (
    <article className="flex h-full flex-col border border-line bg-mist p-5 transition-colors hover:border-leaf/45 hover:bg-sand md:p-6">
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

      {project.skills.length > 0 ? (
        <div className="mt-4 border-t border-line pt-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft/60">
            Skills you&apos;ll practise
          </p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {project.skills.map((skill) => (
              <li
                key={skill.id}
                className="border border-line bg-foam px-2 py-0.5 text-xs text-ink-soft"
              >
                {skill.name}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {project.technologies.length > 0 ? (
        <div className={project.skills.length > 0 ? "mt-3" : "mt-4 border-t border-line pt-4"}>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft/60">
            Technologies used
          </p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {project.technologies.map((tech) => (
              <li
                key={tech.id}
                className="border border-line bg-foam px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-soft"
              >
                {tech.name}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}
