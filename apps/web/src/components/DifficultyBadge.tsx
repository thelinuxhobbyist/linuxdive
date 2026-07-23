import { difficultyLabel } from "../lib/api";

const styles: Record<string, string> = {
  beginner: "border-leaf/30 bg-leaf/10 text-leaf-deep",
  intermediate: "border-copper/30 bg-copper/10 text-copper",
  advanced: "border-line bg-sand text-ink-soft",
};

export function DifficultyBadge({ value }: { value: string }) {
  return (
    <span
      className={`inline-flex border px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.14em] ${styles[value] ?? styles.advanced}`}
    >
      {difficultyLabel(value)}
    </span>
  );
}
