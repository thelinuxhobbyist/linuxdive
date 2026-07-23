import { Link } from "@tanstack/react-router";
import { useAuth } from "../lib/auth";

export function SyncBanner() {
  const { user, loading } = useAuth();

  if (loading || user) return null;

  return (
    <div className="bg-sky-950/90 text-sky-200 border-b border-sky-800/60 px-4 py-2 text-xs font-mono">
      <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>
            Progress stored locally in this browser. Sign in to sync across devices.
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="font-semibold text-sky-300 hover:text-white underline"
          >
            Sign in
          </Link>
          <span>·</span>
          <Link
            to="/register"
            className="font-semibold text-emerald-300 hover:text-white underline"
          >
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
}
