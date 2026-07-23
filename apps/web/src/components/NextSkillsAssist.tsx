import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { NextSkillsAssistResult } from "@linuxdive/shared";
import { fetchNextSkillsAssist } from "../lib/api";

export function NextSkillsAssist({
  pathwaySlug,
  completedStepIds,
  auto = false,
  title = "What should I learn next?",
}: {
  pathwaySlug?: string;
  completedStepIds?: string[];
  auto?: boolean;
  title?: string;
}) {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<NextSkillsAssistResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(nextMessage?: string) {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNextSkillsAssist({
        message: nextMessage?.trim() || undefined,
        pathwaySlug,
        completedStepIds,
      });
      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Assist failed");
    } finally {
      setLoading(false);
    }
  }

  const completedKey = (completedStepIds ?? []).join("|");

  useEffect(() => {
    if (!auto || !pathwaySlug) return;
    void run();
  }, [auto, pathwaySlug, completedKey]);

  return (
    <section className="border border-line bg-mist p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft/70">
        Assist
      </p>
      <h2 className="mt-2 text-xl font-semibold text-ink">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
        Suggestions come from published pathway data only—never invented
        roadmaps.
      </p>

      {!auto ? (
        <form
          className="mt-4 space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            void run(message);
          }}
        >
          <label className="block text-sm">
            <span className="mb-1 block text-ink-soft">
              What do you already know?
            </span>
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={3}
              placeholder='e.g. "I know Linux and Git."'
              className="w-full border border-line bg-mist/80 px-3 py-2 text-sm outline-none focus:border-leaf"
            />
          </label>
          <button
            type="submit"
            disabled={loading || !message.trim()}
            className="inline-flex items-center bg-leaf px-4 py-2 text-sm font-semibold text-white transition hover:bg-leaf-deep disabled:opacity-40"
          >
            {loading ? "Checking catalog…" : "Suggest next skills"}
          </button>
        </form>
      ) : null}

      {auto ? (
        <button
          type="button"
          disabled={loading}
          onClick={() => void run()}
          className="mt-4 text-sm font-semibold text-leaf-deep hover:underline disabled:opacity-40"
        >
          {loading ? "Updating…" : "Refresh suggestions"}
        </button>
      ) : null}

      {error ? (
        <p className="mt-4 text-sm text-copper" role="alert">
          {error}
        </p>
      ) : null}

      {result ? (
        <div className="mt-5 space-y-4">
          <p className="text-sm leading-relaxed text-ink-soft">{result.summary}</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft/60">
            Source: {result.source === "rules+ai" ? "catalog + AI phrasing" : "catalog rules"}
          </p>

          {result.matchedTechnologies.length > 0 ? (
            <p className="text-xs text-ink-soft">
              Matched tools:{" "}
              {result.matchedTechnologies.map((tech) => tech.name).join(", ")}
            </p>
          ) : null}

          <ul className="space-y-3">
            {result.suggestions.map((item) => (
              <li key={`${item.pathway.id}-${item.stepId}`} className="border-t border-line pt-3">
                <p className="font-semibold text-ink">{item.skill.name}</p>
                <p className="mt-1 text-sm text-ink-soft">{item.reasons[0]}</p>
                <Link
                  to="/pathways/$slug"
                  params={{ slug: item.pathway.slug }}
                  hash="roadmap"
                  className="mt-2 inline-block text-sm font-semibold text-leaf-deep hover:underline"
                >
                  Open {item.pathway.title} roadmap
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
