import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Pencil, Plus, Trash2 } from "lucide-react";
import { newId, usePersistentState } from "@/lib/storage";
import {
  editTopic,
  removeTopic,
  moveTopic,
  moveItem,
  trackProgress,
  tickKey,
  type LearningGroup,
  type LearningTopic,
  type LearningTicks,
} from "@/lib/learning-tracks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { TrackProgress } from "./TrackProgress";
interface EditTarget {
  kind: "group" | "topic";
  groupId?: string;
  topicId?: string;
  parentId?: string;
  title: string;
}
export function LearningTrack({
  title,
  storageKey,
  ticksKey,
  initial,
  columns = ["Completed"],
  ordered = false,
}: {
  title: string;
  storageKey: string;
  ticksKey: string;
  initial: LearningGroup[];
  columns?: string[];
  ordered?: boolean;
}) {
  const [groups, setGroups] = usePersistentState<LearningGroup[]>(storageKey, initial);
  const [ticks, setTicks] = usePersistentState<LearningTicks>(ticksKey, {});
  const [target, setTarget] = useState<EditTarget | null>(null);
  const [name, setName] = useState("");
  const openEditor = (t: EditTarget) => {
    setTarget(t);
    setName(t.title);
  };
  const progress = trackProgress(
    groups.flatMap((g) => g.topics),
    ticks,
    columns,
  );
  const mutate = (id: string, fn: (g: LearningGroup) => LearningGroup) =>
    setGroups((v) => v.map((g) => (g.id === id ? fn(g) : g)));
  const renderTopics = (topics: LearningTopic[], g: LearningGroup, depth = 0): React.ReactNode =>
    topics.map((topic, i) => {
      const p = trackProgress([topic], ticks, columns);
      const controls = (
        <div className="flex shrink-0 items-center gap-1">
          {ordered && (
            <>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Move ${topic.title} up`}
                disabled={i === 0}
                onClick={() =>
                  mutate(g.id, (x) => ({ ...x, topics: moveTopic(x.topics, topic.id, -1) }))
                }
              >
                <ArrowUp />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Move ${topic.title} down`}
                disabled={i === topics.length - 1}
                onClick={() =>
                  mutate(g.id, (x) => ({ ...x, topics: moveTopic(x.topics, topic.id, 1) }))
                }
              >
                <ArrowDown />
              </Button>
            </>
          )}
          <Button
            variant="ghost"
            size="icon"
            title="Add sub-topic"
            aria-label={`Add sub-topic to ${topic.title}`}
            onClick={() =>
              openEditor({ kind: "topic", groupId: g.id, parentId: topic.id, title: "" })
            }
          >
            <Plus />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Edit ${topic.title}`}
            onClick={() =>
              openEditor({ kind: "topic", groupId: g.id, topicId: topic.id, title: topic.title })
            }
          >
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Delete ${topic.title}`}
            onClick={() => mutate(g.id, (x) => ({ ...x, topics: removeTopic(x.topics, topic.id) }))}
          >
            <Trash2 />
          </Button>
        </div>
      );
      return (
        <div
          key={topic.id}
          className={
            depth
              ? "min-w-0 space-y-2 border-l border-border pl-3"
              : "min-w-0 space-y-2 border-t border-border pt-3"
          }
        >
          {topic.children.length ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="min-w-0 break-words font-medium">{topic.title}</h4>
                {controls}
              </div>
              <TrackProgress title={topic.title} {...p} />
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-2 text-xs text-accent">
                  <ChevronDown className="h-4 w-4 group-open:rotate-180" />
                  Sub-topics · {topic.children.length}
                </summary>
                <div className="mt-3 space-y-3">
                  {renderTopics(topic.children, g, Math.min(depth + 1, 2))}
                </div>
              </details>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="min-w-0 break-words text-sm font-medium">
                  {ordered ? `${i + 1}. ` : ""}
                  {topic.title}
                </h4>
                {controls}
              </div>
              <div className="flex flex-wrap gap-4">
                {columns.map((c) => (
                  <label key={c} className="flex items-center gap-2 text-xs">
                    <Checkbox
                      aria-label={`${topic.title} ${c}`}
                      checked={!!ticks[tickKey(topic, c)]}
                      onCheckedChange={(v) =>
                        setTicks((s) => ({ ...s, [tickKey(topic, c)]: v === true }))
                      }
                    />
                    {c}
                  </label>
                ))}
              </div>
            </>
          )}
        </div>
      );
    });
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-mono text-lg font-semibold">{title}</h3>
        <Button variant="glass" onClick={() => openEditor({ kind: "group", title: "" })}>
          <Plus />
          {ordered ? "New path" : "Add section"}
        </Button>
      </div>
      <TrackProgress title={title} {...progress} />
      <div className="space-y-4">
        {groups.map((g, i) => (
          <section key={g.id} className="space-y-3 border-y border-border py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="min-w-0 break-words text-lg font-semibold">{g.title}</h3>
              <div className="flex gap-1">
                {ordered && (
                  <>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Move ${g.title} up`}
                      disabled={i === 0}
                      onClick={() => setGroups((v) => moveItem(v, g.id, -1))}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Move ${g.title} down`}
                      disabled={i === groups.length - 1}
                      onClick={() => setGroups((v) => moveItem(v, g.id, 1))}
                    >
                      <ArrowDown />
                    </Button>
                  </>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Edit section ${g.title}`}
                  onClick={() => openEditor({ kind: "group", groupId: g.id, title: g.title })}
                >
                  <Pencil />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete section ${g.title}`}
                  onClick={() => setGroups((v) => v.filter((x) => x.id !== g.id))}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
            <TrackProgress title={g.title} {...trackProgress(g.topics, ticks, columns)} />
            <details className="group" open={ordered || groups.length < 3}>
              <summary className="flex cursor-pointer list-none items-center gap-2 text-sm text-accent">
                <ChevronDown className="h-4 w-4 group-open:rotate-180" />
                {ordered ? "Steps" : "Topics"} · {g.topics.length}
              </summary>
              <div className="mt-3 space-y-3">
                {renderTopics(g.topics, g)}
                <Button
                  size="sm"
                  variant="glass"
                  onClick={() => openEditor({ kind: "topic", groupId: g.id, title: "" })}
                >
                  <Plus />
                  {ordered ? "Add step" : "Add topic"}
                </Button>
              </div>
            </details>
          </section>
        ))}
      </div>
      {!groups.length && (
        <p className="text-sm text-muted-foreground">No {ordered ? "paths" : "sections"} yet.</p>
      )}
      <Dialog
        open={!!target}
        onOpenChange={(v) => {
          if (!v) setTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {target?.title ? "Edit" : "Add"}{" "}
              {target?.kind === "group"
                ? ordered
                  ? "path"
                  : "section"
                : ordered
                  ? "step"
                  : "topic"}
            </DialogTitle>
            <DialogDescription>{title}</DialogDescription>
          </DialogHeader>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!target || !name.trim()) return;
              const text = name.trim();
              if (target.kind === "group") {
                if (target.groupId) mutate(target.groupId, (g) => ({ ...g, title: text }));
                else setGroups((v) => [...v, { id: newId(), title: text, topics: [] }]);
              } else if (target.groupId) {
                const topic: LearningTopic = { id: newId(), title: text, children: [] };
                mutate(target.groupId, (g) => ({
                  ...g,
                  topics: target.topicId
                    ? editTopic(g.topics, target.topicId, (t) => ({ ...t, title: text }))
                    : target.parentId
                      ? editTopic(g.topics, target.parentId, (t) => ({
                          ...t,
                          children: [...t.children, topic],
                        }))
                      : [...g.topics, topic],
                }));
              }
              setTarget(null);
            }}
          >
            <Input
              autoFocus
              aria-label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Button type="submit">Save</Button>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
