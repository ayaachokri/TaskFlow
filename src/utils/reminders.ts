import type { Task } from '../types/task';

export interface PlannedReminder { id: string; title: string; body: string; date: number }

const KINDS = [
  { key: 'day', before: 86400000, title: 'Task due tomorrow' },
  { key: 'hour', before: 3600000, title: 'Task due in 1 hour' },
];
const MAX = 60; // iOS keeps at most 64 pending local notifications

/** The reminders that should be pending right now. Stable ids, so there are no duplicates. */
export function planReminders(tasks: Task[], enabled: boolean, now = Date.now()): PlannedReminder[] {
  if (!enabled) return [];
  const out: PlannedReminder[] = [];
  for (const t of tasks) {
    if (t.completed || !t.dueDate) continue;
    const due = new Date(t.dueDate).getTime();
    for (const k of KINDS) {
      const date = due - k.before;
      if (date > now) out.push({ id: `task:${t.id}:${k.key}`, title: k.title, body: t.title, date });
    }
  }
  return out.sort((a, b) => a.date - b.date).slice(0, MAX);
}
