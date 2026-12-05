import { describe, expect, it } from "vitest";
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
} from "@/lib/core-subjects";

const progressFixture: CoreSubject[] = [
  {
    id: "dbms",
    title: "DBMS",
    groups: [
      {
        id: "transactions",
        title: "Transactions & Concurrency Control",
        topics: [
          { id: "acid", title: "ACID properties", notes: "", done: false },
          { id: "mvcc", title: "MVCC", notes: "", done: false },
        ],
      },
    ],
  },
  {
    id: "computer-networks",
    title: "Computer Networks",
    groups: [
      {
        id: "layers",
        title: "Layered Architecture",
        topics: [{ id: "osi", title: "OSI 7-layer model", notes: "", done: false }],
      },
    ],
  },
];

describe("Placement Core Subjects", () => {
  it("includes the four requested subsections and their topic groups", () => {
    expect(DEFAULT_CORE_SUBJECTS.map((subject) => subject.title)).toEqual([
      "DBMS",
      "Computer Networks",
      "Operating Systems",
      "OOP & System Design",
    ]);
    expect(DEFAULT_CORE_SUBJECTS.map((subject) => subject.groups.map((group) => group.title))).toEqual([
      [
        "ER Model & Relational Algebra",
        "Normalization & Functional Dependencies",
        "Transactions & Concurrency Control",
        "Indexing, Storage & Query Processing",
      ],
      [
        "Layered Architecture",
        "Physical, Data Link & LAN",
        "Network Layer & Routing",
        "Transport & Application Layers",
      ],
      ["Processes & Threads", "CPU Scheduling", "Synchronization & Deadlocks", "Memory Management & Storage"],
      ["OOP & Design Principles", "System & API Design Basics"],
    ]);
  });

  it("updates per-group, per-subject, and overall percentages when topics are checked", () => {
    expect(getOverallProgress(progressFixture)).toEqual({ completed: 0, total: 3, percent: 0 });
    const checked = updateCoreTopic(progressFixture, "dbms", "transactions", "acid", {
      done: true,
    });
    const dbms = checked.find((subject) => subject.id === "dbms");
    expect(dbms).toBeDefined();
    if (!dbms) throw new Error("DBMS fixture missing");
    const transactions = dbms.groups.find((group) => group.id === "transactions");
    expect(transactions).toBeDefined();
    if (!transactions) throw new Error("Transactions fixture missing");
    expect(getGroupProgress(transactions)).toEqual({ completed: 1, total: 2, percent: 50 });
    expect(getSubjectProgress(dbms)).toEqual({ completed: 1, total: 2, percent: 50 });
    expect(getOverallProgress(checked)).toEqual({ completed: 1, total: 3, percent: 33 });
  });

  it("uses a separate save key so the earlier Core CS checklist remains untouched", () => {
    expect(CORE_SUBJECTS_STORAGE_KEY).toBe("placement:core-subjects:v1");
    expect(CORE_SUBJECTS_STORAGE_KEY).not.toBe("placement:core-cs:v1");
  });

  it("supports adding, editing, and deleting subsections and topic groups", () => {
    const added = addCoreSubject(progressFixture, { id: "custom", title: "Custom", groups: [] });
    const renamed = updateCoreSubject(added, "custom", { title: "Custom Subjects" });
    const withGroup = addCoreGroup(renamed, "custom", {
      id: "custom-group",
      title: "Foundations",
      topics: [],
    });
    const renamedGroup = updateCoreGroup(withGroup, "custom", "custom-group", {
      title: "Core Foundations",
    });
    expect(renamedGroup.find((subject) => subject.id === "custom")?.groups[0]?.title).toBe(
      "Core Foundations",
    );
    const withoutGroup = deleteCoreGroup(renamedGroup, "custom", "custom-group");
    expect(withoutGroup.find((subject) => subject.id === "custom")?.groups).toEqual([]);
    const withoutSubject = deleteCoreSubject(withoutGroup, "custom");
    expect(withoutSubject.some((subject) => subject.id === "custom")).toBe(false);
    expect(progressFixture.some((subject) => subject.id === "custom")).toBe(false);
  });

  it("supports adding, editing notes and completion, and deleting checklist topics", () => {
    const withTopic = addCoreTopic(progressFixture, "dbms", "transactions", {
      id: "custom-topic",
      title: "Draft topic",
      notes: "",
      done: false,
    });
    const edited = updateCoreTopic(withTopic, "dbms", "transactions", "custom-topic", {
      title: "Locking review",
      notes: "Compare 2PL with MVCC.",
      done: true,
    });
    const dbms = edited.find((subject) => subject.id === "dbms");
    expect(dbms?.groups[0]?.topics.find((topic) => topic.id === "custom-topic")).toEqual({
      id: "custom-topic",
      title: "Locking review",
      notes: "Compare 2PL with MVCC.",
      done: true,
    });
    const withoutTopic = deleteCoreTopic(edited, "dbms", "transactions", "custom-topic");
    expect(
      withoutTopic
        .find((subject) => subject.id === "dbms")
        ?.groups[0]?.topics.some((topic) => topic.id === "custom-topic"),
    ).toBe(false);
    expect(progressFixture[0]?.groups[0]?.topics).toHaveLength(2);
  });
});