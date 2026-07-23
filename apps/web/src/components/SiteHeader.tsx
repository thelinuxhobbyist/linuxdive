import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { HeaderLink } from "@linuxdive/shared";
import { useAuth } from "../lib/auth";
import { useSite } from "../lib/site";
import { SpotlightSearch } from "./SpotlightSearch";
import { SyncBanner } from "./SyncBanner";

const FALLBACK_LINKS: HeaderLink[] = [
  { label: "Home", href: "/" },
  { label: "Pathways", href: "/#featured" },
  { label: "Categories", href: "/#categories" },
  { label: "Projects", href: "/#projects" },
  { label: "Assist", href: "/assist" },
  { label: "Find pathway", href: "/onboarding", emphasis: true },
];

function NavHref({
  link,
  className,
}: {
  link: HeaderLink;
  className: string;
}) {
  if (link.href === "/" || link.href === "") {
    return (
      <Link to="/" className={className}>
        {link.label}
      </Link>
    );
  }

  if (link.href === "/onboarding" || link.href.startsWith("/onboarding?")) {
    return (
      <Link to="/onboarding" className={className}>
        {link.label}
      </Link>
    );
  }

  if (link.href === "/assist" || link.href.startsWith("/assist?")) {
    return (
      <Link to="/assist" className={className}>
        {link.label}
      </Link>
    );
  }

  if (link.href === "/login" || link.href.startsWith("/login?")) {
    return (
      <Link to="/login" className={className}>
        {link.label}
      </Link>
    );
  }

  if (link.href === "/account" || link.href.startsWith("/account?")) {
    return (
      <Link to="/account" className={className}>
        {link.label}
      </Link>
    );
  }

  if (link.href.startsWith("/pathways/")) {
    const slug = link.href.replace("/pathways/", "").split(/[?#]/)[0] ?? "";
    return (
      <Link to="/pathways/$slug" params={{ slug }} className={className}>
        {link.label}
      </Link>
    );
  }

  return (
    <a href={link.href} className={className}>
      {link.label}
    </a>
  );
}

export function SiteHeader() {
  const site = useSite();
  const { user, loading } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const links = (site?.headerLinks?.length ? site.headerLinks : FALLBACK_LINKS).filter(
    (link) => !link.href.startsWith("/admin"),
  );

  const regular = links.filter((link) => !link.emphasis);
  const emphasis = links.filter((link) => link.emphasis);

  return (
    <>
      <SyncBanner />
      <header className="sticky top-0 z-20 border-b border-line bg-foam/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 md:px-8">
          <Link to="/" className="group flex shrink-0 items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center border border-leaf/40 bg-leaf/10 font-mono text-[10px] font-semibold text-leaf-deep rounded">
              ld
            </span>
            <span className="text-sm font-semibold tracking-tight text-ink transition-colors group-hover:text-leaf-deep">
              LinuxDive
            </span>
          </Link>
          <nav className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-sm text-ink-soft">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 border border-line bg-mist/60 px-2.5 py-1 text-xs font-mono text-ink-soft hover:border-leaf/50 hover:text-ink transition-colors rounded"
              aria-label="Search pathways (Cmd+K)"
            >
              <span>🔍 Search</span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 bg-foam border border-line text-[10px] text-ink-soft/70 rounded">
                ⌘K
              </kbd>
            </button>

            {regular.map((link) => (
              <NavHref
                key={`${link.label}-${link.href}`}
                link={link}
                className="transition-colors hover:text-ink"
              />
            ))}
            {emphasis.map((link) => (
              <NavHref
                key={`${link.label}-${link.href}`}
                link={link}
                className="inline-flex items-center border border-leaf/40 bg-leaf/10 px-3 py-1.5 text-sm font-medium text-leaf-deep transition-colors hover:bg-leaf/20 rounded"
              />
            ))}
            {!loading ? (
              user ? (
                <Link
                  to="/account"
                  className="transition-colors hover:text-ink"
                >
                  Account
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="transition-colors hover:text-ink"
                >
                  Sign in
                </Link>
              )
            ) : null}
          </nav>
        </div>
      </header>

      <SpotlightSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
