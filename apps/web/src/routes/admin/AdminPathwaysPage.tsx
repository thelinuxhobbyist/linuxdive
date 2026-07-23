import { useEffect, useState } from "react";
import type { AdminPathwaySummary } from "@linuxdive/shared";
import { Link } from "@tanstack/react-router";
import {
  deleteAdminPathway,
  fetchAdminPathways,
} from "../../lib/admin-api";
import { DifficultyBadge } from "../../components/DifficultyBadge";

export function AdminPathwaysPage() {
  const [pathways, setPathways] = useState<AdminPathwaySummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setPathways(await fetchAdminPathways());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load pathways");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function onDelete(pathway: AdminPathwaySummary) {
    if (!window.confirm(`Delete “${pathway.title}”? This cannot be undone.`)) {
      return;
    }
    try {
      await deleteAdminPathway(pathway.id);
      await load();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-10 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-ink">
            Pathways
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            Create, edit, publish, and structure roadmaps.
          </p>
        </div>
        <Link
          to="/admin/pathways/new"
          className="inline-flex items-center bg-leaf px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-deep"
        >
          New pathway
        </Link>
      </div>

      {error ? (
        <p className="mt-6 text-sm text-copper" role="alert">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className="mt-8 font-mono text-sm text-ink-soft">Loading…</p>
      ) : (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {pathways.map((pathway) => (
            <li
              key={pathway.id}
              className="flex flex-col gap-3 py-5 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl font-semibold text-ink">
                    {pathway.title}
                  </h2>
                  <DifficultyBadge value={pathway.difficulty} />
                  <span
                    className={`font-mono text-[11px] uppercase tracking-[0.14em] ${
                      pathway.published ? "text-leaf-deep" : "text-copper"
                    }`}
                  >
                    {pathway.published ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs text-ink-soft/80">
                  /{pathway.slug}
                </p>
              </div>
              <div className="flex gap-3 text-sm">
                <Link
                  to="/admin/pathways/$id"
                  params={{ id: pathway.id }}
                  className="font-semibold text-leaf-deep hover:underline"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => void onDelete(pathway)}
                  className="font-semibold text-copper hover:underline"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
