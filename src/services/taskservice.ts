import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  writeBatch,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import { Task, TaskFormData } from '../types/task';
import { nextOccurrence } from '../utils/recurrence';

const TASKS_COLLECTION = 'tasks';

// Offline, a Firestore write is applied locally at once but its promise waits for the server.
// Stop waiting after a few seconds so the form does not spin forever; errors before then still throw.
const settle = (write: Promise<unknown>) =>
  Promise.race([write, new Promise((resolve) => setTimeout(resolve, 4000))]);

// Firestore stores Timestamps; the rest of the app works with ISO strings.
// This keeps that conversion in exactly one place.
function toTask(id: string, data: any): Task {
  return {
    id,
    userId: data.userId,
    title: data.title,
    description: data.description ?? '',
    frequency: data.frequency,
    priority: data.priority,
    completed: data.completed ?? false,
    archived: data.archived === true,
    category: data.category ?? '',
    completedAt: (data.completedAt as Timestamp)?.toDate?.().toISOString() ?? null,
    dueDate: data.dueDate ?? null,
    recurrenceNextId: data.recurrenceNextId ?? null,
    notificationIds: data.notificationIds ?? [],
    createdAt: (data.createdAt as Timestamp)?.toDate?.().toISOString() ?? new Date().toISOString(),
    updatedAt: (data.updatedAt as Timestamp)?.toDate?.().toISOString() ?? new Date().toISOString(),
  };
}

// Real-time listener — call once (e.g. in a hook) and it keeps firing
// whenever tasks change anywhere (this device or another).
export function subscribeToTasks(
  userId: string,
  onChange: (tasks: Task[]) => void,
  onError: (message: string) => void
): Unsubscribe {
  const q = query(
    collection(db, TASKS_COLLECTION),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const tasks = snapshot.docs.map((d) => toTask(d.id, d.data()));
      onChange(tasks);
    },
    (error) => {
      onError('Failed to load tasks. Check your connection.');
      console.error('subscribeToTasks error:', error);
    }
  );
}

export async function createTask(userId: string, form: TaskFormData): Promise<{ error: string | null }> {
  try {
    await settle(addDoc(collection(db, TASKS_COLLECTION), {
      userId,
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category ?? '',
      frequency: form.frequency,
      priority: form.priority,
      dueDate: form.dueDate,
      completed: false,
      completedAt: null,
      recurrenceNextId: null,
      notificationIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }));

    return { error: null };
  } catch (err) {
    console.error('createTask error:', err);
    return { error: 'Failed to create task. Please try again.' };
  }
}

export async function updateTask(
  taskId: string,
  form: TaskFormData
): Promise<{ error: string | null }> {
  try {
    await settle(updateDoc(doc(db, TASKS_COLLECTION, taskId), {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category ?? '',
      frequency: form.frequency,
      priority: form.priority,
      dueDate: form.dueDate,
      updatedAt: serverTimestamp(),
    }));
    return { error: null };
  } catch (err) {
    console.error('updateTask error:', err);
    return { error: 'Failed to update task. Please try again.' };
  }
}

/**
 * Complete / un-complete a task.
 *
 * Repeating tasks (daily / weekly / monthly): completing one keeps it as a normal completed task
 * (so points, streaks and stats work as usual) AND creates the next occurrence, atomically.
 * Un-completing removes that next occurrence again, unless it has already been completed.
 * Pass the whole `task` so we know whether it repeats; without it this behaves like a plain toggle.
 */
export async function toggleTaskCompletion(
  taskId: string,
  completed: boolean,
  notificationIds: string[],
  task?: Task
): Promise<{ error: string | null; nextDueDate?: string | null }> {
  try {
    const taskRef = doc(db, TASKS_COLLECTION, taskId);

    if (completed) {
      const repeats = !!task && task.frequency !== 'once' && !task.recurrenceNextId;
      if (!repeats || !task) {
        await updateDoc(taskRef, {
          completed: true,
          completedAt: serverTimestamp(),
          notificationIds: [],
          updatedAt: serverTimestamp(),
        });
        return { error: null };
      }

      const nextDue = nextOccurrence(task.dueDate, task.frequency);
      const nextRef = doc(collection(db, TASKS_COLLECTION));
      const batch = writeBatch(db);
      batch.update(taskRef, {
        completed: true,
        completedAt: serverTimestamp(),
        notificationIds: [],
        recurrenceNextId: nextRef.id,
        updatedAt: serverTimestamp(),
      });
      batch.set(nextRef, {
        userId: task.userId,
        title: task.title,
        description: task.description,
        category: task.category ?? '',
        frequency: task.frequency,
        priority: task.priority,
        dueDate: nextDue,
        completed: false,
        completedAt: null,
        recurrenceNextId: null,
        notificationIds: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      return { error: null, nextDueDate: nextDue };
    }

    // ---- un-complete ----
    const batch = writeBatch(db);
    let clearLink = true;
    if (task?.recurrenceNextId) {
      const childRef = doc(db, TASKS_COLLECTION, task.recurrenceNextId);
      const child = await getDoc(childRef);
      if (child.exists()) {
        if (child.data().completed === true) {
          // The next occurrence was already done: keep the link so re-completing this one
          // does not create a duplicate series.
          clearLink = false;
        } else {
          batch.delete(childRef);
        }
      }
    }
    batch.update(taskRef, {
      completed: false,
      completedAt: null,
      notificationIds,
      ...(clearLink ? { recurrenceNextId: null } : {}),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return { error: null };
  } catch (err) {
    console.error('toggleTaskCompletion error:', err);
    return { error: 'Failed to update task.' };
  }
}

export async function deleteTask(taskId: string): Promise<{ error: string | null }> {
  try {
    const ref = doc(db, TASKS_COLLECTION, taskId);
    const snap = await getDoc(ref);
    // A completed task is only hidden, so its points, streaks and stats are kept.
    if (snap.data()?.completed === true) await updateDoc(ref, { archived: true, updatedAt: serverTimestamp() });
    else await deleteDoc(ref);
    return { error: null };
  } catch (err) {
    console.error('deleteTask error:', err);
    return { error: 'Failed to delete task. Please try again.' };
  }
}