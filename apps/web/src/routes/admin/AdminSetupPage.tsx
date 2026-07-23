import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ROOT_ADMIN_EMAIL } from "@linuxdive/shared";
import { adminSetup, fetchAdminSetupStatus } from "../../lib/admin-api";

export function AdminSetupPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    fetchAdminSetupStatus()
      .then((status) => {
        if (!active) return;
        if (!status.needsSetup) {
          void navigate({ to: "/admin/login" });
          return;
        }
        setChecking(false);
      })
      .catch(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await adminSetup(ROOT_ADMIN_EMAIL, password);
      await navigate({ to: "/admin/pathways" });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Setup failed");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <main className="mx-auto max-w-md px-5 py-16">
        <p className="font-mono text-sm text-ink-soft">Checking setup…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-5 py-16">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
        Root setup
      </p>
      <h1 className="mt-3 text-4xl font-semibold text-ink">
        Set your password
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        Create the first root admin password for{" "}
        <span className="font-medium text-ink">{ROOT_ADMIN_EMAIL}</span>.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-ink">Email</span>
          <input
            type="email"
            value={ROOT_ADMIN_EMAIL}
            disabled
            className="w-full border border-line bg-mist/50 px-4 py-3 text-sm text-ink-soft"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-ink">
            New password
          </span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            minLength={10}
            className="w-full border border-line bg-mist/80 px-4 py-3 text-sm outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20"
            required
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-ink">
            Confirm password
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
          disabled={loading || !password || !confirm}
          className="inline-flex w-full items-center justify-center bg-leaf px-5 py-3 text-sm font-semibold text-white transition hover:bg-leaf-deep disabled:opacity-40"
        >
          {loading ? "Saving…" : "Create root password"}
        </button>
      </form>

      <p className="mt-6 text-sm text-ink-soft">
        Already set up?{" "}
        <Link to="/admin/login" className="text-leaf-deep underline">
          Sign in
        </Link>
      </p>
    </main>
  );
}
