import assert from 'node:assert';
import { weekStreak } from '../src/utils/streaks.ts';
const d = (day) => new Date(2026, 11, day, 12);
assert.equal(weekStreak([d(22), d(16), d(8)], d(25)), 3);
assert.equal(weekStreak([d(16)], d(25)), 1);
assert.equal(weekStreak([d(8)], d(25)), 0);
console.log('streak tests passed');
