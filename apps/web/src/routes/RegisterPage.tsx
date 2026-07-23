import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "../lib/auth";

export function RegisterPage() {
  const { register, user, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      void navigate({ to: "/account" });
    }
  }, [loading, user, navigate]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await register(email, password, displayName || undefined);
      await navigate({ to: "/account" });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-5 py-16">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70">
        Account
      </p>
      <h1 className="mt-3 text-4xl font-semibold text-ink">Create account</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        Save pathway progress so it follows you between browsers and devices.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-ink">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            className="w-full border border-line bg-mist/80 px-4 py-3 text-sm outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20"
            required
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-ink">
            Display name{" "}
            <span className="font-normal text-ink-soft">(optional)</span>
          </span>
          <input
            type="text"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            autoComplete="nickname"
            className="w-full border border-line bg-mist/80 px-4 py-3 text-sm outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20"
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
            autoComplete="new-password"
            minLength={10}
            className="w-full border border-line bg-mist/80 px-4 py-3 text-sm outline-none focus:border-leaf focus:ring-2 focus:ring-leaf/20"
            required
          />
          <span className="mt-1 block text-xs text-ink-soft">
            At least 10 characters.
          </span>
        </label>

        {error ? (
          <p className="text-sm text-copper" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-leaf px-4 py-3 text-sm font-semibold text-white transition hover:bg-leaf-deep disabled:opacity-40"
        >
          {submitting ? "Creating…" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-sm text-ink-soft">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-leaf-deep hover:underline">
          Sign in
        </Link>
      </p>
    </main>
  );
}
