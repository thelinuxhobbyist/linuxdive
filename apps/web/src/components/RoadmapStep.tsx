import type { PathwayStep, RoadmapStepStatus } from "@linuxdive/shared";
import { formatHours } from "../lib/api";
import { DifficultyBadge } from "./DifficultyBadge";

const statusStyles: Record<
  RoadmapStepStatus,
  { node: string; card: string; label: string }
> = {
  complete: {
    node: "border-leaf bg-leaf text-white",
    card: "border-leaf/30 bg-leaf/5 opacity-90",
    label: "Complete",
  },
  current: {
    node: "border-leaf bg-leaf/15 text-leaf-deep ring-4 ring-leaf/15",
    card: "border-leaf/50 bg-mist",
    label: "Current",
  },
  upcoming: {
    node: "border-line bg-foam text-ink-soft",
    card: "border-line bg-foam",
    label: "Up next",
  },
  locked: {
    node: "border-line bg-sand text-ink-soft/50",
    card: "border-line bg-sand/60 opacity-70",
    label: "Locked",
  },
};

export function RoadmapStep({
  step,
  open,
  onToggle,
  status = "upcoming",
  isLast = false,
  onToggleComplete,
}: {
  step: PathwayStep;
  open: boolean;
  onToggle: () => void;
  /** Journey state derived from local progress. */
  status?: RoadmapStepStatus;
  isLast?: boolean;
  onToggleComplete?: () => void;
}) {
  const styles = statusStyles[status];
  const interactive = status !== "locked";
  const isComplete = status === "complete";

  return (
    <li className="relative flex gap-4 pb-2">
      <div className="relative flex w-10 shrink-0 flex-col items-center">
        <button
          type="button"
          onClick={onToggleComplete}
          disabled={!onToggleComplete || !interactive}
          className={`relative z-10 flex h-10 w-10 items-center justify-center border text-xs font-mono font-semibold transition enabled:hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:cursor-default ${styles.node}`}
          aria-label={
            isComplete
              ? `Mark ${step.title} as incomplete`
              : `Mark ${step.title} as complete`
          }
          aria-pressed={isComplete}
        >
          {isComplete ? "✓" : step.position}
        </button>
        {!isLast ? (
          <span
            className={`absolute top-10 bottom-0 w-px ${
              isComplete ? "bg-leaf/40" : "bg-line"
            }`}
            aria-hidden
          />
        ) : null}
      </div>

      <div className={`mb-4 min-w-0 flex-1 border ${styles.card}`}>
        <button
          type="button"
          onClick={interactive ? onToggle : undefined}
          disabled={!interactive}
          className="w-full px-4 py-3 text-left transition-colors enabled:hover:bg-mist/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf disabled:cursor-default"
          aria-expanded={open}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft/70">
                  {step.stepType === "milestone" ? "Milestone" : "Skill"}
                  {" · "}
                  {styles.label}
                </p>
                {step.difficulty ? (
                  <DifficultyBadge value={step.difficulty} />
                ) : null}
                {step.estimatedHours != null ? (
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft/70">
                    {formatHours(step.estimatedHours)}
                  </span>
                ) : null}
              </div>
              <h3 className="mt-1 text-lg font-semibold tracking-tight text-ink md:text-xl">
                {step.title}
              </h3>
            </div>
            {interactive ? (
              <span className="shrink-0 font-mono text-xs text-ink-soft">
                {open ? "Hide" : "Details"}
              </span>
            ) : null}
          </div>
        </button>

        {open && interactive ? (
          <div className="space-y-3 border-t border-line px-4 py-3">
            {step.summary ? (
              <p className="text-sm leading-relaxed text-ink-soft">
                {step.summary}
              </p>
            ) : null}
            {step.skill?.description ? (
              <p className="text-sm leading-relaxed text-ink-soft/90">
                {step.skill.description}
              </p>
            ) : null}
            {onToggleComplete ? (
              <button
                type="button"
                onClick={onToggleComplete}
                className="text-sm font-semibold text-leaf-deep hover:underline"
              >
                {isComplete ? "Mark as incomplete" : "Mark as complete"}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  );
}
