export const HOUR = 3_600_000;
export const REMINDER_KEY = "study:todo-reminders:v1";
export interface Reminder {
  endAt: number;
  intervalMs: number;
  nextAt: number;
  pops: number;
  maxPops: number;
  stopped: boolean;
}
export type ReminderMap = Record<string, Reminder>;
export function createReminder(
  now: number,
  windowHours: number,
  intervalMinutes: number,
  maxPops: number,
): Reminder {
  if (
    ![windowHours, intervalMinutes, maxPops].every(Number.isFinite) ||
    windowHours <= 0 ||
    intervalMinutes <= 0 ||
    !Number.isInteger(maxPops) ||
    maxPops < 1 ||
    intervalMinutes * 60_000 > windowHours * HOUR
  )
    throw new Error("Choose a positive window, an interval within it, and a whole pop count.");
  return {
    endAt: now + windowHours * HOUR,
    intervalMs: intervalMinutes * 60_000,
    nextAt: now + intervalMinutes * 60_000,
    pops: 0,
    maxPops,
    stopped: false,
  };
}
export function canPop(r: Reminder, now: number, done: boolean): boolean {
  return !done && !r.stopped && r.pops < r.maxPops && now <= r.endAt;
}
export function isDue(r: Reminder, now: number, done: boolean): boolean {
  return canPop(r, now, done) && now >= r.nextAt;
}
export function firePop(r: Reminder, now: number): Reminder {
  return { ...r, pops: r.pops + 1, nextAt: now + r.intervalMs };
}
export function remainingWindow(r: Reminder, now: number): string {
  const m = Math.ceil(Math.max(0, r.endAt - now) / 60_000);
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}
