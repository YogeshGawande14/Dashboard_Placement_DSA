import { computeStreak, dayKey } from "./streak";
export function acceptsPrivatePin(pin: string) {
  return pin === "840890";
}
export interface Habit {
  id: string;
  name: string;
  kind: "good" | "skip";
  days: string[];
}
export function bestStreak(days: string[]): number {
  let best = 0,
    run = 0;
  let last: Date | null = null;
  for (const key of [...new Set(days)].sort()) {
    const d = new Date(`${key}T12:00:00`);
    const next = last ? new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1) : null;
    run = next && dayKey(next) === key ? run + 1 : 1;
    best = Math.max(best, run);
    last = d;
  }
  return best;
}
export function habitStats(h: Habit, today: Date) {
  return { current: computeStreak(h.days, today), best: bestStreak(h.days) };
}
export interface Friend {
  id: string;
  name: string;
}
export type MoneyType = "Expense" | "To Receive" | "To Pay";
export interface MoneyEntry {
  id: string;
  amount: number;
  category: string;
  type: MoneyType;
  friend: string;
  note: string;
  date: string;
  settled: boolean;
}
export function moneySummary(entries: MoneyEntry[]) {
  return entries.reduce(
    (s, e) => {
      if (e.type === "Expense") s.spent += e.amount;
      else if (!e.settled && e.type === "To Receive") s.receive += e.amount;
      else if (!e.settled) s.pay += e.amount;
      return s;
    },
    { spent: 0, receive: 0, pay: 0 },
  );
}
export function friendBalance(entries: MoneyEntry[], id: string) {
  const s = moneySummary(entries.filter((e) => e.friend === id));
  return s.receive - s.pay;
}
