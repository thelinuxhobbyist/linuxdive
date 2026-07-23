import { useEffect, useState } from "react";
import { Link, Outlet, useNavigate } from "@tanstack/react-router";
import type { AdminPublic } from "@linuxdive/shared";
import { adminLogout, adminMe } from "../../lib/admin-api";

export function AdminLayout() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [admin, setAdmin] = useState<AdminPublic | null>(null);

  useEffect(() => {
    let active = true;
    adminMe()
      .then((session) => {
        if (!active) return;
        if (session.needsSetup) {
          void navigate({ to: "/admin/setup" });
          return;
        }
        if (!session.authenticated || !session.admin) {
          void navigate({ to: "/admin/login" });
          return;
        }
        if (session.admin.mustChangePassword) {
          void navigate({ to: "/admin/change-password" });
          return;
        }
        setAdmin(session.admin);
        setChecking(false);
      })
      .catch(() => {
        if (active) void navigate({ to: "/admin/login" });
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  async function logout() {
    await adminLogout();
    await navigate({ to: "/admin/login" });
  }

  if (checking) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-16">
        <p className="font-mono text-sm text-ink-soft">Checking session…</p>
      </main>
    );
  }

  return (
    <div>
      <div className="border-b border-line bg-mist">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3 md:px-8">
          <nav className="flex flex-wrap items-center gap-5 text-sm font-medium text-ink-soft">
            <Link
              to="/admin"
              className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft/70 transition hover:text-leaf-deep"
            >
              Admin
            </Link>
            <Link
              to="/admin/pathways"
              className="transition hover:text-leaf-deep"
            >
              Pathways
            </Link>
            <Link
              to="/admin/catalog"
              className="transition hover:text-leaf-deep"
            >
              Catalog
            </Link>
            <Link to="/admin/site" className="transition hover:text-leaf-deep">
              Site
            </Link>
            <Link
              to="/admin/learners"
              className="transition hover:text-leaf-deep"
            >
              Learners
            </Link>
            {admin?.role === "root" ? (
              <Link
                to="/admin/users"
                className="transition hover:text-leaf-deep"
              >
                Admins
              </Link>
            ) : null}
            <Link
              to="/admin/change-password"
              className="transition hover:text-leaf-deep"
            >
              Password
            </Link>
            <Link to="/" className="transition hover:text-leaf-deep">
              Public site
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-ink-soft sm:inline">
              {admin?.email}
            </span>
            <button
              type="button"
              onClick={() => void logout()}
              className="text-sm font-medium text-ink-soft transition hover:text-copper"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
      <Outlet />
    </div>
  );
}
