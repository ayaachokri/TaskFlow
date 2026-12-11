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
import { scheduleTaskReminders, cancelTaskReminders } from './notificationService';
import { nextOccurrence } from '../utils/recurrence';

const TASKS_COLLECTION = 'tasks';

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
    const docRef = await addDoc(collection(db, TASKS_COLLECTION), {
      userId,
      title: form.title.trim(),
      description: form.description.trim(),
      frequency: form.frequency,
      priority: form.priority,
      dueDate: form.dueDate,
      completed: false,
      completedAt: null,
      recurrenceNextId: null,
      notificationIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Schedule reminders after creation, since we need the real task
    // shape (and this keeps notification logic out of the write itself).
    const ids = await scheduleTaskReminders({
      id: docRef.id,
      userId,
      title: form.title.trim(),
      description: form.description.trim(),
      frequency: form.frequency,
      priority: form.priority,
      dueDate: form.dueDate,
      completed: false,
      completedAt: null,
      recurrenceNextId: null,
      notificationIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    if (ids.length > 0) {
      await updateDoc(docRef, { notificationIds: ids });
    }

    return { error: null };
  } catch (err) {
    console.error('createTask error:', err);
    return { error: 'Failed to create task. Please try again.' };
  }
}

export async function updateTask(
  taskId: string,
  form: TaskFormData,
  previousNotificationIds: string[]
): Promise<{ error: string | null }> {
  try {
    // Cancel old reminders first — the due date may have changed entirely.
    await cancelTaskReminders(previousNotificationIds);

    const newIds = await scheduleTaskReminders({
      id: taskId,
      userId: '',
      title: form.title.trim(),
      description: form.description.trim(),
      frequency: form.frequency,
      priority: form.priority,
      dueDate: form.dueDate,
      completed: false,
      completedAt: null,
      recurrenceNextId: null,
      notificationIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    await updateDoc(doc(db, TASKS_COLLECTION, taskId), {
      title: form.title.trim(),
      description: form.description.trim(),
      frequency: form.frequency,
      priority: form.priority,
      dueDate: form.dueDate,
      notificationIds: newIds,
      updatedAt: serverTimestamp(),
    });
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
      // Completing a task means its reminders are pointless — cancel them.
      await cancelTaskReminders(notificationIds);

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

      // Reminders for the new occurrence. A failure here must not undo the completion.
      try {
        const ids = await scheduleTaskReminders({
          ...task,
          id: nextRef.id,
          dueDate: nextDue,
          completed: false,
          completedAt: null,
          recurrenceNextId: null,
          notificationIds: [],
        });
        if (ids.length > 0) await updateDoc(nextRef, { notificationIds: ids });
      } catch (err) {
        console.error('scheduling reminders for next occurrence failed:', err);
      }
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
          await cancelTaskReminders(child.data().notificationIds ?? []);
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

export async function deleteTask(taskId: string, notificationIds: string[]): Promise<{ error: string | null }> {
  try {
    await cancelTaskReminders(notificationIds);
    await deleteDoc(doc(db, TASKS_COLLECTION, taskId));
    return { error: null };
  } catch (err) {
    console.error('deleteTask error:', err);
    return { error: 'Failed to delete task. Please try again.' };
  }
}