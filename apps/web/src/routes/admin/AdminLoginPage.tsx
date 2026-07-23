import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ROOT_ADMIN_EMAIL } from "@linuxdive/shared";
import {
  adminLogin,
  adminMe,
  fetchAdminSetupStatus,
} from "../../lib/admin-api";

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([fetchAdminSetupStatus(), adminMe()])
      .then(([setup, session]) => {
        if (!active) return;
        if (setup.needsSetup) {
          void navigate({ to: "/admin/setup" });
          return;
        }
        if (session.authenticated) {
          if (session.admin?.mustChangePassword) {
            void navigate({ to: "/admin/change-password" });
          } else {
            void navigate({ to: "/admin/pathways" });
          }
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
    setLoading(true);
    setError(null);
    try {
      const admin = await adminLogin(email, password);
      if (admin.mustChangePassword) {
        await navigate({ to: "/admin/change-password" });
      } else {
        await navigate({ to: "/admin/pathways" });
      }
    } catch (err: unknown) {
      const needsSetup =
        err instanceof Error &&
        (err as Error & { needsSetup?: boolean }).needsSetup;
      if (needsSetup) {
        await navigate({ to: "/admin/setup" });
        return;
      }
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <main className="mx-auto max-w-md px-5 py-16">
        <p className="font-mono text-sm text-ink-soft">Checking admin status…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-5 py-16">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
        Admin
      </p>
      <h1 className="mt-3 text-4xl font-semibold text-ink">
        Sign in
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        Use your admin email and password to manage LinuxDive content.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-ink">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="username"
            placeholder={ROOT_ADMIN_EMAIL}
            className="w-full border border-line bg-mist/80 px-4 py-3 text-sm outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20"
            required
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-ink">
            Password
          </span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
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
          disabled={loading || !email || !password}
          className="inline-flex w-full items-center justify-center bg-leaf px-5 py-3 text-sm font-semibold text-white transition hover:bg-leaf-deep disabled:opacity-40"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-sm text-ink-soft">
        First-time root setup?{" "}
        <Link to="/admin/setup" className="text-leaf-deep underline">
          Set your password
        </Link>
      </p>
    </main>
  );
}
