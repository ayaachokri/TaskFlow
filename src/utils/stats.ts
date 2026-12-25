import { Task, TaskPriority } from '../types/task';

export interface WeeklyCompletion {
  label: string;   
  count: number;
}

export interface PriorityBreakdown {
  priority: TaskPriority;
  count: number;
}

export function getCompletionRate(tasks: Task[]): number {
  if (tasks.length === 0) return 0;
  const completed = tasks.filter((t) => t.completed).length;
  return Math.round((completed / tasks.length) * 100);
}


export function getWeeklyCompletions(tasks: Task[]): WeeklyCompletion[] {
  const days: WeeklyCompletion[] = [];
  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);

    const count = tasks.filter((t) => {
      if (!t.completed) return false;
      const updated = new Date(t.completedAt ?? t.updatedAt);
      return updated >= date && updated < nextDate;
    }).length;

    days.push({ label: dayLabels[date.getDay()], count });
  }

  return days;
}

export function getPriorityBreakdown(tasks: Task[]): PriorityBreakdown[] {
  const priorities: TaskPriority[] = ['high', 'medium', 'low'];
  return priorities.map((priority) => ({
    priority,
    count: tasks.filter((t) => t.priority === priority).length,
  }));
}

export function getCurrentStreak(tasks: Task[]): number {
  const completionDates = new Set(
    tasks
      .filter((t) => t.completed)
      .map((t) => {
        const d = new Date(t.completedAt ?? t.updatedAt);
        d.setHours(0, 0, 0, 0);
        return d.getTime();
      })
  );

  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!completionDates.has(cursor.getTime())) cursor.setDate(cursor.getDate() - 1);

  while (completionDates.has(cursor.getTime())) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function getTotalCompleted(tasks: Task[]): number {
  return tasks.filter((t) => t.completed).length;
}

// Longest-ever streak, unlike getCurrentStreak which only counts
// consecutive days ending today.
export function getLongestStreak(tasks: Task[]): number {
  const dayMs = 24 * 60 * 60 * 1000;
  const completionDates = Array.from(
    new Set(
      tasks
        .filter((t) => t.completed)
        .map((t) => {
          const d = new Date(t.completedAt ?? t.updatedAt);
          d.setHours(0, 0, 0, 0);
          return d.getTime();
        })
    )
  ).sort((a, b) => a - b);

  let longest = 0;
  let current = 0;
  let prev: number | null = null;

  for (const date of completionDates) {
    current = prev !== null && date - prev === dayMs ? current + 1 : 1;
    longest = Math.max(longest, current);
    prev = date;
  }

  return longest;
}

// ---- Phase 4: time-based helpers (use completedAt, falling back to updatedAt) ----
export function completionDate(t: Task): Date | null {
  return t.completed ? new Date(t.completedAt ?? t.updatedAt) : null;
}

function localDayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

/** Number of tasks completed per local day, keyed by "YYYY-M-D". */
export function completionsByDay(tasks: Task[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const t of tasks) {
    const d = completionDate(t);
    if (!d) continue;
    const k = localDayKey(d);
    map[k] = (map[k] ?? 0) + 1;
  }
  return map;
}

export function countOn(map: Record<string, number>, day: Date): number {
  return map[localDayKey(day)] ?? 0;
}

/** Last `days` days (oldest first), ending today. */
export function getDailyCounts(tasks: Task[], days: number, end: Date = new Date()): { date: Date; count: number }[] {
  const map = completionsByDay(tasks);
  const out: { date: Date; count: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(end.getFullYear(), end.getMonth(), end.getDate() - i);
    out.push({ date: d, count: countOn(map, d) });
  }
  return out;
}

/** Rolling 7-day blocks (oldest first) ending today. */
export function getWeeklyTotals(tasks: Task[], weeks: number, end: Date = new Date()): { start: Date; count: number }[] {
  const daily = getDailyCounts(tasks, weeks * 7, end);
  const out: { start: Date; count: number }[] = [];
  for (let w = 0; w < weeks; w++) {
    const block = daily.slice(w * 7, w * 7 + 7);
    out.push({ start: block[0].date, count: block.reduce((s, x) => s + x.count, 0) });
  }
  return out;
}

export function getCompletedThisMonth(tasks: Task[], now: Date = new Date()): number {
  return tasks.filter((t) => {
    const d = completionDate(t);
    return d && d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }).length;
}
