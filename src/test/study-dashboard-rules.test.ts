import { describe, expect, it } from "vitest";
import { createReminder, firePop, isDue, canPop, HOUR, REMINDER_KEY } from "@/lib/reminders";
import {
  acceptsPrivatePin,
  bestStreak,
  habitStats,
  friendBalance,
  moneySummary,
  type MoneyEntry,
} from "@/lib/private-tools";
import { revisionDates } from "@/lib/revisions";
import { mergeEntry } from "@/lib/sync-merge";
import { DEFAULT_COMMUTE, weekStart, collegeEntriesFor } from "@/lib/college";

describe("Custom Hour Reminder", () => {
  it("schedules Git revise for five hours, hourly, at most five actual pops", () => {
    let reminder = createReminder(0, 5, 60, 5);
    expect(reminder.endAt).toBe(5 * HOUR);
    expect(isDue(reminder, HOUR - 1, false)).toBe(false);
    for (let i = 1; i <= 5; i++) {
      expect(isDue(reminder, i * HOUR, false)).toBe(true);
      reminder = firePop(reminder, i * HOUR);
      expect(reminder.pops).toBe(i);
    }
    expect(canPop(reminder, 5 * HOUR, false)).toBe(false);
  });
  it("supports every 30 minutes", () => {
    const r = createReminder(0, 5, 30, 5);
    expect(r.intervalMs).toBe(30 * 60_000);
    expect(isDue(r, 30 * 60_000, false)).toBe(true);
  });
  it("stops immediately on completion, stopping, or window expiration", () => {
    const r = createReminder(0, 5, 60, 5);
    expect(isDue(r, HOUR, true)).toBe(false);
    expect(isDue({ ...r, stopped: true }, HOUR, false)).toBe(false);
    expect(isDue(r, 5 * HOUR + 1, false)).toBe(false);
  });
  it("does not count missed intervals as displayed pops", () => {
    const r = firePop(createReminder(0, 5, 60, 5), 3 * HOUR);
    expect(r.pops).toBe(1);
    expect(r.nextAt).toBe(4 * HOUR);
  });
  it("rejects invalid schedules", () => {
    expect(() => createReminder(0, 0, 60, 5)).toThrow();
    expect(() => createReminder(0, 5, 0, 5)).toThrow();
    expect(() => createReminder(0, 5, 60, 1.5)).toThrow();
    expect(() => createReminder(0, 1, 120, 5)).toThrow();
  });
  it("uses a separate key that syncs without changing existing tasks", () => {
    expect(REMINDER_KEY).not.toBe("todos");
    expect(
      mergeEntry(REMINDER_KEY, { value: { task: createReminder(0, 5, 60, 5) }, ts: 10 }, undefined)
        ?.toCloud,
    ).toBe(true);
  });
});

describe("Private tools", () => {
  it("accepts only the requested fixed PIN", () => {
    expect(acceptsPrivatePin("840890")).toBe(true);
    expect(acceptsPrivatePin("840891")).toBe(false);
    expect(acceptsPrivatePin("")).toBe(false);
  });
  it("counts current and best streaks for daily good or skipped bad habits", () => {
    const days = ["2026-11-25", "2026-11-26", "2026-11-27", "2026-11-29", "2026-11-30"];
    expect(bestStreak(days)).toBe(3);
    expect(
      habitStats({ id: "h", name: "Read", kind: "good", days }, new Date(2026, 10, 30)),
    ).toEqual({ current: 2, best: 3 });
    expect(
      habitStats({ id: "h", name: "Skip", kind: "skip", days: [] }, new Date(2026, 10, 30)),
    ).toEqual({ current: 0, best: 0 });
  });
  const entry = (id: string, type: MoneyEntry["type"], amount: number): MoneyEntry => ({
    id,
    type,
    amount,
    friend: "friend",
    category: "Food",
    note: "",
    date: "2026-11-30",
    settled: false,
  });
  it("separates spent, receivable and payable rupee amounts and friend net balance", () => {
    const entries = [
      entry("1", "Expense", 100),
      entry("2", "To Receive", 500),
      entry("3", "To Pay", 200),
    ];
    expect(moneySummary(entries)).toEqual({ spent: 100, receive: 500, pay: 200 });
    expect(friendBalance(entries, "friend")).toBe(300);
  });
  it("marking settled removes pending amounts without counting them as spent", () => {
    const entries = [
      { ...entry("1", "To Receive", 500), settled: true },
      { ...entry("2", "To Pay", 200), settled: true },
      entry("3", "Expense", 100),
    ];
    expect(moneySummary(entries)).toEqual({ spent: 100, receive: 0, pay: 0 });
    expect(friendBalance(entries, "friend")).toBe(0);
  });
});

it("revision dates span 24h, 48h, 3d, 5d and 7d", () => {
  expect(revisionDates(0)).toEqual([24 * HOUR, 48 * HOUR, 72 * HOUR, 120 * HOUR, 168 * HOUR]);
});

it("starts college times empty so the user sets every time", () => {
  expect(DEFAULT_COMMUTE).toEqual({
    departure: "",
    returnEarly: "",
    returnLate: "",
  });
});
it("supports independent daily and weekly academic views", () => {
  const items = [
    { id: "a", text: "Assignment", date: "2026-12-01T10:00", done: false },
    { id: "b", text: "Practical", date: "2026-12-02T11:00", done: false },
  ];
  expect(collegeEntriesFor(items, "Daily", "2026-12-01").map((e) => e.id)).toEqual(["a"]);
  expect(collegeEntriesFor(items, "Weekly", "2026-11-30").map((e) => e.id)).toEqual(["a", "b"]);
  expect(collegeEntriesFor(items, "All", "")).toHaveLength(2);
});
it("groups changing college schedules into Monday-based weeks", () => {
  expect(weekStart("2026-12-02")).toBe("2026-11-30");
  expect(weekStart("2026-12-07")).toBe("2026-12-07");
});
