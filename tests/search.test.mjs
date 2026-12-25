import assert from 'node:assert';
import { searchTasks } from '../src/utils/search.ts';
const tasks = [{ title: 'Réviser', description: 'maths', category: 'study' }, { title: 'Gym', description: '' }];
assert.equal(searchTasks(tasks, 'revi', null).length, 1);
assert.equal(searchTasks(tasks, 'MATHS', 'study').length, 1);
assert.equal(searchTasks(tasks, '', 'work').length, 0);
assert.equal(searchTasks(tasks, '  ', null).length, 2);
console.log('search tests passed');
