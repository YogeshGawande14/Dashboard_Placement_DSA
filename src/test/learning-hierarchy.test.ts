import { describe, expect, it } from "vitest";
import {
  trackProgress,
  editTopic,
  removeTopic,
  moveTopic,
  type LearningTopic,
} from "@/lib/learning-tracks";
import { primarySection } from "@/lib/navigation";
import { recordRevisionPass, revisionPasses, revisionDates, type Revision } from "@/lib/revisions";
import { JAVA_GROUPS, DSA_GROUPS, JAVA_LEGACY } from "@/data/learning-tracks";
import { suggestedProjects } from "@/lib/project-builds";
import { SEED_PROJECTS } from "@/data/projects-seed";
const topics: LearningTopic[] = [
  {
    id: "parent",
    title: "Core",
    children: [
      { id: "a", title: "First", children: [] },
      { id: "b", title: "Second", children: [] },
    ],
  },
];
describe("Editable learning tracks", () => {
  it("calculates live overall and category progress from leaf checkboxes", () => {
    expect(
      trackProgress(topics, { "a:Theory": true, "a:Practice": true, "b:Actual Dev": true }, [
        "Theory",
        "Practice",
        "Actual Dev",
      ]),
    ).toEqual({ total: 6, completed: 3, percent: 50 });
    expect(trackProgress(topics[0]?.children ?? [], {}, ["Completed"]).percent).toBe(0);
  });
  it("keeps saved Java ticks by legacy key even after title edits", () => {
    const original = JAVA_LEGACY.topics[0];
    if (!original) throw new Error("Missing saved topic");
    const renamed = editTopic([original], original.id, (t) => ({ ...t, title: "Renamed" }));
    expect(
      trackProgress(renamed, { "Java fundamentals & OOP:Theory": true }, [
        "Theory",
        "Practice",
        "Actual Dev",
      ]),
    ).toEqual({ total: 3, completed: 1, percent: 33 });
  });
  it("edits, reorders, and removes nested topics without changing other nodes", () => {
    const edited = editTopic(topics, "a", (t) => ({ ...t, title: "Updated" }));
    expect(edited[0]?.children[0]?.title).toBe("Updated");
    expect(moveTopic(edited, "b", -1)[0]?.children.map((t) => t.id)).toEqual(["b", "a"]);
    expect(removeTopic(edited, "a")[0]?.children.map((t) => t.id)).toEqual(["b"]);
  });
  it("contains four Java and eight DSA major tracks", () => {
    expect(JAVA_GROUPS).toHaveLength(4);
    expect(DSA_GROUPS).toHaveLength(8);
  });
});
it("restores DSA as its own section while keeping other workspace mappings", () => {
  expect(primarySection("/")).toBe("/");
  expect(primarySection("/study")).toBe("/study");
  expect(primarySection("/notes")).toBe("/study");
  expect(primarySection("/english")).toBe("/placement");
  expect(primarySection("/interview")).toBe("/placement");
  expect(primarySection("/focus")).toBe("/focus");
  expect(primarySection("/college")).toBe("/college");
  expect(primarySection("/projects")).toBe("/projects");
  expect(primarySection("/private")).toBe("/private");
});
it("requires three revision passes, caps at 3, and preserves legacy completed entries", () => {
  let r: Revision = { id: "r", topic: "Git", due: 0, done: false, alerted: false };
  r = recordRevisionPass(r);
  expect(revisionPasses(r)).toBe(1);
  expect(r.done).toBe(false);
  r = recordRevisionPass(r);
  expect(revisionPasses(r)).toBe(2);
  expect(r.done).toBe(false);
  r = recordRevisionPass(r);
  expect(revisionPasses(r)).toBe(3);
  expect(r.done).toBe(true);
  expect(revisionPasses(recordRevisionPass(r))).toBe(3);
  expect(revisionPasses({ id: "old", topic: "Old", due: 0, done: true, alerted: true })).toBe(3);
  expect(revisionDates(0)).toEqual([86400000, 172800000, 259200000, 432000000, 604800000]);
});
it("suggests missing builds without duplicating or replacing existing projects", () => {
  expect(suggestedProjects(SEED_PROJECTS).map((p) => p.name)).toEqual([
    "Orbit",
    "Garage Management System",
  ]);
  expect(SEED_PROJECTS.map((p) => p.id)).toEqual(["tixify", "sheti-bandhu", "narmada-digital"]);
});
