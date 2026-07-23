import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { PathwayDetail, RoadmapStepStatus } from "@linuxdive/shared";
import { DifficultyBadge } from "../components/DifficultyBadge";
import { DistroSwitcher } from "../components/DistroSwitcher";
import { NextSkillsAssist } from "../components/NextSkillsAssist";
import { PathwayProjectCard } from "../components/PathwayProjectCard";
import { ResourceList } from "../components/ResourceList";
import { RoadmapStep } from "../components/RoadmapStep";
import { useAuth } from "../lib/auth";
import {
  fetchPathwayProgress,
  savePathwayProgressRemote,
} from "../lib/auth-api";
import { fetchPathway, formatHours } from "../lib/api";
import {
  clearPathwayProgress,
  currentStepIdFromProgress,
  loadPathwayProgress,
  mergeCompletedStepIds,
  pathwayCompletionPercent,
  savePathwayProgress,
  toggleStepComplete,
  type PathwayProgress,
} from "../lib/progress";

export function PathwayPage({ slug }: { slug: string }) {
  const { user, loading: authLoading } = useAuth();
  const [pathway, setPathway] = useState<PathwayDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [openStepId, setOpenStepId] = useState<string | null>(null);
  const [progress, setProgress] = useState<PathwayProgress>({
    completedStepIds: [],
  });
  const [syncState, setSyncState] = useState<"local" | "synced" | "syncing">(
    "local",
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setPathway(null);
    setOpenStepId(null);
    setProgress(loadPathwayProgress(slug));
    setSyncState("local");

    async function load() {
      try {
        const data = await fetchPathway(slug);
        if (!active) return;
        setPathway(data);

        const local = loadPathwayProgress(slug);
        let completedStepIds = local.completedStepIds;

        if (user) {
          setSyncState("syncing");
          try {
            const remote = await fetchPathwayProgress(slug);
            completedStepIds = mergeCompletedStepIds(
              local.completedStepIds,
              remote.completedStepIds,
            );
            const merged = { completedStepIds };
            savePathwayProgress(slug, merged);
            await savePathwayProgressRemote(slug, completedStepIds, false);
            if (active) setSyncState("synced");
          } catch {
            if (active) setSyncState("local");
          }
        }

        if (!active) return;
        setProgress({ completedStepIds });
        const current =
          currentStepIdFromProgress(
            data.steps.map((step) => step.id),
            completedStepIds,
          ) ??
          data.steps[0]?.id ??
          null;
        setOpenStepId(current);
      } catch (err: unknown) {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load pathway");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    if (!authLoading) {
      void load();
    }

    return () => {
      active = false;
    };
  }, [slug, user, authLoading]);

  const orderedStepIds = useMemo(
    () => pathway?.steps.map((step) => step.id) ?? [],
    [pathway],
  );

  const currentStepId = useMemo(
    () => currentStepIdFromProgress(orderedStepIds, progress.completedStepIds),
    [orderedStepIds, progress.completedStepIds],
  );

  const percentComplete = useMemo(
    () => pathwayCompletionPercent(orderedStepIds, progress.completedStepIds),
    [orderedStepIds, progress.completedStepIds],
  );

  const stepStatuses = useMemo(() => {
    const map = new Map<string, RoadmapStepStatus>();
    if (!pathway) return map;
    const completed = new Set(progress.completedStepIds);
    pathway.steps.forEach((step) => {
      if (completed.has(step.id)) map.set(step.id, "complete");
      else if (step.id === currentStepId) map.set(step.id, "current");
      else map.set(step.id, "upcoming");
    });
    return map;
  }, [pathway, progress.completedStepIds, currentStepId]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (!orderedStepIds.length) return;

      if (e.key === "j" || e.key === "ArrowDown") {
        setOpenStepId((curr) => {
          const idx = orderedStepIds.indexOf(curr ?? "");
          const nextIdx = idx < orderedStepIds.length - 1 ? idx + 1 : 0;
          return orderedStepIds[nextIdx] ?? null;
        });
      } else if (e.key === "k" || e.key === "ArrowUp") {
        setOpenStepId((curr) => {
          const idx = orderedStepIds.indexOf(curr ?? "");
          const prevIdx = idx > 0 ? idx - 1 : orderedStepIds.length - 1;
          return orderedStepIds[prevIdx] ?? null;
        });
      } else if (e.key === "c" && openStepId) {
        handleToggleComplete(openStepId);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [orderedStepIds, openStepId, progress]);

  function updateProgress(next: PathwayProgress) {
    setProgress(next);
    savePathwayProgress(slug, next);
    if (user) {
      setSyncState("syncing");
      void savePathwayProgressRemote(slug, next.completedStepIds, false)
        .then(() => setSyncState("synced"))
        .catch(() => setSyncState("local"));
    } else {
      setSyncState("local");
    }
  }

  function handleToggleComplete(stepId: string) {
    const next = toggleStepComplete(progress, stepId);
    updateProgress(next);
    const nextCurrent =
      currentStepIdFromProgress(orderedStepIds, next.completedStepIds) ??
      orderedStepIds[orderedStepIds.length - 1] ??
      null;
    setOpenStepId(nextCurrent);
  }

  function handleResetProgress() {
    clearPathwayProgress(slug);
    updateProgress({ completedStepIds: [] });
    setOpenStepId(orderedStepIds[0] ?? null);
  }

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-16 md:px-8">
        <p className="font-mono text-sm text-ink-soft">Loading pathway…</p>
      </main>
    );
  }

  if (error || !pathway) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-16 md:px-8">
        <p className="text-copper" role="alert">
          {error ?? "Pathway not found"}
        </p>
        <Link to="/" className="mt-4 inline-block text-sm text-leaf-deep underline">
          Back home
        </Link>
      </main>
    );
  }

  const completedCount = progress.completedStepIds.filter((id) =>
    orderedStepIds.includes(id),
  ).length;

  return (
    <main>
      <section className="surface-hero">
        <div className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
          <Link
            to="/"
            hash="featured"
            className="font-mono text-xs uppercase tracking-[0.14em] text-ink-soft transition-colors hover:text-leaf-deep"
          >
            ← Pathways
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <DifficultyBadge value={pathway.difficulty} />
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-ink-soft">
              {formatHours(pathway.estimatedHours)}
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-ink-soft/70">
              {pathway.steps.length} roadmap steps
            </span>
            {pathway.steps.length > 0 ? (
              <span className="font-mono text-xs uppercase tracking-[0.14em] text-leaf-deep">
                {percentComplete}% complete
              </span>
            ) : null}
          </div>

          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-leaf-deep">
            What is this pathway?
          </p>
          <h1 className="mt-2 max-w-3xl text-4xl font-semibold tracking-tight text-ink md:text-5xl">
            {pathway.title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">
            {pathway.overview}
          </p>

          {pathway.technologies.length > 0 ? (
            <ul className="mt-8 flex flex-wrap gap-2">
              {pathway.technologies.map((tech) => (
                <li
                  key={tech.id}
                  className="border border-line bg-white/5 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft"
                >
                  {tech.name}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-12 md:px-8 md:py-14 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-14">
        <div className="min-w-0 space-y-16">
          <section id="why" className="scroll-mt-24">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
              Why does it matter?
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
              Why this pathway matters
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-soft">
              {pathway.whyItMatters}
            </p>
          </section>

          <section id="roadmap" className="scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
                  What do I learn?
                </p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-ink md:text-3xl">
                  Roadmap
                </h2>
              </div>
              <DistroSwitcher />
            </div>
            <p className="mt-2 max-w-2xl text-sm text-ink-soft">
              Follow this sequence. Use hotkeys <kbd className="px-1.5 py-0.5 bg-mist border border-line rounded text-xs font-mono">j</kbd>/<kbd className="px-1.5 py-0.5 bg-mist border border-line rounded text-xs font-mono">k</kbd> to move between steps, and <kbd className="px-1.5 py-0.5 bg-mist border border-line rounded text-xs font-mono">c</kbd> to toggle completion.
            </p>

            {pathway.steps.length > 0 ? (
              <div className="mt-6 border border-line bg-mist p-4 md:p-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft/70">
                      Your progress
                    </p>
                    <p className="mt-1 text-2xl font-semibold tracking-tight text-ink">
                      {percentComplete}%
                    </p>
                    <p className="mt-1 text-sm text-ink-soft">
                      {completedCount} of {pathway.steps.length} steps complete
                      {currentStepId
                        ? ` · current: ${
                            pathway.steps.find((s) => s.id === currentStepId)
                              ?.title ?? "next"
                          }`
                        : " · pathway complete"}
                    </p>
                    <p className="mt-2 text-xs text-ink-soft/70">
                      {user ? (
                        syncState === "syncing" ? (
                          "Syncing to your account…"
                        ) : syncState === "synced" ? (
                          "Synced to your account"
                        ) : (
                          "Saved on this device (sync paused)"
                        )
                      ) : (
                        <>
                          Saved on this device.{" "}
                          <Link
                            to="/login"
                            className="font-semibold text-leaf-deep hover:underline"
                          >
                            Sign in to sync
                          </Link>
                        </>
                      )}
                    </p>
                  </div>
                  {completedCount > 0 ? (
                    <button
                      type="button"
                      onClick={handleResetProgress}
                      className="text-sm text-ink-soft transition-colors hover:text-copper"
                    >
                      Reset progress
                    </button>
                  ) : null}
                </div>
                <div
                  className="mt-4 h-2 overflow-hidden border border-line bg-foam"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percentComplete}
                  aria-label="Pathway completion"
                >
                  <div
                    className="h-full bg-leaf transition-[width] duration-300"
                    style={{ width: `${percentComplete}%` }}
                  />
                </div>
              </div>
            ) : null}

            <ol className="mt-8">
              {pathway.steps.map((step, index) => (
                <RoadmapStep
                  key={step.id}
                  step={step}
                  status={stepStatuses.get(step.id) ?? "upcoming"}
                  isLast={index === pathway.steps.length - 1}
                  open={openStepId === step.id}
                  onToggle={() => {
                    setOpenStepId((current) =>
                      current === step.id ? null : step.id,
                    );
                  }}
                  onToggleComplete={() => handleToggleComplete(step.id)}
                />
              ))}
            </ol>

            <div className="mt-10">
              <NextSkillsAssist
                pathwaySlug={pathway.slug}
                completedStepIds={progress.completedStepIds}
                auto
                title="What should I learn next on this pathway?"
              />
            </div>
          </section>

          <section id="projects" className="scroll-mt-24">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
              What should I build?
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
              Projects
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-ink-soft">
              Turn roadmap skills into evidence you can show.
            </p>
            {pathway.projects.length === 0 ? (
              <p className="mt-4 text-sm text-ink-soft">No projects linked yet.</p>
            ) : (
              <ul className="mt-6 grid gap-3 md:grid-cols-2">
                {pathway.projects.map((project) => (
                  <li key={project.id}>
                    <PathwayProjectCard project={project} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section id="resources" className="scroll-mt-24">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
              Where should I learn it?
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
              Resources
            </h2>
            <p className="mt-2 mb-6 max-w-2xl text-sm leading-relaxed text-ink-soft">
              Curated material for this pathway—docs, books, courses, repos, and
              more. The roadmap says what to learn; these links say where.
            </p>
            <ResourceList resources={pathway.resources} />
          </section>

          <section id="outlook" className="scroll-mt-24">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
              Where can this lead?
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
              Future outlook
            </h2>
            <p className="mt-4 max-w-3xl border border-line bg-mist p-5 text-base leading-relaxed text-ink-soft md:p-6">
              {pathway.futureOutlook}
            </p>
          </section>

          <section id="next" className="scroll-mt-24 lg:hidden">
            <ContinueJourney pathways={pathway.relatedPathways} />
          </section>
        </div>

        <aside className="hidden lg:block lg:sticky lg:top-20 lg:self-start">
          <ContinueJourney pathways={pathway.relatedPathways} />
        </aside>
      </div>
    </main>
  );
}

function ContinueJourney({
  pathways,
}: {
  pathways: PathwayDetail["relatedPathways"];
}) {
  return (
    <div className="border border-line bg-mist p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft/70">
        Continue your journey
      </p>
      <h2 className="mt-2 text-lg font-semibold tracking-tight text-ink">
        Related pathways
      </h2>
      <p className="mt-2 text-sm text-ink-soft">
        What to explore next—or alongside this roadmap.
      </p>
      {pathways.length === 0 ? (
        <p className="mt-4 text-sm text-ink-soft/70">None linked yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-line border-t border-line">
          {pathways.map((related) => (
            <li key={related.id}>
              <Link
                to="/pathways/$slug"
                params={{ slug: related.slug }}
                className="block py-3 transition-colors hover:text-leaf-deep"
              >
                <span className="font-medium text-ink">{related.title}</span>
                <span className="mt-1 block text-sm leading-snug text-ink-soft">
                  {related.overview}
                </span>
                <span className="mt-2 inline-block font-mono text-[11px] uppercase tracking-[0.12em] text-leaf-deep">
                  Open pathway →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
