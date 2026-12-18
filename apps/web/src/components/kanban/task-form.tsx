
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle, AlertCircle } from 'lucide-react';

import {
  TASK_STATUSES,
  TASK_PRIORITIES,
  STATUS_LABELS,
  PRIORITY_LABELS,
} from '@/types/kanban';

import type {
  Task,
  TaskStatus,
  CreateTaskInput,
} from '@/types/kanban';

import {
  taskSchema,
  DEFAULT_TASK_VALUES,
} from '@/schemas/task.schema';

import type {
  TaskFormValues,
} from '@/schemas/task.schema';

import { useKanbanStore } from '@/stores/kanban.store';
import { Modal } from './modal';

interface TaskFormProps {
  task?: Task;
  initialStatus?: TaskStatus;
}

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100';

export function TaskForm({
  task,
  initialStatus = 'TODO',
}: TaskFormProps) {
  const users = useKanbanStore(
    (state) => state.users,
  );

  const addTask = useKanbanStore(
    (state) => state.addTask,
  );

  const updateTask = useKanbanStore(
    (state) => state.updateTask,
  );

  const closeModal = useKanbanStore(
    (state) => state.closeModal,
  );

  const mutationError = useKanbanStore(
    (state) => state.mutationError,
  );

  const isEditing = Boolean(task);

  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),

    defaultValues: task
      ? {
          title: task.title,
          description: task.description ?? '',
          status: task.status,
          priority: task.priority,
          assigneeId: task.assigneeId ?? '',
        }
      : {
          ...DEFAULT_TASK_VALUES,
          status: initialStatus,
        },
  });

  async function onSubmit(values: TaskFormValues) {
    const data: CreateTaskInput = {
      title: values.title.trim(),
      description: values.description.trim() || null,
      status: values.status,
      priority: values.priority,
      assigneeId: values.assigneeId || null,
    };

    try {
      if (task) {
        await updateTask(task.id, data);
      } else {
        await addTask(data);
      }

      closeModal();
    } catch {
      /* */
    }
  }

  return (
    <Modal
      title={isEditing ? 'Edit task' : 'Create task'}
      description={
        isEditing
          ? 'Update the details of this task.'
          : 'Add a new task to your project board.'
      }
      onClose={closeModal}
      isBusy={isSubmitting}
    >
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
      >
        {mutationError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            <AlertCircle size={18} className="shrink-0" />
            {mutationError}
          </div>
        )}

        <div>
          <label
            htmlFor="task-title"
            className="mb-1.5 block text-sm font-medium"
          >
            Task title <span className="text-red-500">*</span>
          </label>

          <input
            id="task-title"
            placeholder="Enter a task title"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={
              errors.title ? 'title-error' : undefined
            }
            {...register('title')}
            className={INPUT_CLASS}
          />

          {errors.title && (
            <p
              id="title-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {errors.title.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="task-description"
            className="mb-1.5 block text-sm font-medium"
          >
            Description
          </label>

          <textarea
            id="task-description"
            rows={4}
            placeholder="Describe the task..."
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.description)}
            {...register('description')}
            className={`${INPUT_CLASS} resize-y`}
          />

          {errors.description && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {errors.description.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="task-status"
              className="mb-1.5 block text-sm font-medium"
            >
              Status
            </label>

            <select
              id="task-status"
              disabled={isSubmitting}
              {...register('status')}
              className={INPUT_CLASS}
            >
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>

            {errors.status && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {errors.status.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="task-priority"
              className="mb-1.5 block text-sm font-medium"
            >
              Priority
            </label>

            <select
              id="task-priority"
              disabled={isSubmitting}
              {...register('priority')}
              className={INPUT_CLASS}
            >
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {PRIORITY_LABELS[priority]}
                </option>
              ))}
            </select>

            {errors.priority && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {errors.priority.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="task-assignee"
            className="mb-1.5 block text-sm font-medium"
          >
            Assignee
          </label>

          <select
            id="task-assignee"
            disabled={isSubmitting}
            {...register('assigneeId')}
            className={INPUT_CLASS}
          >
            <option value="">Unassigned</option>

            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>

          {errors.assigneeId && (
            <p role="alert" className="mt-1 text-xs text-red-600">
              {errors.assigneeId.message}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={closeModal}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            {isSubmitting && (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            )}

            {isSubmitting
              ? 'Saving...'
              : isEditing
                ? 'Save changes'
                : 'Create task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
