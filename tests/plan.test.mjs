import assert from 'node:assert';
import { overdueTasks, dueForDay } from '../src/utils/plan.ts';
const now = new Date(2026, 11, 25, 15, 30);
const t = (d, completed = false) => ({ dueDate: new Date(2026, 11, d, 10).toISOString(), completed });
assert.equal(overdueTasks([t(24), t(25), t(26), t(20, true), { dueDate: null }], now).length, 1);
assert.equal(new Date(dueForDay(new Date(2026, 11, 25), now)).getHours(), 16);
assert.equal(new Date(dueForDay(new Date(2026, 11, 28), now)).getHours(), 9);
console.log('plan tests passed');
