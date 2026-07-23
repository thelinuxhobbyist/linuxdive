import { useEffect, useState } from "react";
import type { LinuxDistro } from "@linuxdive/shared";

const STORAGE_KEY = "linuxdive_preferred_distro";

export const DISTROS: { id: LinuxDistro; name: string; pkgManager: string; icon: string }[] = [
  { id: "ubuntu", name: "Ubuntu / Debian", pkgManager: "apt", icon: "🔴" },
  { id: "fedora", name: "Fedora / RHEL", pkgManager: "dnf", icon: "🔵" },
  { id: "arch", name: "Arch Linux", pkgManager: "pacman", icon: "⚪" },
  { id: "alpine", name: "Alpine Linux", pkgManager: "apk", icon: "🟢" },
];

export function getSavedDistro(): LinuxDistro {
  if (typeof window === "undefined") return "ubuntu";
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved && ["ubuntu", "fedora", "arch", "alpine"].includes(saved)) {
    return saved as LinuxDistro;
  }
  return "ubuntu";
}

export function DistroSwitcher({
  onChange,
  compact = false,
}: {
  onChange?: (distro: LinuxDistro) => void;
  compact?: boolean;
}) {
  const [selected, setSelected] = useState<LinuxDistro>("ubuntu");

  useEffect(() => {
    const current = getSavedDistro();
    setSelected(current);
  }, []);

  function handleSelect(id: LinuxDistro) {
    setSelected(id);
    localStorage.setItem(STORAGE_KEY, id);
    if (onChange) onChange(id);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!compact ? (
        <span className="font-mono text-xs text-ink-soft uppercase tracking-wider">
          Preferred Distro:
        </span>
      ) : null}
      <div className="inline-flex rounded-md border border-line bg-mist/60 p-1">
        {DISTROS.map((distro) => {
          const isSelected = selected === distro.id;
          return (
            <button
              key={distro.id}
              type="button"
              onClick={() => handleSelect(distro.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-medium rounded transition-all ${
                isSelected
                  ? "bg-foam text-leaf-deep shadow-sm border border-line font-semibold"
                  : "text-ink-soft hover:text-ink hover:bg-white/40"
              }`}
            >
              <span>{distro.icon}</span>
              <span>{distro.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
