import assert from 'node:assert';
import { stageFor, unlocked } from '../src/utils/garden.ts';
assert.deepEqual([0, 1, 4, 5, 15, 99].map(stageFor), [0, 1, 1, 2, 3, 4]);
assert.ok(unlocked('tulip', 3, 0));
assert.ok(!unlocked('sunflower', 100, 2));
console.log('garden tests passed');
