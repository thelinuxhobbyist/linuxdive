import { Link } from "@tanstack/react-router";
import type { FooterColumnKey, FooterLink } from "@linuxdive/shared";
import { useSite } from "../lib/site";

const COLUMN_LABELS: Record<FooterColumnKey, string> = {
  explore: "Explore",
  learn: "Learn",
  about: "About",
};

function FooterHref({ link }: { link: FooterLink }) {
  if (link.href.startsWith("http") || link.href.startsWith("mailto:")) {
    return (
      <a href={link.href} className="text-ink-soft transition-colors hover:text-ink">
        {link.label}
      </a>
    );
  }

  if (link.href.startsWith("/pathways/")) {
    const slug = link.href.replace("/pathways/", "").split(/[?#]/)[0] ?? "";
    return (
      <Link
        to="/pathways/$slug"
        params={{ slug }}
        className="text-ink-soft transition-colors hover:text-ink"
      >
        {link.label}
      </Link>
    );
  }

  if (link.href === "/onboarding" || link.href.startsWith("/onboarding?")) {
    return (
      <Link to="/onboarding" className="text-ink-soft transition-colors hover:text-ink">
        {link.label}
      </Link>
    );
  }

  if (link.href === "/assist" || link.href.startsWith("/assist?")) {
    return (
      <Link to="/assist" className="text-ink-soft transition-colors hover:text-ink">
        {link.label}
      </Link>
    );
  }

  return (
    <a href={link.href} className="text-ink-soft transition-colors hover:text-ink">
      {link.label}
    </a>
  );
}

export function SiteFooter() {
  const site = useSite();
  const tagline =
    site?.settings.footerTagline ??
    "Roadmaps for Linux and infrastructure careers.";
  const closing =
    site?.settings.footerClosing ?? "Built to help you learn what comes next.";
  const links = (site?.footerLinks ?? []).filter(
    (link) => !link.href.startsWith("/admin"),
  );

  const columns: FooterColumnKey[] = ["explore", "learn", "about"];

  return (
    <footer className="mt-auto border-t border-line bg-mist">
      <div className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-14">
        <div className="grid gap-10 md:grid-cols-[1.2fr_repeat(3,minmax(0,1fr))]">
          <div>
            <p className="text-sm font-semibold tracking-tight text-ink">
              LinuxDive
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-soft">
              {tagline}
            </p>
          </div>

          {columns.map((column) => {
            const items = links
              .filter((link) => link.columnKey === column)
              .sort((a, b) => a.position - b.position);
            return (
              <div key={column}>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft/70">
                  {COLUMN_LABELS[column]}
                </p>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {items.map((link) => (
                    <li key={link.id}>
                      <FooterHref link={link} />
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-12 border-t border-line pt-6">
          <p className="font-mono text-xs text-ink-soft/70">{closing}</p>
        </div>
      </div>
    </footer>
  );
}
