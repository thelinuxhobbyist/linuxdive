import { Link } from "@tanstack/react-router";
import type { PathwaySummary } from "@linuxdive/shared";
import { formatHours } from "../lib/api";
import { DifficultyBadge } from "./DifficultyBadge";

export function PathwayCard({
  pathway,
  compact = false,
}: {
  pathway: PathwaySummary;
  compact?: boolean;
}) {
  return (
    <Link
      to="/pathways/$slug"
      params={{ slug: pathway.slug }}
      className={`group block border border-line bg-mist transition-colors hover:border-leaf/50 hover:bg-sand ${
        compact ? "p-4" : "p-5 md:p-6"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <DifficultyBadge value={pathway.difficulty} />
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft/70">
          {formatHours(pathway.estimatedHours)}
        </span>
      </div>
      <h3
        className={`mt-3 font-semibold tracking-tight text-ink transition-colors group-hover:text-leaf-deep ${
          compact ? "text-lg" : "text-xl"
        }`}
      >
        {pathway.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        {pathway.overview}
      </p>
      <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-leaf-deep opacity-0 transition-opacity group-hover:opacity-100">
        Open roadmap →
      </p>
    </Link>
  );
}
