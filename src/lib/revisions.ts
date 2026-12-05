export const REVISION_KEY = "study:revisions:v1";
export const REVISION_DAYS = [1, 2, 3, 5, 7];
export interface Revision {
  id: string;
  topic: string;
  due: number;
  done: boolean;
  alerted: boolean;
  passes?: number;
}
export function revisionPasses(entry: Revision) {
  return Math.min(3, Math.max(0, entry.passes ?? (entry.done ? 3 : 0)));
}
export function recordRevisionPass(entry: Revision): Revision {
  const passes = Math.min(3, revisionPasses(entry) + 1);
  return { ...entry, passes, done: passes === 3 };
}
export function revisionDates(start: number) {
  return REVISION_DAYS.map((day) => start + day * 86_400_000);
}
