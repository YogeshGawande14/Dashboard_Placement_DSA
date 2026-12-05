import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, Pencil, Plus, Trash2 } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { DEFAULT_CORE_SUBJECTS, type CoreSubject } from "@/data/placement-core-subjects";
import {
  CORE_SUBJECTS_STORAGE_KEY,
  addCoreGroup,
  addCoreSubject,
  addCoreTopic,
  deleteCoreGroup,
  deleteCoreSubject,
  deleteCoreTopic,
  getGroupProgress,
  getOverallProgress,
  getSubjectProgress,
  updateCoreGroup,
  updateCoreSubject,
  updateCoreTopic,
  type CoreProgress,
} from "@/lib/core-subjects";
import { newId, usePersistentState } from "@/lib/storage";
import { WorkspaceTabs, WorkspaceTitle } from "@/components/dashboard/Workspace";
import { EnglishHubPage } from "./english";
import { MockInterviewPage } from "./interview";

export const Route = createFileRoute("/placement")({
  head: () => ({
    meta: [
      { title: "SDE-1 Placement 2026–27 | DevPulse" },
      {
        name: "description",
        content: "Core Subjects, spoken English, and interview practice for SDE-1 roles.",
      },
      { property: "og:title", content: "SDE-1 Placement 2026–27 | DevPulse" },
      {
        property: "og:description",
        content: "Prepare for SDE-1 roles with Core Subjects, English practice, and interview prep.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Placement,
});

const sections = ["Core Subjects", "English", "Interview"];

type EditorTarget =
  | { kind: "subject"; subjectId?: string }
  | { kind: "group"; subjectId: string; groupId?: string }
  | { kind: "topic"; subjectId: string; groupId: string; topicId?: string };

type DeleteTarget =
  | { kind: "subject"; subjectId: string }
  | { kind: "group"; subjectId: string; groupId: string }
  | { kind: "topic"; subjectId: string; groupId: string; topicId: string };

function Placement() {
  const [tab, setTab] = useState("Core Subjects");
  return (
    <div className="space-y-5">
      <WorkspaceTitle title="Placement SDE-1 · 2026–27" />
      <WorkspaceTabs items={sections} value={tab} onChange={setTab} />
      {tab === "Core Subjects" && <CoreSubjects />}
      {tab === "English" && <EnglishHubPage />}
      {tab === "Interview" && <MockInterviewPage />}
    </div>
  );
}

function CoreSubjects() {
  const [subjects, setSubjects] = usePersistentState<CoreSubject[]>(
    CORE_SUBJECTS_STORAGE_KEY,
    DEFAULT_CORE_SUBJECTS,
  );
  const [editor, setEditor] = useState<EditorTarget | null>(null);
  const [draft, setDraft] = useState({ title: "", notes: "" });
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const overall = getOverallProgress(subjects);

  function openEditor(target: EditorTarget, title = "", notes = "") {
    setDraft({ title, notes });
    setEditor(target);
  }

  function saveEditor(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || !draft.title.trim()) return;
    const title = draft.title.trim();
    const notes = draft.notes.trim();
    setSubjects((current) => {
      if (editor.kind === "subject") {
        return editor.subjectId
          ? updateCoreSubject(current, editor.subjectId, { title })
          : addCoreSubject(current, { id: newId(), title, groups: [] });
      }
      if (editor.kind === "group") {
        return editor.groupId
          ? updateCoreGroup(current, editor.subjectId, editor.groupId, { title })
          : addCoreGroup(current, editor.subjectId, { id: newId(), title, topics: [] });
      }
      return editor.topicId
        ? updateCoreTopic(current, editor.subjectId, editor.groupId, editor.topicId, {
            title,
            notes,
          })
        : addCoreTopic(current, editor.subjectId, editor.groupId, {
            id: newId(),
            title,
            notes,
            done: false,
          });
    });
    setEditor(null);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    setSubjects((current) => {
      if (deleteTarget.kind === "subject") {
        return deleteCoreSubject(current, deleteTarget.subjectId);
      }
      if (deleteTarget.kind === "group") {
        return deleteCoreGroup(current, deleteTarget.subjectId, deleteTarget.groupId);
      }
      return deleteCoreTopic(
        current,
        deleteTarget.subjectId,
        deleteTarget.groupId,
        deleteTarget.topicId,
      );
    });
    setDeleteTarget(null);
  }

  return (
    <section className="space-y-2">
      <div className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="text-lg font-semibold">Core Subjects</h3>
          </div>
          <div aria-live="polite">
            <ProgressMeter progress={overall} label="Overall Core Subjects progress" />
          </div>
        </div>
        <Button onClick={() => openEditor({ kind: "subject" })}>
          <Plus /> Add subsection
        </Button>
      </div>

      {subjects.map((subject) => {
        const subjectProgress = getSubjectProgress(subject);
        return (
          <article key={subject.id} className="space-y-3 border-b border-border py-5">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h4 className="break-words text-base font-semibold">{subject.title}</h4>
                </div>
                <ProgressMeter
                  progress={subjectProgress}
                  label={`${subject.title} progress`}
                />
              </div>
              <div className="flex flex-wrap items-center gap-1">
                <Button
                  size="sm"
                  variant="outline"
                  aria-label={`Add topic group to ${subject.title}`}
                  onClick={() => openEditor({ kind: "group", subjectId: subject.id })}
                >
                  <Plus /> Add group
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  title={`Edit ${subject.title}`}
                  aria-label={`Edit ${subject.title}`}
                  onClick={() =>
                    openEditor({ kind: "subject", subjectId: subject.id }, subject.title)
                  }
                >
                  <Pencil />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  title={`Delete ${subject.title}`}
                  aria-label={`Delete ${subject.title}`}
                  onClick={() => setDeleteTarget({ kind: "subject", subjectId: subject.id })}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>

            {subject.groups.map((group) => {
              const groupProgress = getGroupProgress(group);
              return (
                <details key={group.id} className="group border-t border-border pl-2">
                  <summary className="flex list-none cursor-pointer items-center gap-3 py-3 [&::-webkit-details-marker]:hidden">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="break-words text-sm font-medium">{group.title}</span>
                      </div>
                      <ProgressMeter
                        progress={groupProgress}
                        label={`${group.title} progress`}
                        dense
                      />
                    </div>
                    <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="space-y-2 pb-4 pl-1">
                    <div className="flex flex-wrap items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          openEditor({ kind: "topic", subjectId: subject.id, groupId: group.id })
                        }
                      >
                        <Plus /> Add topic
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        title={`Edit ${group.title}`}
                        aria-label={`Edit ${group.title}`}
                        onClick={() =>
                          openEditor(
                            { kind: "group", subjectId: subject.id, groupId: group.id },
                            group.title,
                          )
                        }
                      >
                        <Pencil />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        title={`Delete ${group.title}`}
                        aria-label={`Delete ${group.title}`}
                        onClick={() =>
                          setDeleteTarget({
                            kind: "group",
                            subjectId: subject.id,
                            groupId: group.id,
                          })
                        }
                      >
                        <Trash2 />
                      </Button>
                    </div>
                    <ul className="divide-y divide-border">
                      {group.topics.map((topic) => (
                        <li key={topic.id} className="flex items-start gap-3 py-3">
                          <Checkbox
                            checked={topic.done}
                            aria-label={`Complete ${topic.title}`}
                            onCheckedChange={(checked) =>
                              setSubjects((current) =>
                                updateCoreTopic(
                                  current,
                                  subject.id,
                                  group.id,
                                  topic.id,
                                  { done: checked === true },
                                ),
                              )
                            }
                          />
                          <div className="min-w-0 flex-1">
                            <p
                              className={
                                topic.done
                                  ? "break-words text-sm text-muted-foreground line-through"
                                  : "break-words text-sm"
                              }
                            >
                              {topic.title}
                            </p>
                            {topic.notes && (
                              <p className="mt-1 break-words text-xs text-muted-foreground">
                                {topic.notes}
                              </p>
                            )}
                          </div>
                          <Button
                            size="icon"
                            variant="ghost"
                            title={`Edit ${topic.title}`}
                            aria-label={`Edit ${topic.title}`}
                            onClick={() =>
                              openEditor(
                                {
                                  kind: "topic",
                                  subjectId: subject.id,
                                  groupId: group.id,
                                  topicId: topic.id,
                                },
                                topic.title,
                                topic.notes,
                              )
                            }
                          >
                            <Pencil />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            title={`Delete ${topic.title}`}
                            aria-label={`Delete ${topic.title}`}
                            onClick={() =>
                              setDeleteTarget({
                                kind: "topic",
                                subjectId: subject.id,
                                groupId: group.id,
                                topicId: topic.id,
                              })
                            }
                          >
                            <Trash2 />
                          </Button>
                        </li>
                      ))}
                    </ul>
                    {!group.topics.length && (
                      <p className="py-2 text-sm text-muted-foreground">No topics yet.</p>
                    )}
                  </div>
                </details>
              );
            })}
            {!subject.groups.length && (
              <p className="py-2 text-sm text-muted-foreground">No topic groups yet.</p>
            )}
          </article>
        );
      })}
      {!subjects.length && (
        <p className="py-6 text-sm text-muted-foreground">No Core Subjects subsections yet.</p>
      )}

      <Dialog open={editor !== null} onOpenChange={(open) => !open && setEditor(null)}>
        <DialogContent>
          <form onSubmit={saveEditor} className="space-y-5">
            <DialogHeader>
              <DialogTitle>{getEditorTitle(editor)}</DialogTitle>
            </DialogHeader>
            <label className="block space-y-2 text-sm font-medium">
              Title
              <Input
                autoFocus
                value={draft.title}
                onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))}
                required
              />
            </label>
            {editor?.kind === "topic" && (
              <label className="block space-y-2 text-sm font-medium">
                Notes
                <Textarea
                  value={draft.notes}
                  onChange={(event) => setDraft((current) => ({ ...current, notes: event.target.value }))}
                  rows={4}
                />
              </label>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditor(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!draft.title.trim()}>
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{getDeleteTitle(deleteTarget)}</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.kind === "subject"
                ? "Its topic groups, checklist items, and completion marks will also be removed."
                : deleteTarget?.kind === "group"
                  ? "Its checklist items and completion marks will also be removed."
                  : "This checklist item and its completion mark will be removed."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={confirmDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

function ProgressMeter({
  progress,
  label,
  dense = false,
}: {
  progress: CoreProgress;
  label: string;
  dense?: boolean;
}) {
  return (
    <div className={dense ? "min-w-0 space-y-1" : "min-w-0 space-y-2"}>
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="tabular-nums">
          {progress.completed} / {progress.total} topics
        </span>
        <span className="font-mono tabular-nums">{progress.percent}%</span>
      </div>
      <Progress value={progress.percent} aria-label={label} className={dense ? "h-1.5" : "h-2"} />
    </div>
  );
}

function getEditorTitle(editor: EditorTarget | null) {
  if (!editor) return "Edit Core Subjects";
  if (editor.kind === "subject") return editor.subjectId ? "Edit subsection" : "Add subsection";
  if (editor.kind === "group") return editor.groupId ? "Edit topic group" : "Add topic group";
  return editor.topicId ? "Edit checklist topic" : "Add checklist topic";
}

function getDeleteTitle(target: DeleteTarget | null) {
  if (!target) return "Delete item?";
  if (target.kind === "subject") return "Delete this subsection?";
  if (target.kind === "group") return "Delete this topic group?";
  return "Delete this checklist topic?";
}