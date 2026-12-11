export function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function localeFor(lang: string): string {
  return lang === 'fr' ? 'fr-FR' : 'en-US';
}

export function formatTime(d: Date, lang: string): string {
  return d.toLocaleTimeString(localeFor(lang), { hour: '2-digit', minute: '2-digit' });
}

/** Whole days between `d` and `now` (0 = today, 1 = tomorrow, -1 = yesterday). */
export function dayDiff(d: Date, now: Date = new Date()): number {
  return Math.round((startOfDay(d).getTime() - startOfDay(now).getTime()) / 86400000);
}

export function dayLabel(d: Date, lang: string, labels: { today: string; tomorrow: string }, now: Date = new Date()): string {
  const diff = dayDiff(d, now);
  if (diff === 0) return labels.today;
  if (diff === 1) return labels.tomorrow;
  return d.toLocaleDateString(localeFor(lang), { month: 'short', day: 'numeric' });
}

export function dayKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Monday-first for French, Sunday-first otherwise. 0 = Sunday, 1 = Monday. */
export function weekStartsOn(lang: string): 0 | 1 {
  return lang === 'fr' ? 1 : 0;
}

export function startOfWeek(d: Date, lang: string): Date {
  const s = startOfDay(d);
  const diff = (s.getDay() - weekStartsOn(lang) + 7) % 7;
  return addDays(s, -diff);
}

/** Calendar grid for a month: rows of 7 cells, null for padding days. */
export function monthGrid(anchor: Date, lang: string): (Date | null)[][] {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const daysInMonth = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() - weekStartsOn(lang) + 7) % 7;
  const cells: (Date | null)[] = Array(lead).fill(null);
  for (let i = 1; i <= daysInMonth; i++) cells.push(new Date(anchor.getFullYear(), anchor.getMonth(), i));
  while (cells.length % 7 !== 0) cells.push(null);
  const rows: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}

export function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}
