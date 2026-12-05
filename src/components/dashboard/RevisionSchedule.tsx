import { useEffect, useState } from "react";
import { Bell, Plus, Trash2 } from "lucide-react";
import { newId, usePersistentState } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { selectClass } from "./Workspace";
import {
  REVISION_KEY,
  REVISION_DAYS,
  revisionPasses,
  recordRevisionPass,
  type Revision,
} from "@/lib/revisions";
export function RevisionSchedule() {
  const [entries, setEntries] = usePersistentState<Revision[]>(REVISION_KEY, []);
  const [topic, setTopic] = useState("");
  const [start, setStart] = useState("");
  const [plan, setPlan] = useState("all");
  const [preview, setPreview] = useState(false);
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap justify-between gap-2">
        <h3 className="text-lg font-semibold">24h–7d Revision Alerts</h3>
        <Button variant="glass" onClick={() => setPreview(true)}>
          <Bell />
          Preview Alert
        </Button>
      </div>
      <form
        className="grid gap-3 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const t = new Date(start).getTime();
          if (!topic.trim() || !Number.isFinite(t)) return;
          const days = plan === "all" ? REVISION_DAYS : [Number(plan)];
          setEntries((v) => [
            ...v,
            ...days.map((day) => ({
              id: newId(),
              topic: `${topic.trim()} · Day ${day}`,
              due: t + day * 86_400_000,
              done: false,
              alerted: false,
              passes: 0,
            })),
          ]);
          setTopic("");
        }}
      >
        <Input
          aria-label="Revision topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Revision topic"
          required
        />
        <label className="space-y-1 text-sm">
          Studied at
          <Input
            aria-label="Studied at"
            type="datetime-local"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            required
          />
        </label>
        <select
          aria-label="Revision cadence"
          className={selectClass}
          value={plan}
          onChange={(e) => setPlan(e.target.value)}
        >
          <option value="all">24h → 48h → 3d → 5d → 7d</option>
          {REVISION_DAYS.map((d) => (
            <option key={d} value={d}>
              {d === 1 ? "24 hours" : d === 2 ? "48 hours" : `${d} days`}
            </option>
          ))}
        </select>
        <Button type="submit">
          <Plus />
          Schedule revision
        </Button>
      </form>
      <ul className="space-y-2">
        {[...entries]
          .sort((a, b) => a.due - b.due)
          .map((i) => (
            <li
              key={i.id}
              className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3"
            >
              <Checkbox
                checked={i.done}
                aria-label={`Complete ${i.topic}`}
                onCheckedChange={(v) =>
                  setEntries((s) =>
                    s.map((x) =>
                      x.id === i.id ? { ...x, done: v === true, passes: v === true ? 3 : 0 } : x,
                    ),
                  )
                }
              />
              <div className="min-w-0 flex-1">
                <p className="break-words">{i.topic}</p>
                <time className="text-xs text-muted-foreground">
                  {new Date(i.due).toLocaleString()} ·{" "}
                  {i.done ? "Done" : now > i.due ? "Overdue" : i.alerted ? "Alerted" : "Scheduled"}{" "}
                  · {revisionPasses(i)}/3
                </time>
              </div>
              <Button
                variant="glass"
                size="sm"
                disabled={i.done}
                aria-label={`Revise ${i.topic}`}
                onClick={() =>
                  setEntries((v) => v.map((x) => (x.id === i.id ? recordRevisionPass(x) : x)))
                }
              >
                Revise {revisionPasses(i)}/3
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete ${i.topic}`}
                onClick={() => setEntries((v) => v.filter((x) => x.id !== i.id))}
              >
                <Trash2 />
              </Button>
            </li>
          ))}
      </ul>
      {!entries.length && <p className="text-sm text-muted-foreground">No revisions scheduled.</p>}
      <Dialog open={preview} onOpenChange={setPreview}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>One revision closer to mastery</DialogTitle>
            <DialogDescription>{topic || "Your next revision"}</DialogDescription>
          </DialogHeader>
          <p className="text-primary">Small steps, repeated daily, create lasting progress.</p>
          <Button onClick={() => setPreview(false)}>Ready to revise</Button>
        </DialogContent>
      </Dialog>
    </section>
  );
}
export function RevisionAlerts() {
  const [entries, setEntries, loaded] = usePersistentState<Revision[]>(REVISION_KEY, []);
  const [active, setActive] = useState<string | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!loaded || active) return;
    const item = entries.find((e) => !e.done && !e.alerted && e.due <= now);
    if (item) {
      setEntries((v) => v.map((e) => (e.id === item.id ? { ...e, alerted: true } : e)));
      setActive(item.id);
    }
  }, [entries, loaded, active, now, setEntries]);
  const item = entries.find((e) => e.id === active);
  return (
    <Dialog
      open={!!item}
      onOpenChange={(v) => {
        if (!v) setActive(null);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="text-accent" />
            You’ve got this — revision due
          </DialogTitle>
          <DialogDescription>{item?.topic}</DialogDescription>
        </DialogHeader>
        <p
          role="alert"
          className="rounded-lg border border-warning/50 bg-warning/10 p-3 text-warning"
        >
          {item ? new Date(item.due).toLocaleString() : ""}
        </p>
        <p className="text-sm text-primary">Consistency turns practice into confidence.</p>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => {
              setEntries((v) => v.map((e) => (e.id === active ? recordRevisionPass(e) : e)));
              setActive(null);
            }}
          >
            Revise {item ? revisionPasses(item) : 0}/3
          </Button>
          <Button
            variant="glass"
            onClick={() => {
              setEntries((v) =>
                v.map((e) =>
                  e.id === active ? { ...e, due: Date.now() + 3_600_000, alerted: false } : e,
                ),
              );
              setActive(null);
            }}
          >
            Snooze 1 hour
          </Button>
          <Button variant="ghost" onClick={() => setActive(null)}>
            Dismiss
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
