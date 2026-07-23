const STORAGE_PREFIX = "linuxdive:progress:v1:";

export type PathwayProgress = {
  completedStepIds: string[];
};

function storageKey(pathwaySlug: string): string {
  return `${STORAGE_PREFIX}${pathwaySlug}`;
}

export function loadPathwayProgress(pathwaySlug: string): PathwayProgress {
  if (typeof window === "undefined") {
    return { completedStepIds: [] };
  }
  try {
    const raw = window.localStorage.getItem(storageKey(pathwaySlug));
    if (!raw) return { completedStepIds: [] };
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") {
      return { completedStepIds: [] };
    }
    const ids = (parsed as { completedStepIds?: unknown }).completedStepIds;
    if (!Array.isArray(ids)) return { completedStepIds: [] };
    return {
      completedStepIds: ids.filter((id): id is string => typeof id === "string"),
    };
  } catch {
    return { completedStepIds: [] };
  }
}

export function savePathwayProgress(
  pathwaySlug: string,
  progress: PathwayProgress,
): void {
  if (typeof window === "undefined") return;
  const completedStepIds = [...new Set(progress.completedStepIds)];
  window.localStorage.setItem(
    storageKey(pathwaySlug),
    JSON.stringify({ completedStepIds }),
  );
}

export function clearPathwayProgress(pathwaySlug: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(storageKey(pathwaySlug));
}

export function toggleStepComplete(
  progress: PathwayProgress,
  stepId: string,
): PathwayProgress {
  const set = new Set(progress.completedStepIds);
  if (set.has(stepId)) set.delete(stepId);
  else set.add(stepId);
  return { completedStepIds: [...set] };
}

export function pathwayCompletionPercent(
  stepIds: string[],
  completedStepIds: string[],
): number {
  if (stepIds.length === 0) return 0;
  const completed = new Set(completedStepIds);
  const done = stepIds.filter((id) => completed.has(id)).length;
  return Math.round((done / stepIds.length) * 100);
}

/** First incomplete step id, or null when the pathway is fully complete. */
export function currentStepIdFromProgress(
  orderedStepIds: string[],
  completedStepIds: string[],
): string | null {
  const completed = new Set(completedStepIds);
  return orderedStepIds.find((id) => !completed.has(id)) ?? null;
}

export function mergeCompletedStepIds(a: string[], b: string[]): string[] {
  return [...new Set([...a, ...b])];
}
