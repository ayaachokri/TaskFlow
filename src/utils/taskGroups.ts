import { Task, PRIORITY_ORDER } from '../types/task';
import { addDays, startOfDay } from './dates';

export type TaskFilter = 'all' | 'today' | 'upcoming' | 'anytime' | 'done';
export type TaskSort = 'priority' | 'due';
export type TaskBucket = 'overdue' | 'today' | 'upcoming' | 'anytime' | 'done';

export const BUCKET_ORDER: TaskBucket[] = ['overdue', 'today', 'upcoming', 'anytime', 'done'];

export function bucketOf(task: Task, now: Date = new Date()): TaskBucket {
  if (task.completed) return 'done';
  if (!task.dueDate) return 'anytime';
  const due = new Date(task.dueDate).getTime();
  const sod = startOfDay(now);
  if (due < sod.getTime()) return 'overdue';
  if (due < addDays(sod, 1).getTime()) return 'today';
  return 'upcoming';
}

function dueMs(t: Task): number {
  return t.dueDate ? new Date(t.dueDate).getTime() : Number.POSITIVE_INFINITY;
}

export function sortTasks(tasks: Task[], sort: TaskSort): Task[] {
  return [...tasks].sort((a, b) => {
    if (sort === 'due') {
      return dueMs(a) - dueMs(b) || PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    }
    return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || dueMs(a) - dueMs(b);
  });
}

const FILTER_BUCKETS: Record<Exclude<TaskFilter, 'all'>, TaskBucket[]> = {
  today: ['overdue', 'today'],
  upcoming: ['upcoming'],
  anytime: ['anytime'],
  done: ['done'],
};

export interface TaskSection {
  bucket: TaskBucket;
  data: Task[];
}

export function buildSections(tasks: Task[], filter: TaskFilter, sort: TaskSort, now: Date = new Date()): TaskSection[] {
  const allowed = filter === 'all' ? BUCKET_ORDER : FILTER_BUCKETS[filter];
  const sections: TaskSection[] = [];
  for (const bucket of BUCKET_ORDER) {
    if (!allowed.includes(bucket)) continue;
    let data = tasks.filter((t) => bucketOf(t, now) === bucket);
    if (data.length === 0) continue;
    data =
      bucket === 'done'
        ? [...data].sort(
            (a, b) =>
              new Date(b.completedAt ?? b.updatedAt).getTime() - new Date(a.completedAt ?? a.updatedAt).getTime()
          )
        : sortTasks(data, sort);
    sections.push({ bucket, data });
  }
  return sections;
}

/** Today's progress: what was finished today, out of everything that belonged to today. */
export function todayProgress(tasks: Task[], now: Date = new Date()): { done: number; total: number } {
  const sod = startOfDay(now).getTime();
  const eod = addDays(startOfDay(now), 1).getTime();
  let done = 0;
  let total = 0;
  for (const t of tasks) {
    const due = t.dueDate ? new Date(t.dueDate).getTime() : null;
    if (t.completed) {
      const at = new Date(t.completedAt ?? t.updatedAt).getTime();
      if (at >= sod && at < eod) {
        done++;
        total++;
      }
    } else if (due !== null && due < eod) {
      total++; // due today, or overdue and still open
    }
  }
  return { done, total };
}
