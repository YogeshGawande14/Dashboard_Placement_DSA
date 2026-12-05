import type {
  CoreChecklistItem,
  CoreSubject,
  CoreTopicGroup,
} from "@/data/placement-core-subjects";

export const CORE_SUBJECTS_STORAGE_KEY = "placement:core-subjects:v1";

export interface CoreProgress {
  completed: number;
  total: number;
  percent: number;
}

export function getGroupProgress(group: CoreTopicGroup): CoreProgress {
  const completed = group.topics.filter((topic) => topic.done).length;
  const total = group.topics.length;
  return { completed, total, percent: total ? Math.round((completed / total) * 100) : 0 };
}

export function getSubjectProgress(subject: CoreSubject): CoreProgress {
  const topics = subject.groups.flatMap((group) => group.topics);
  const completed = topics.filter((topic) => topic.done).length;
  const total = topics.length;
  return { completed, total, percent: total ? Math.round((completed / total) * 100) : 0 };
}

export function getOverallProgress(subjects: CoreSubject[]): CoreProgress {
  const progress = subjects.map(getSubjectProgress);
  const completed = progress.reduce((sum, subject) => sum + subject.completed, 0);
  const total = progress.reduce((sum, subject) => sum + subject.total, 0);
  return { completed, total, percent: total ? Math.round((completed / total) * 100) : 0 };
}

export function addCoreSubject(subjects: CoreSubject[], subject: CoreSubject): CoreSubject[] {
  return [...subjects, subject];
}

export function updateCoreSubject(
  subjects: CoreSubject[],
  subjectId: string,
  patch: Pick<CoreSubject, "title">,
): CoreSubject[] {
  return subjects.map((subject) => (subject.id === subjectId ? { ...subject, ...patch } : subject));
}

export function deleteCoreSubject(subjects: CoreSubject[], subjectId: string): CoreSubject[] {
  return subjects.filter((subject) => subject.id !== subjectId);
}

export function addCoreGroup(
  subjects: CoreSubject[],
  subjectId: string,
  group: CoreTopicGroup,
): CoreSubject[] {
  return subjects.map((subject) =>
    subject.id === subjectId ? { ...subject, groups: [...subject.groups, group] } : subject,
  );
}

export function updateCoreGroup(
  subjects: CoreSubject[],
  subjectId: string,
  groupId: string,
  patch: Pick<CoreTopicGroup, "title">,
): CoreSubject[] {
  return subjects.map((subject) =>
    subject.id === subjectId
      ? {
          ...subject,
          groups: subject.groups.map((group) =>
            group.id === groupId ? { ...group, ...patch } : group,
          ),
        }
      : subject,
  );
}

export function deleteCoreGroup(
  subjects: CoreSubject[],
  subjectId: string,
  groupId: string,
): CoreSubject[] {
  return subjects.map((subject) =>
    subject.id === subjectId
      ? { ...subject, groups: subject.groups.filter((group) => group.id !== groupId) }
      : subject,
  );
}

export function addCoreTopic(
  subjects: CoreSubject[],
  subjectId: string,
  groupId: string,
  topic: CoreChecklistItem,
): CoreSubject[] {
  return subjects.map((subject) =>
    subject.id === subjectId
      ? {
          ...subject,
          groups: subject.groups.map((group) =>
            group.id === groupId ? { ...group, topics: [...group.topics, topic] } : group,
          ),
        }
      : subject,
  );
}

export function updateCoreTopic(
  subjects: CoreSubject[],
  subjectId: string,
  groupId: string,
  topicId: string,
  patch: Partial<Pick<CoreChecklistItem, "title" | "notes" | "done">>,
): CoreSubject[] {
  return subjects.map((subject) =>
    subject.id === subjectId
      ? {
          ...subject,
          groups: subject.groups.map((group) =>
            group.id === groupId
              ? {
                  ...group,
                  topics: group.topics.map((topic) =>
                    topic.id === topicId ? { ...topic, ...patch } : topic,
                  ),
                }
              : group,
          ),
        }
      : subject,
  );
}

export function deleteCoreTopic(
  subjects: CoreSubject[],
  subjectId: string,
  groupId: string,
  topicId: string,
): CoreSubject[] {
  return subjects.map((subject) =>
    subject.id === subjectId
      ? {
          ...subject,
          groups: subject.groups.map((group) =>
            group.id === groupId
              ? { ...group, topics: group.topics.filter((topic) => topic.id !== topicId) }
              : group,
          ),
        }
      : subject,
  );
}