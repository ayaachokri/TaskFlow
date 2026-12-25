import type { Task } from '../types/task';

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Case- and accent-insensitive search in title and description, plus an optional category. */
export function searchTasks(tasks: Task[], query: string, category: string | null): Task[] {
  const q = norm(query);
  return tasks.filter(
    (t) => (!category || t.category === category) && (!q || norm(`${t.title} ${t.description}`).includes(q))
  );
}
