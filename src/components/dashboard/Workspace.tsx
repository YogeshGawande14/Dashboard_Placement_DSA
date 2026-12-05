import { useState, type ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import { newId, usePersistentState } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
export function WorkspaceTabs({
  items,
  value,
  onChange,
}: {
  items: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <nav aria-label="Subsections" className="flex flex-wrap gap-2 border-b border-border pb-3">
      {items.map((i) => (
        <Button
          key={i}
          variant={value === i ? "cyan" : "ghost"}
          size="sm"
          onClick={() => onChange(i)}
          aria-pressed={value === i}
          className="h-auto min-h-9 whitespace-normal text-left"
        >
          {i}
        </Button>
      ))}
    </nav>
  );
}
export function WorkspaceTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-mono text-2xl font-bold">{title}</h2>
      {children}
    </header>
  );
}
export const selectClass =
  "h-9 w-full rounded-md border border-input bg-background px-2 text-sm text-foreground";
export interface PlanItem {
  id: string;
  text: string;
  date: string;
  done: boolean;
}
export function Planner({
  storageKey,
  title,
  dateLabel = "Due date & time",
}: {
  storageKey: string;
  title: string;
  dateLabel?: string;
}) {
  const [items, setItems] = usePersistentState<PlanItem[]>(storageKey, []);
  const [text, setText] = useState("");
  const [date, setDate] = useState("");
  return (
    <section className="space-y-4">
      <h3 className="text-lg font-semibold">{title}</h3>
      <form
        className="grid gap-2 sm:grid-cols-[1fr_auto_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          setItems((v) => [...v, { id: newId(), text: text.trim(), date, done: false }]);
          setText("");
          setDate("");
        }}
      >
        <Input
          aria-label={`${title} entry`}
          placeholder={title}
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
        />
        <Input
          type="datetime-local"
          aria-label={dateLabel}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <Button type="submit">
          <Plus />
          Add
        </Button>
      </form>
      <ul className="space-y-2">
        {items.map((i) => (
          <li
            key={i.id}
            className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3"
          >
            <Checkbox
              checked={i.done}
              aria-label={`Complete ${i.text}`}
              onCheckedChange={(done) =>
                setItems((v) => v.map((x) => (x.id === i.id ? { ...x, done: done === true } : x)))
              }
            />
            <div className="min-w-0 flex-1">
              <p
                className={
                  i.done ? "break-words text-muted-foreground line-through" : "break-words"
                }
              >
                {i.text}
              </p>
              {i.date && (
                <time className="text-xs text-muted-foreground">{i.date.replace("T", " · ")}</time>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Delete ${i.text}`}
              onClick={() => setItems((v) => v.filter((x) => x.id !== i.id))}
            >
              <Trash2 />
            </Button>
          </li>
        ))}
      </ul>
      {!items.length && <p className="py-6 text-sm text-muted-foreground">No entries yet.</p>}
    </section>
  );
}
export function Checklist({
  storageKey,
  topics,
  columns = ["Reviewed"],
}: {
  storageKey: string;
  topics: string[];
  columns?: string[];
}) {
  const [ticks, setTicks] = usePersistentState<Record<string, boolean>>(storageKey, {});
  return (
    <div className="space-y-2">
      {topics.map((topic) => (
        <article
          key={topic}
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface p-3"
        >
          <h3 className="min-w-0 break-words font-medium">{topic}</h3>
          <div className="flex flex-wrap gap-4">
            {columns.map((column) => {
              const key = `${topic}:${column}`;
              return (
                <label key={column} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    aria-label={`${topic} ${column}`}
                    checked={!!ticks[key]}
                    onCheckedChange={(v) => setTicks((s) => ({ ...s, [key]: v === true }))}
                  />
                  {column}
                </label>
              );
            })}
          </div>
        </article>
      ))}
    </div>
  );
}
