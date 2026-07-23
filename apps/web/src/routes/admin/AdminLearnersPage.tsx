import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import type {
  AdminLearnerDetail,
  AdminLearnerSummary,
} from "@linuxdive/shared";
import {
  clearAdminLearnerPathwayProgress,
  clearAdminLearnerProgress,
  deleteAdminLearner,
  fetchAdminLearner,
  fetchAdminLearners,
} from "../../lib/admin-api";

export function AdminLearnersPage() {
  const [users, setUsers] = useState<AdminLearnerSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<AdminLearnerDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);

  async function reloadList() {
    setLoading(true);
    setError(null);
    try {
      setUsers(await fetchAdminLearners());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load learners");
    } finally {
      setLoading(false);
    }
  }

  async function loadDetail(id: string) {
    setSelectedId(id);
    setDetailLoading(true);
    setError(null);
    try {
      setDetail(await fetchAdminLearner(id));
    } catch (err: unknown) {
      setDetail(null);
      setError(err instanceof Error ? err.message : "Failed to load learner");
    } finally {
      setDetailLoading(false);
    }
  }

  useEffect(() => {
    void reloadList();
  }, []);

  async function onDelete(user: AdminLearnerSummary | AdminLearnerDetail) {
    if (
      !window.confirm(
        `Delete account ${user.email}? This removes their synced progress permanently.`,
      )
    ) {
      return;
    }
    setError(null);
    setMessage(null);
    try {
      await deleteAdminLearner(user.id);
      setMessage(`Deleted ${user.email}.`);
      if (selectedId === user.id) {
        setSelectedId(null);
        setDetail(null);
      }
      await reloadList();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  async function onClearAllProgress(user: AdminLearnerDetail) {
    if (
      !window.confirm(
        `Clear all synced pathway progress for ${user.email}? The account stays.`,
      )
    ) {
      return;
    }
    setError(null);
    setMessage(null);
    try {
      await clearAdminLearnerProgress(user.id);
      setMessage(`Cleared progress for ${user.email}.`);
      await loadDetail(user.id);
      await reloadList();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Clear failed");
    }
  }

  async function onClearPathway(
    user: AdminLearnerDetail,
    pathwayId: string,
    pathwayTitle: string,
  ) {
    if (
      !window.confirm(
        `Clear ${pathwayTitle} progress for ${user.email}?`,
      )
    ) {
      return;
    }
    setError(null);
    setMessage(null);
    try {
      await clearAdminLearnerPathwayProgress(user.id, pathwayId);
      setMessage(`Cleared ${pathwayTitle} progress.`);
      await loadDetail(user.id);
      await reloadList();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Clear failed");
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 md:px-8">
      <h1 className="text-3xl font-semibold text-ink">Learners</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Registered public accounts (not CMS admins). View progress, clear synced
        data, or delete an account.
      </p>

      {error ? (
        <p className="mt-4 text-sm text-copper" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="mt-4 text-sm text-leaf-deep" role="status">
          {message}
        </p>
      ) : null}

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <section className="border border-line bg-mist/40 p-5">
          <h2 className="text-xl font-semibold text-ink">Registered users</h2>
          {loading ? (
            <p className="mt-4 font-mono text-sm text-ink-soft">Loading…</p>
          ) : users.length === 0 ? (
            <p className="mt-4 text-sm text-ink-soft">
              No learner accounts yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-line border-t border-line">
              {users.map((user) => {
                const active = selectedId === user.id;
                return (
                  <li key={user.id}>
                    <button
                      type="button"
                      onClick={() => void loadDetail(user.id)}
                      className={`flex w-full flex-col items-start gap-1 px-1 py-3 text-left transition-colors ${
                        active ? "bg-leaf/10" : "hover:bg-foam"
                      }`}
                    >
                      <span className="font-medium text-ink">
                        {user.displayName || user.email}
                      </span>
                      <span className="text-sm text-ink-soft">{user.email}</span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft/70">
                        {user.pathwayProgressCount} pathways ·{" "}
                        {user.totalCompletedSteps} steps · joined{" "}
                        {user.createdAt.slice(0, 10)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="border border-line bg-mist/40 p-5">
          <h2 className="text-xl font-semibold text-ink">Account detail</h2>
          {!selectedId ? (
            <p className="mt-4 text-sm text-ink-soft">
              Select a learner to inspect progress and manage the account.
            </p>
          ) : detailLoading ? (
            <p className="mt-4 font-mono text-sm text-ink-soft">Loading…</p>
          ) : detail ? (
            <div className="mt-4 space-y-5">
              <div>
                <p className="text-lg font-semibold text-ink">
                  {detail.displayName || "Learner"}
                </p>
                <p className="text-sm text-ink-soft">{detail.email}</p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft/70">
                  Joined {detail.createdAt.slice(0, 10)} · id {detail.id}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => void onClearAllProgress(detail)}
                  className="border border-line px-3 py-2 text-sm text-ink-soft transition hover:border-copper hover:text-copper"
                  disabled={detail.progress.length === 0}
                >
                  Clear all progress
                </button>
                <button
                  type="button"
                  onClick={() => void onDelete(detail)}
                  className="border border-copper/40 bg-copper/5 px-3 py-2 text-sm font-medium text-copper transition hover:bg-copper/10"
                >
                  Delete account
                </button>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-ink">
                  Synced pathway progress
                </h3>
                {detail.progress.length === 0 ? (
                  <p className="mt-2 text-sm text-ink-soft">
                    No synced progress yet.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {detail.progress.map((item) => {
                      const percent =
                        item.totalSteps > 0
                          ? Math.round(
                              (item.completedCount / item.totalSteps) * 100,
                            )
                          : 0;
                      return (
                        <li
                          key={item.pathwayId}
                          className="border border-line bg-foam px-3 py-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="font-medium text-ink">
                                {item.pathwayTitle}
                              </p>
                              <p className="mt-1 text-sm text-ink-soft">
                                {item.completedCount} / {item.totalSteps} steps
                                ({percent}%)
                              </p>
                              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft/60">
                                Updated {item.updatedAt.slice(0, 10)}
                              </p>
                            </div>
                            <div className="flex flex-col items-end gap-2 text-sm">
                              <Link
                                to="/pathways/$slug"
                                params={{ slug: item.pathwaySlug }}
                                className="text-leaf-deep hover:underline"
                              >
                                Open pathway
                              </Link>
                              <button
                                type="button"
                                onClick={() =>
                                  void onClearPathway(
                                    detail,
                                    item.pathwayId,
                                    item.pathwayTitle,
                                  )
                                }
                                className="text-ink-soft hover:text-copper"
                              >
                                Clear
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-ink-soft">Learner not found.</p>
          )}
        </section>
      </div>
    </main>
  );
}
