
export const TASK_STATUSES = [
  'TODO',
  'IN_PROGRESS',
  'DONE',
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = [
  'LOW',
  'MEDIUM',
  'HIGH',
] as const;

export type TaskPriority =
  (typeof TASK_PRIORITIES)[number];

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  assignee: User | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string | null;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

export interface TaskFilters {
  search: string;
  status: TaskStatus | 'ALL';
  assigneeId: string;
}

export interface TaskQuery {
  search?: string;
  status?: TaskStatus;
  assigneeId?: string;
}

export type TaskModal =
  | { type: 'closed' }
  | { type: 'create'; status: TaskStatus }
  | { type: 'edit'; taskId: string }
  | { type: 'delete'; taskId: string };

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'To do',
  IN_PROGRESS: 'In progress',
  DONE: 'Done',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
};
