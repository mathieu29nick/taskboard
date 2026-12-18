
import { z } from 'zod';

import {
  TASK_STATUSES,
  TASK_PRIORITIES,
} from '@/types/kanban';

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(150, 'Title cannot exceed 150 characters'),

  description: z
    .string()
    .max(
      2000,
      'Description cannot exceed 2000 characters',
    ),

  status: z.enum(TASK_STATUSES),

  priority: z.enum(TASK_PRIORITIES),

  assigneeId: z.union([
    z.literal(''),
    z.string().uuid('Invalid assignee'),
  ]),
});

export type TaskFormValues = z.infer<typeof taskSchema>;

export const DEFAULT_TASK_VALUES: TaskFormValues = {
  title: '',
  description: '',
  status: 'TODO',
  priority: 'MEDIUM',
  assigneeId: '',
};
