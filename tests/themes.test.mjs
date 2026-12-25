import assert from 'node:assert';
import { THEMES } from '../src/constants/theme.ts';
const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
const garden = THEMES.filter((t) => t.colors.botanical);
assert.equal(garden.length, 7);
for (const { id, colors: c } of garden)
  for (const bg of [c.background, c.card, c.surface]) assert.ok(ratio(c.text, bg) >= 4.5, `${id} text on ${bg}`);
console.log('theme tests passed');
