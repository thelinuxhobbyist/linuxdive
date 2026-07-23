import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { PathwaySummary } from "@linuxdive/shared";
import { fetchPathways } from "../lib/api";

export function SpotlightSearch({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [pathways, setPathways] = useState<PathwaySummary[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    fetchPathways()
      .then((items) => {
        if (active) setPathways(items);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const filtered = pathways.filter(
    (p) =>
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.overview.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-950/60 backdrop-blur-sm animate-rise"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-foam border border-line shadow-2xl rounded-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-4 border-b border-line bg-mist/40">
          <span className="font-mono text-sm text-ink-soft mr-2">🔍</span>
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pathways, commands, or concepts... (Press Esc to close)"
            className="w-full py-3.5 bg-transparent font-sans text-sm text-ink outline-none placeholder:text-ink-soft/60"
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 font-mono text-[10px] uppercase text-ink-soft bg-foam border border-line rounded">
            Esc
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {loading ? (
            <p className="p-4 font-mono text-xs text-ink-soft">Loading pathways...</p>
          ) : filtered.length === 0 ? (
            <p className="p-4 text-sm text-ink-soft">
              No matching pathways found for "{query}".
            </p>
          ) : (
            <ul className="space-y-1">
              {filtered.map((item) => (
                <li key={item.id}>
                  <Link
                    to="/pathways/$slug"
                    params={{ slug: item.slug }}
                    onClick={onClose}
                    className="block p-3 rounded-lg hover:bg-mist transition-colors group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-ink group-hover:text-leaf-deep">
                        {item.title}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 bg-leaf/10 text-leaf-deep rounded">
                        {item.difficulty}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ink-soft line-clamp-1">
                      {item.overview}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
