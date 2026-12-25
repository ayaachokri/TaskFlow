/** Growth is derived from completed tasks, so it cannot be duplicated and missing a day removes nothing. */
export const STAGES = [0, 1, 5, 15, 30]; // completed tasks needed for seed … mature garden
export const stageFor = (points: number) => STAGES.filter((n) => points >= n).length - 1;

export const PLANTS = [
  { id: 'tulip', need: 'points', target: 3 },
  { id: 'mushroom', need: 'points', target: 8 },
  { id: 'sunflower', need: 'streak', target: 3 },
  { id: 'butterfly', need: 'streak', target: 7 },
  { id: 'tree', need: 'points', target: 25 },
] as const;
export type PlantId = (typeof PLANTS)[number]['id'];

export const unlocked = (id: PlantId, points: number, best: number) => {
  const p = PLANTS.find((x) => x.id === id)!;
  return (p.need === 'points' ? points : best) >= p.target;
};

/** Northern-hemisphere season, by month. */
export const seasonOf = (d: Date) => (['winter', 'spring', 'summer', 'autumn'] as const)[Math.floor(((d.getMonth() + 1) % 12) / 3)];
