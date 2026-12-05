export interface LearningTopic {
  id: string;
  title: string;
  children: LearningTopic[];
  legacy?: string;
}
export interface LearningGroup {
  id: string;
  title: string;
  topics: LearningTopic[];
}
export type LearningTicks = Record<string, boolean>;
export function leaves(topics: LearningTopic[]): LearningTopic[] {
  return topics.flatMap((t) => (t.children.length ? leaves(t.children) : [t]));
}
export function tickKey(topic: LearningTopic, column: string) {
  return topic.legacy ? `${topic.legacy}:${column}` : `${topic.id}:${column}`;
}
export function trackProgress(topics: LearningTopic[], ticks: LearningTicks, columns: string[]) {
  const nodes = leaves(topics);
  const total = nodes.length * columns.length;
  const completed = nodes.reduce(
    (n, t) => n + columns.filter((c) => ticks[tickKey(t, c)]).length,
    0,
  );
  return { total, completed, percent: total ? Math.round((completed / total) * 100) : 0 };
}
export function editTopic(
  topics: LearningTopic[],
  id: string,
  update: (t: LearningTopic) => LearningTopic,
): LearningTopic[] {
  return topics.map((t) =>
    t.id === id ? update(t) : { ...t, children: editTopic(t.children, id, update) },
  );
}
export function removeTopic(topics: LearningTopic[], id: string): LearningTopic[] {
  return topics
    .filter((t) => t.id !== id)
    .map((t) => ({ ...t, children: removeTopic(t.children, id) }));
}
export function moveItem<T extends { id: string }>(items: T[], id: string, offset: number): T[] {
  const from = items.findIndex((i) => i.id === id);
  const to = from + offset;
  if (from < 0 || to < 0 || to >= items.length) return items;
  const result = [...items];
  const item = result[from];
  if (!item) return items;
  result.splice(from, 1);
  result.splice(to, 0, item);
  return result;
}
export function moveTopic(topics: LearningTopic[], id: string, offset: number): LearningTopic[] {
  if (topics.some((t) => t.id === id)) return moveItem(topics, id, offset);
  return topics.map((t) => ({ ...t, children: moveTopic(t.children, id, offset) }));
}
