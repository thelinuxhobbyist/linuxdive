import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { adminChangePassword, adminMe } from "../../lib/admin-api";

export function AdminChangePasswordPage() {
  const navigate = useNavigate();
  const [mustChange, setMustChange] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    adminMe()
      .then((session) => {
        if (!active) return;
        if (!session.authenticated) {
          void navigate({ to: "/admin/login" });
          return;
        }
        setMustChange(Boolean(session.admin?.mustChangePassword));
        setChecking(false);
      })
      .catch(() => {
        if (active) void navigate({ to: "/admin/login" });
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (newPassword !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await adminChangePassword({
        currentPassword: mustChange ? undefined : currentPassword,
        newPassword,
      });
      await navigate({ to: "/admin/pathways" });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not change password");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <main className="mx-auto max-w-md px-5 py-16">
        <p className="font-mono text-sm text-ink-soft">Loading…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-5 py-16">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
        Account
      </p>
      <h1 className="mt-3 text-4xl font-semibold text-ink">
        {mustChange ? "Choose a new password" : "Change password"}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        {mustChange
          ? "Your temporary password must be changed before you can use the admin panel."
          : "Update the password for your admin account."}
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        {!mustChange ? (
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-ink">
              Current password
            </span>
            <input
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              autoComplete="current-password"
              className="w-full border border-line bg-mist/80 px-4 py-3 text-sm outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20"
              required
            />
          </label>
        ) : null}
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-ink">
            New password
          </span>
          <input
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            autoComplete="new-password"
            minLength={10}
            className="w-full border border-line bg-mist/80 px-4 py-3 text-sm outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20"
            required
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-ink">
            Confirm new password
          </span>
          <input
            type="password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            autoComplete="new-password"
            minLength={10}
            className="w-full border border-line bg-mist/80 px-4 py-3 text-sm outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20"
            required
          />
        </label>

        {error ? (
          <p className="text-sm text-copper" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center bg-leaf px-5 py-3 text-sm font-semibold text-white transition hover:bg-leaf-deep disabled:opacity-40"
        >
          {loading ? "Saving…" : "Save password"}
        </button>
      </form>
    </main>
  );
}
