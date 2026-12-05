import { useEffect, useState } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { newId, usePersistentState } from "@/lib/storage";
import { dayKey } from "@/lib/streak";
import { habitStats, type Habit } from "@/lib/private-tools";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { selectClass } from "./Workspace";
export function HabitTracker() {
  const [habits, setHabits] = usePersistentState<Habit[]>("private:habits:v1", []);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<Habit["kind"]>("good");
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  const today = now ? dayKey(now) : "";
  return (
    <section className="space-y-5">
      <h3 className="text-lg font-semibold">Habit Tracker</h3>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          setHabits((v) => [...v, { id: newId(), name: name.trim(), kind, days: [] }]);
          setName("");
        }}
      >
        <Input
          aria-label="Habit name"
          className="min-w-0 flex-1"
          placeholder="Habit name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <select
          aria-label="Habit type"
          className={`${selectClass} sm:w-44`}
          value={kind}
          onChange={(e) => setKind(e.target.value === "skip" ? "skip" : "good")}
        >
          <option value="good">Good habit</option>
          <option value="skip">Bad habit to skip</option>
        </select>
        <Button type="submit">
          <Plus />
          Add habit
        </Button>
      </form>
      {(["good", "skip"] as const).map((group) => (
        <section key={group} className="space-y-3">
          <h4 className="font-mono text-sm text-accent">
            {group === "good" ? "Good habits" : "Bad habits to skip"}
          </h4>
          <div className="grid gap-3 md:grid-cols-2">
            {habits
              .filter((h) => h.kind === group)
              .map((h) => {
                const stats = now ? habitStats(h, now) : { current: 0, best: 0 };
                const week = now
                  ? Array.from(
                      { length: 7 },
                      (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + i),
                    )
                  : [];
                return (
                  <article
                    key={h.id}
                    className="space-y-3 rounded-lg border border-border bg-surface p-4"
                  >
                    <div className="flex items-center gap-2">
                      <h5 className="min-w-0 flex-1 break-words font-semibold">{h.name}</h5>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${h.name}`}
                        onClick={() => setHabits((v) => v.filter((x) => x.id !== h.id))}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                      <Checkbox
                        disabled={!now}
                        checked={h.days.includes(today)}
                        aria-label={`${h.name} daily check-in`}
                        onCheckedChange={(checked) =>
                          setHabits((v) =>
                            v.map((x) =>
                              x.id === h.id
                                ? {
                                    ...x,
                                    days:
                                      checked === true
                                        ? [...new Set([...x.days, today])]
                                        : x.days.filter((d) => d !== today),
                                  }
                                : x,
                            ),
                          )
                        }
                      />
                      {group === "good" ? "Daily check-in" : "Clean Day / Skipped"}
                    </label>
                    <p className="font-mono text-xs text-muted-foreground">
                      Current: <span className="text-primary">{stats.current}</span> · Best:{" "}
                      {stats.best}
                    </p>
                    <div className="grid grid-cols-7 gap-1" aria-label={`${h.name} 7-day grid`}>
                      {week.map((d) => (
                        <div
                          key={dayKey(d)}
                          title={dayKey(d)}
                          className={
                            h.days.includes(dayKey(d))
                              ? "rounded border border-primary/50 bg-primary/15 py-2 text-center text-xs text-primary"
                              : "rounded border border-border bg-background py-2 text-center text-xs text-muted-foreground"
                          }
                        >
                          <span className="block">
                            {d.toLocaleDateString("en", { weekday: "narrow" })}
                          </span>
                          <span>{d.getDate()}</span>
                        </div>
                      ))}
                    </div>
                    {group === "skip" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setHabits((v) => v.map((x) => (x.id === h.id ? { ...x, days: [] } : x)))
                        }
                      >
                        <RotateCcw />
                        Reset
                      </Button>
                    )}
                  </article>
                );
              })}
          </div>
          {!habits.some((h) => h.kind === group) && (
            <p className="text-sm text-muted-foreground">No habits yet.</p>
          )}
        </section>
      ))}
    </section>
  );
}
