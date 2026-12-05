export const DEFAULT_COMMUTE = { departure: "", returnEarly: "", returnLate: "" };
export interface CollegeEntry {
  id: string;
  text: string;
  date: string;
  done: boolean;
}
export function collegeEntriesFor(entries: CollegeEntry[], mode: string, date: string) {
  if (mode === "All") return entries;
  if (!date) return [];
  return entries.filter((e) =>
    mode === "Daily"
      ? e.date.slice(0, 10) === date
      : !!e.date && weekStart(e.date.slice(0, 10)) === weekStart(date),
  );
}
export function weekStart(date: string) {
  const d = new Date(`${date}T12:00:00`);
  if (!Number.isFinite(d.getTime())) return "";
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
