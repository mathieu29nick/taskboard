
'use client';

import {
  Pencil,
  Trash2,
  LoaderCircle,
  ArrowRightLeft,
} from 'lucide-react';

import {
  TASK_STATUSES,
  STATUS_LABELS,
  PRIORITY_LABELS,
} from '@/types/kanban';

import type {
  Task,
  TaskPriority,
  TaskStatus,
} from '@/types/kanban';

import { useKanbanStore } from '@/stores/kanban.store';
import { UserAvatar } from './user-avatar';

interface TaskCardProps {
  task: Task;
}

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  LOW: 'bg-emerald-50 text-emerald-700',
  MEDIUM: 'bg-amber-50 text-amber-700',
  HIGH: 'bg-red-50 text-red-700',
};

const PRIORITY_DOTS: Record<TaskPriority, string> = {
  LOW: 'bg-emerald-500',
  MEDIUM: 'bg-amber-500',
  HIGH: 'bg-red-500',
};

export function TaskCard({ task }: TaskCardProps) {
  const moveTask = useKanbanStore(
    (state) => state.moveTask,
  );

  const openEditModal = useKanbanStore(
    (state) => state.openEditModal,
  );

  const openDeleteModal = useKanbanStore(
    (state) => state.openDeleteModal,
  );

  const isPending = useKanbanStore(
    (state) => state.pendingTaskIds.includes(task.id),
  );

  const isLoading = useKanbanStore(
    (state) => state.isLoading,
  );

  const disabled = isPending || isLoading;

  async function handleStatusChange(
    status: TaskStatus,
  ) {
    try {
      await moveTask(task.id, status);
    } catch {
      /* */
    }
  }

  return (
    <article
      className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md ${
        isPending ? 'opacity-70' : ''
      }`}
      aria-busy={isPending}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${PRIORITY_STYLES[task.priority]}`}
        >
          <span
            className={`size-1.5 rounded-full ${PRIORITY_DOTS[task.priority]}`}
          />

          {PRIORITY_LABELS[task.priority]} priority
        </span>

        <div className="flex items-center gap-1">
          {isPending && (
            <LoaderCircle
              size={15}
              className="animate-spin text-indigo-600"
            />
          )}

          <button
            type="button"
            title="Edit task"
            aria-label={`Edit ${task.title}`}
            disabled={disabled}
            onClick={() => openEditModal(task.id)}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
          >
            <Pencil size={15} />
          </button>

          <button
            type="button"
            title="Delete task"
            aria-label={`Delete ${task.title}`}
            disabled={disabled}
            onClick={() => openDeleteModal(task.id)}
            className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <h3 className="break-words text-sm font-semibold text-slate-900">
        {task.title}
      </h3>

      <p className="mt-2 line-clamp-2 min-h-10 break-words text-sm leading-5 text-slate-500">
        {task.description || 'No description provided.'}
      </p>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div className="flex min-w-0 items-center gap-2">
          <UserAvatar user={task.assignee} />

          <span className="truncate text-xs text-slate-500">
            {task.assignee?.name ?? 'Unassigned'}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <ArrowRightLeft
            size={13}
            className="text-slate-400"
          />

          <select
            aria-label={`Change status of ${task.title}`}
            value={task.status}
            disabled={disabled}
            onChange={(event) =>
              void handleStatusChange(
                event.target.value as TaskStatus,
              )
            }
            className="max-w-28 rounded-md border border-slate-200 bg-white px-1.5 py-1.5 text-xs text-slate-600 hover:border-indigo-400"
          >
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>
      </div>
    </article>
  );
}
