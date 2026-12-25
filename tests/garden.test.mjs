import assert from 'node:assert';
import { stageFor, unlocked, seasonOf } from '../src/utils/garden.ts';
assert.deepEqual([0, 1, 4, 5, 15, 99].map(stageFor), [0, 1, 1, 2, 3, 4]);
assert.ok(unlocked('tulip', 3, 0));
assert.ok(!unlocked('sunflower', 100, 2));
assert.deepEqual([11, 2, 5, 8].map((m) => seasonOf(new Date(2026, m, 10))), ['winter', 'spring', 'summer', 'autumn']);
console.log('garden tests passed');
