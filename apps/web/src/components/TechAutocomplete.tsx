import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import type { Technology } from "@linuxdive/shared";
import { searchTechnologies } from "../lib/api";

export function TechAutocomplete({
  selected,
  onChange,
}: {
  selected: Technology[];
  onChange: (next: Technology[]) => void;
}) {
  const listId = useId();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Technology[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const blurTimer = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    const handle = window.setTimeout(() => {
      setLoading(true);
      searchTechnologies(query)
        .then((items) => {
          if (!active) return;
          const selectedIds = new Set(selected.map((t) => t.id));
          setSuggestions(items.filter((item) => !selectedIds.has(item.id)));
          setActiveIndex(0);
          setError(null);
        })
        .catch((err: unknown) => {
          if (!active) return;
          setError(err instanceof Error ? err.message : "Search failed");
          setSuggestions([]);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 180);

    return () => {
      active = false;
      window.clearTimeout(handle);
    };
  }, [query, selected]);

  function addTech(tech: Technology) {
    if (selected.some((item) => item.id === tech.id)) return;
    onChange([...selected, tech]);
    setQuery("");
    setOpen(false);
    setActiveIndex(0);
  }

  function removeTech(id: string) {
    onChange(selected.filter((item) => item.id !== id));
  }

  function selectActiveOrFirst() {
    const choice = suggestions[activeIndex] ?? suggestions[0];
    if (choice) {
      addTech(choice);
      return true;
    }
    return false;
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) setOpen(true);
      if (suggestions.length === 0) return;
      setActiveIndex((index) => (index + 1) % suggestions.length);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) setOpen(true);
      if (suggestions.length === 0) return;
      setActiveIndex((index) =>
        index <= 0 ? suggestions.length - 1 : index - 1,
      );
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      if (selectActiveOrFirst()) return;
      return;
    }

    if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <label htmlFor={`${listId}-input`} className="sr-only">
          Search technologies
        </label>
        <input
          id={`${listId}-input`}
          type="text"
          value={query}
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${listId}-list`}
          aria-autocomplete="list"
          aria-activedescendant={
            open && suggestions[activeIndex]
              ? `${listId}-option-${suggestions[activeIndex].id}`
              : undefined
          }
          placeholder="Search Linux, Docker, Git…"
          onFocus={() => {
            if (blurTimer.current) window.clearTimeout(blurTimer.current);
            setOpen(true);
          }}
          onBlur={() => {
            blurTimer.current = window.setTimeout(() => setOpen(false), 120);
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          className="w-full border border-line bg-mist/80 px-4 py-3 text-sm text-ink outline-none transition focus:border-leaf focus:ring-2 focus:ring-leaf/20"
        />

        {open ? (
          <ul
            id={`${listId}-list`}
            role="listbox"
            className="absolute z-20 mt-1 max-h-56 w-full overflow-auto border border-line bg-foam shadow-sm"
          >
            {loading ? (
              <li className="px-4 py-3 font-mono text-xs text-ink-soft">
                Searching…
              </li>
            ) : null}
            {!loading && suggestions.length === 0 ? (
              <li className="px-4 py-3 text-sm text-ink-soft">
                {query.trim()
                  ? "No matching technologies."
                  : "Type to search the catalog."}
              </li>
            ) : null}
            {suggestions.map((tech, index) => {
              const active = index === activeIndex;
              return (
                <li
                  key={tech.id}
                  id={`${listId}-option-${tech.id}`}
                  role="option"
                  aria-selected={active}
                >
                  <button
                    type="button"
                    className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-ink transition ${
                      active ? "bg-mist" : "hover:bg-mist"
                    }`}
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => addTech(tech)}
                  >
                    <span>{tech.name}</span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft/70">
                      Add
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      {error ? (
        <p className="text-sm text-copper" role="alert">
          {error}
        </p>
      ) : null}

      {selected.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {selected.map((tech) => (
            <li key={tech.id}>
              <button
                type="button"
                onClick={() => removeTech(tech.id)}
                className="inline-flex items-center gap-2 border border-line bg-mist/70 px-3 py-1.5 text-sm text-ink transition hover:border-copper hover:text-copper"
              >
                {tech.name}
                <span aria-hidden className="font-mono text-xs">
                  ×
                </span>
                <span className="sr-only">Remove {tech.name}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-soft">
          Optional—skip if you are unsure. Recommendations still work without it.
        </p>
      )}
    </div>
  );
}
