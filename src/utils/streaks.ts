const monday = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));

/** Consecutive Monday-based weeks with at least one completion. An empty current week does not break it yet. */
export function weekStreak(completions: Date[], now = new Date()): number {
  const weeks = new Set(completions.map((d) => monday(d).getTime()));
  const cursor = monday(now);
  if (!weeks.has(cursor.getTime())) cursor.setDate(cursor.getDate() - 7);
  let n = 0;
  while (weeks.has(cursor.getTime())) {
    n++;
    cursor.setDate(cursor.getDate() - 7);
  }
  return n;
}
