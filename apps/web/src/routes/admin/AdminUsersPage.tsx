import { useEffect, useState, type FormEvent } from "react";
import type { AdminPublic } from "@linuxdive/shared";
import {
  createAdminUser,
  deleteAdminUser,
  fetchAdminUsers,
  restoreAdminUser,
  revokeAdminUser,
} from "../../lib/admin-api";

export function AdminUsersPage() {
  const [admins, setAdmins] = useState<AdminPublic[]>([]);
  const [email, setEmail] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function reload() {
    setLoading(true);
    setError(null);
    try {
      setAdmins(await fetchAdminUsers());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load admins");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void reload();
  }, []);

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    try {
      await createAdminUser({ email, temporaryPassword });
      setEmail("");
      setTemporaryPassword("");
      setMessage(
        "Admin created. They must change the temporary password on first login.",
      );
      await reload();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Create failed");
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-5 py-10 md:px-8">
      <h1 className="text-3xl font-semibold text-ink">Admins</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Only the root admin can invite, revoke, or delete other admins.
      </p>

      <form
        onSubmit={onCreate}
        className="mt-8 space-y-3 border border-line bg-mist/40 p-5"
      >
        <h2 className="text-xl font-semibold text-ink">
          Invite admin
        </h2>
        <label className="block text-sm">
          <span className="mb-1 block text-ink-soft">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
            required
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-ink-soft">Temporary password</span>
          <input
            type="text"
            value={temporaryPassword}
            onChange={(event) => setTemporaryPassword(event.target.value)}
            minLength={10}
            className="w-full border border-line bg-foam px-3 py-2 outline-none focus:border-leaf"
            required
          />
        </label>
        <button
          type="submit"
          className="bg-leaf px-4 py-2 text-sm font-semibold text-white"
        >
          Create admin
        </button>
      </form>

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

      {loading ? (
        <p className="mt-8 font-mono text-sm text-ink-soft">Loading…</p>
      ) : (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {admins.map((admin) => (
            <li
              key={admin.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-medium text-ink">{admin.email}</p>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft/70">
                  {admin.role}
                  {admin.revoked ? " · revoked" : ""}
                  {admin.mustChangePassword ? " · must change password" : ""}
                </p>
              </div>
              {admin.role === "root" ? (
                <p className="text-sm text-ink-soft">Root account</p>
              ) : (
                <div className="flex flex-wrap gap-3 text-sm">
                  {admin.revoked ? (
                    <button
                      type="button"
                      className="font-semibold text-leaf-deep hover:underline"
                      onClick={() => {
                        void restoreAdminUser(admin.id)
                          .then(reload)
                          .catch((err: unknown) =>
                            setError(
                              err instanceof Error ? err.message : "Restore failed",
                            ),
                          );
                      }}
                    >
                      Restore
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="font-semibold text-copper hover:underline"
                      onClick={() => {
                        if (!window.confirm(`Revoke access for ${admin.email}?`)) {
                          return;
                        }
                        void revokeAdminUser(admin.id)
                          .then(reload)
                          .catch((err: unknown) =>
                            setError(
                              err instanceof Error ? err.message : "Revoke failed",
                            ),
                          );
                      }}
                    >
                      Revoke
                    </button>
                  )}
                  <button
                    type="button"
                    className="font-semibold text-copper hover:underline"
                    onClick={() => {
                      if (!window.confirm(`Delete ${admin.email}?`)) return;
                      void deleteAdminUser(admin.id)
                        .then(reload)
                        .catch((err: unknown) =>
                          setError(
                            err instanceof Error ? err.message : "Delete failed",
                          ),
                        );
                    }}
                  >
                    Delete
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
