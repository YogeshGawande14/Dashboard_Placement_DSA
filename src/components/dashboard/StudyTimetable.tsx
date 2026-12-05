import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { usePersistentState, newId } from "@/lib/storage";
import { weekStart } from "@/lib/college";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WorkspaceTabs } from "./Workspace";
interface Block {
  id: string;
  title: string;
  date: string;
  start: string;
  end: string;
}
export function StudyTimetable() {
  const [blocks, setBlocks] = usePersistentState<Block[]>("study:timetable-blocks:v1", []);
  const [mode, setMode] = useState("Daily");
  const [selected, setSelected] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState({ title: "", date: "", start: "", end: "" });
  const visible = blocks
    .filter(
      (b) =>
        selected &&
        (mode === "Daily" ? b.date === selected : weekStart(b.date) === weekStart(selected)),
    )
    .sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));
  return (
    <section className="space-y-4">
      <h3 className="font-mono text-lg font-semibold">Study Timetable</h3>
      <WorkspaceTabs items={["Daily", "Weekly"]} value={mode} onChange={setMode} />
      <label className="block max-w-xs space-y-1 text-sm">
        {mode === "Daily" ? "Date" : "Week beginning"}
        <Input
          aria-label="Timetable view date"
          type="date"
          value={selected}
          onChange={(e) =>
            setSelected(mode === "Weekly" ? weekStart(e.target.value) : e.target.value)
          }
        />
      </label>
      <form
        className="grid gap-3 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.title.trim() || !draft.date || draft.end <= draft.start) return;
          setBlocks((v) =>
            editing
              ? v.map((b) => (b.id === editing ? { ...draft, id: editing } : b))
              : [...v, { ...draft, id: newId() }],
          );
          setSelected(mode === "Weekly" ? weekStart(draft.date) : draft.date);
          setEditing(null);
          setDraft({ title: "", date: "", start: "", end: "" });
        }}
      >
        <Input
          aria-label="Study block title"
          value={draft.title}
          placeholder="Study block"
          onChange={(e) => setDraft((v) => ({ ...v, title: e.target.value }))}
          required
        />
        <Input
          aria-label="Study block date"
          type="date"
          value={draft.date}
          onChange={(e) => setDraft((v) => ({ ...v, date: e.target.value }))}
          required
        />
        <label className="space-y-1 text-sm">
          Starts
          <Input
            aria-label="Study block starts"
            type="time"
            value={draft.start}
            onChange={(e) => setDraft((v) => ({ ...v, start: e.target.value }))}
            required
          />
        </label>
        <label className="space-y-1 text-sm">
          Ends
          <Input
            aria-label="Study block ends"
            type="time"
            min={draft.start}
            value={draft.end}
            onChange={(e) => setDraft((v) => ({ ...v, end: e.target.value }))}
            required
          />
        </label>
        <div className="flex gap-2">
          <Button type="submit" disabled={!!draft.start && !!draft.end && draft.end <= draft.start}>
            {editing ? "Save block" : "Add block"}
          </Button>
          {editing && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setEditing(null);
                setDraft({ title: "", date: "", start: "", end: "" });
              }}
            >
              Cancel
            </Button>
          )}
        </div>
      </form>
      <div className="grid gap-3 sm:grid-cols-2">
        {visible.map((b) => (
          <article
            key={b.id}
            className="flex items-center gap-2 rounded-lg border border-border bg-surface p-3"
          >
            <div className="min-w-0 flex-1">
              <h4 className="break-words font-medium">{b.title}</h4>
              <p className="text-xs text-muted-foreground">
                {b.date} · {b.start}–{b.end}
              </p>
            </div>
            <Button
              size="icon"
              variant="ghost"
              aria-label={`Edit block ${b.title}`}
              onClick={() => {
                setEditing(b.id);
                setDraft({ title: b.title, date: b.date, start: b.start, end: b.end });
              }}
            >
              <Pencil />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              aria-label={`Delete block ${b.title}`}
              onClick={() => setBlocks((v) => v.filter((x) => x.id !== b.id))}
            >
              <Trash2 />
            </Button>
          </article>
        ))}
      </div>
      {!visible.length && <p className="text-sm text-muted-foreground">No blocks for this view.</p>}
    </section>
  );
}
