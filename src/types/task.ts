export type TaskFrequency = 'once' | 'daily' | 'weekly' | 'monthly';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  frequency: TaskFrequency;
  priority: TaskPriority;
  completed: boolean;
  completedAt: string | null; // ISO string, set when the task is completed (older tasks fall back to updatedAt)
  dueDate: string | null;   // ISO string, or null for no due date
  recurrenceNextId: string | null; // for repeating tasks: id of the next occurrence created when this one was completed
  notificationIds: string[];
  archived?: boolean;       // deleted after completion: hidden from lists, still counts for points
  category?: string;        // empty or missing means none
  createdAt: string;        // ISO string
  updatedAt: string;        // ISO string
}

// Fields the user actually fills in on the Add/Edit form
export type TaskFormData = {
  category?: string;
  title: string;
  description: string;
  frequency: TaskFrequency;
  priority: TaskPriority;
  dueDate: string | null;
};

export const PRIORITY_ORDER: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};