import { Link } from "@tanstack/react-router";
import type { PathwayRecommendation } from "@linuxdive/shared";
import { formatHours } from "../lib/api";
import { DifficultyBadge } from "./DifficultyBadge";

export function RecommendationCard({
  recommendation,
  rank,
}: {
  recommendation: PathwayRecommendation;
  rank: number;
}) {
  const { pathway, reasons, remainingTechnologies } = recommendation;

  return (
    <article className="border-b border-line py-8 first:border-t">
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between md:gap-10">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
            Recommendation {rank}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h3 className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">
              {pathway.title}
            </h3>
            <DifficultyBadge value={pathway.difficulty} />
          </div>
          <p className="mt-3 text-base leading-relaxed text-ink-soft">
            {pathway.overview}
          </p>

          <ul className="mt-5 space-y-2">
            {reasons.map((reason) => (
              <li
                key={reason}
                className="flex gap-3 text-sm leading-relaxed text-ink-soft"
              >
                <span
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf"
                  aria-hidden
                />
                <span>{reason}</span>
              </li>
            ))}
          </ul>

          {remainingTechnologies.length > 0 ? (
            <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft/70">
              Still ahead:{" "}
              <span className="normal-case tracking-normal text-ink-soft">
                {remainingTechnologies
                  .map((tech) => tech.name)
                  .slice(0, 5)
                  .join(" · ")}
                {remainingTechnologies.length > 5 ? "…" : ""}
              </span>
            </p>
          ) : null}
        </div>

        <div className="shrink-0 space-y-3 md:pt-8 md:text-right">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink-soft/80">
            {formatHours(pathway.estimatedHours)}
          </p>
          <Link
            to="/pathways/$slug"
            params={{ slug: pathway.slug }}
            className="inline-flex items-center bg-leaf px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-leaf-deep"
          >
            Open pathway
          </Link>
        </div>
      </div>
    </article>
  );
}
