
'use client';

import { Plus, Inbox } from 'lucide-react';

import type {
  Task,
  TaskStatus,
} from '@/types/kanban';

import { STATUS_LABELS } from '@/types/kanban';
import { useKanbanStore } from '@/stores/kanban.store';
import { TaskCard } from './task-card';

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
}

const STATUS_COLORS: Record<TaskStatus, string> = {
  TODO: 'bg-slate-400',
  IN_PROGRESS: 'bg-amber-500',
  DONE: 'bg-emerald-500',
};

export function KanbanColumn({
  status,
  tasks,
}: KanbanColumnProps) {
  const openCreateModal = useKanbanStore(
    (state) => state.openCreateModal,
  );

  const isLoading = useKanbanStore(
    (state) => state.isLoading,
  );

  return (
    <section
      aria-label={`${STATUS_LABELS[status]} column`}
      className="flex min-h-80 min-w-0 flex-col rounded-2xl border border-slate-200 bg-slate-100/80 p-3 sm:p-4"
    >
      <header className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`size-2.5 rounded-full ${STATUS_COLORS[status]}`}
          />

          <h2 className="text-sm font-semibold text-slate-700">
            {STATUS_LABELS[status]}
          </h2>

          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">
            {tasks.length}
          </span>
        </div>

        <button
          type="button"
          title="Add task"
          aria-label={`Add task to ${STATUS_LABELS[status]}`}
          disabled={isLoading}
          onClick={() => openCreateModal(status)}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-indigo-600"
        >
          <Plus size={18} />
        </button>
      </header>

      <div className="flex flex-col gap-3">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}

        {tasks.length === 0 && (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center">
            <Inbox
              size={26}
              className="mb-2 text-slate-400"
            />

            <p className="text-sm font-medium text-slate-500">
              No tasks
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Tasks in this status will appear here.
            </p>
          </div>
        )}
      </div>

      <button
        type="button"
        disabled={isLoading}
        onClick={() => openCreateModal(status)}
        className="mt-3 flex items-center justify-center gap-2 rounded-lg border border-dashed border-transparent py-2.5 text-sm text-slate-500 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
      >
        <Plus size={16} />
        Add task
      </button>
    </section>
  );
}
