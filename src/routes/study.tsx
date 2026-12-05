import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { NotesPage } from "./notes";
import { DsaTracker } from "./index";
import { Planner, WorkspaceTabs, WorkspaceTitle } from "@/components/dashboard/Workspace";
import { RevisionSchedule } from "@/components/dashboard/RevisionSchedule";
import { LearningTrack } from "@/components/dashboard/LearningTrack";
import { StudyTimetable } from "@/components/dashboard/StudyTimetable";
import { JAVA_GROUPS, DSA_GROUPS, JAVA_LEGACY, DSA_LEGACY } from "@/data/learning-tracks";
export const Route = createFileRoute("/study")({
  head: () => ({
    meta: [
      { title: "Study Workspace | DevPulse" },
      {
        name: "description",
        content:
          "Notes, revision timetable, Java full stack checklist, DSA theory and learning roadmaps.",
      },
      { property: "og:title", content: "Study Workspace | DevPulse" },
      { property: "og:description", content: "Your notes and study plans in one workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Study,
});
const sections = [
  "Notes",
  "Java Full Stack",
  "DSA",
  "Other Subjects",
  "My Path & Next Steps",
  "Revision Alerts",
  "Timetable",
];
function Study() {
  const [tab, setTab] = useState("Notes");
  const [dsaTab, setDsaTab] = useState("A2Z Sheet");
  return (
    <div className="space-y-5">
      <WorkspaceTitle title="Study" />
      <WorkspaceTabs items={sections} value={tab} onChange={setTab} />
      <div hidden={tab !== "Notes"}>
        <NotesPage />
      </div>
      {tab === "Java Full Stack" && (
        <LearningTrack
          title="Java Full Stack"
          storageKey="study:java-structure:v2"
          ticksKey="study:java-checklist:v1"
          initial={[...JAVA_GROUPS, JAVA_LEGACY]}
          columns={["Theory", "Practice", "Actual Dev"]}
        />
      )}
      {tab === "DSA" && (
        <div className="space-y-5">
          <WorkspaceTabs items={["A2Z Sheet", "Theory", "Tracklist"]} value={dsaTab} onChange={setDsaTab} />
          {dsaTab === "A2Z Sheet" && <DsaTracker />}
          {dsaTab === "Theory" && (
            <LearningTrack
              title="DSA Theory"
              storageKey="study:dsa-structure:v2"
              ticksKey="study:dsa-theory:v1"
              initial={[...DSA_GROUPS, DSA_LEGACY]}
              columns={["Reviewed"]}
            />
          )}
          {dsaTab === "Tracklist" && (
              <LearningTrack
                title="DSA Topic Tracklist"
                storageKey="study:dsa-tracklist-structure:v1"
                ticksKey="study:dsa-tracklist-ticks:v1"
                initial={DSA_GROUPS}
              />
          )}
        </div>
      )}
      {tab === "Other Subjects" && (
        <LearningTrack
          title="Other Subjects"
          storageKey="study:other-subjects:v1"
          ticksKey="study:other-subject-ticks:v1"
          initial={[]}
        />
      )}
      {tab === "My Path & Next Steps" && (
        <div className="space-y-6">
          <LearningTrack
            title="My Path & Next Steps"
            storageKey="study:custom-paths:v1"
            ticksKey="study:custom-path-ticks:v1"
            initial={[]}
            ordered
          />
          <Planner storageKey="study:roadmaps:v1" title="Saved roadmap milestones" />
        </div>
      )}
      {tab === "Revision Alerts" && <RevisionSchedule />}
      {tab === "Timetable" && <StudyTimetable />}
    </div>
  );
}
