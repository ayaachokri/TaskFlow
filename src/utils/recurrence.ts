import { TaskFrequency } from '../types/task';

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/** `anchor` moved forward by n periods. Monthly keeps the day-of-month, clamped (Jan 31 -> Feb 28/29). */
function step(anchor: Date, frequency: TaskFrequency, n: number): Date {
  const d = new Date(anchor);
  if (frequency === 'daily') d.setDate(anchor.getDate() + n);
  else if (frequency === 'weekly') d.setDate(anchor.getDate() + 7 * n);
  else if (frequency === 'monthly') {
    const target = new Date(anchor.getFullYear(), anchor.getMonth() + n, 1);
    const day = Math.min(anchor.getDate(), daysInMonth(target.getFullYear(), target.getMonth()));
    return new Date(target.getFullYear(), target.getMonth(), day, anchor.getHours(), anchor.getMinutes(), 0, 0);
  }
  return d;
}

/**
 * Due date (ISO) of the next occurrence of a repeating task, or null for one-time tasks.
 *  - Stays on the original schedule (always `anchor + n periods`), so it never drifts.
 *  - Always lands in the future: finishing a daily task 3 days late gives the next upcoming day,
 *    not a date that is already in the past.
 *  - A task without a due date repeats from today at 09:00.
 */
export function nextOccurrence(dueDate: string | null, frequency: TaskFrequency, now: Date = new Date()): string | null {
  if (frequency === 'once') return null;
  let anchor: Date;
  if (dueDate) anchor = new Date(dueDate);
  else {
    anchor = new Date(now);
    anchor.setHours(9, 0, 0, 0);
  }
  // Jump close to `now` first (a task can be years overdue), then walk forward to the first future date.
  let n = 1;
  if (now.getTime() > anchor.getTime()) {
    if (frequency === 'monthly') {
      n = (now.getFullYear() - anchor.getFullYear()) * 12 + (now.getMonth() - anchor.getMonth());
    } else {
      const period = frequency === 'daily' ? 86400000 : 604800000;
      n = Math.floor((now.getTime() - anchor.getTime()) / period);
    }
    n = Math.max(1, n - 1); // -1 guards against DST shifting a date by an hour
  }
  let next = step(anchor, frequency, n);
  while (next.getTime() <= now.getTime() && n < 100000) {
    n++;
    next = step(anchor, frequency, n);
  }
  return next.toISOString();
}
