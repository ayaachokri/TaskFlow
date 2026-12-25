import type { Task } from '../types/task';

/** Open tasks due before today (oldest first). */
export function overdueTasks(tasks: Task[], now = new Date()): Task[] {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return tasks
    .filter((t) => !t.completed && t.dueDate && new Date(t.dueDate).getTime() < start)
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());
}

/** Due time for a task added from the planner: 09:00, or the next full hour if that has passed today. */
export function dueForDay(day: Date, now = new Date()): string {
  const d = new Date(day);
  d.setHours(9, 0, 0, 0);
  if (d.toDateString() === now.toDateString() && d <= now) {
    d.setHours(Math.min(now.getHours() + 1, 23), now.getHours() >= 23 ? 59 : 0, 0, 0);
  }
  return d.toISOString();
}
