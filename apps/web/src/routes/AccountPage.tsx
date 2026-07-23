import { useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "../lib/auth";

export function AccountPage() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      void navigate({ to: "/login" });
    }
  }, [loading, user, navigate]);

  if (loading || !user) {
    return (
      <main className="mx-auto max-w-lg px-5 py-16">
        <p className="font-mono text-sm text-ink-soft">Loading account…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-5 py-16 md:px-8">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
        Account
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">
        {user.displayName || "Your account"}
      </h1>
      <p className="mt-3 text-ink-soft">{user.email}</p>

      <div className="mt-8 space-y-4 border border-line bg-mist p-5">
        <p className="text-sm leading-relaxed text-ink-soft">
          Roadmap progress is synced when you&apos;re signed in. Guest progress
          on this browser is merged into your account the next time you open a
          pathway.
        </p>
        <Link
          to="/"
          hash="featured"
          className="inline-block text-sm font-semibold text-leaf-deep hover:underline"
        >
          Browse pathways →
        </Link>
      </div>

      <button
        type="button"
        onClick={() => {
          void logout().then(() => navigate({ to: "/" }));
        }}
        className="mt-8 border border-line px-4 py-2.5 text-sm text-ink-soft transition-colors hover:border-copper hover:text-copper"
      >
        Sign out
      </button>
    </main>
  );
}
