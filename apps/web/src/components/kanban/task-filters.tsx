
'use client';

import { Search, RotateCcw } from 'lucide-react';

import {
  TASK_STATUSES,
  STATUS_LABELS,
} from '@/types/kanban';

import type { TaskFilters as Filters } from '@/types/kanban';

import { useKanbanStore } from '@/stores/kanban.store';

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100';

export function TaskFilters() {
  const filters = useKanbanStore(
    (state) => state.filters,
  );

  const users = useKanbanStore(
    (state) => state.users,
  );

  const setFilters = useKanbanStore(
    (state) => state.setFilters,
  );

  const resetFilters = useKanbanStore(
    (state) => state.resetFilters,
  );

  const hasFilters =
    filters.search !== '' ||
    filters.status !== 'ALL' ||
    filters.assigneeId !== '';

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center">
      <div className="relative flex-1">
        <Search
          size={17}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="search"
          aria-label="Search tasks"
          placeholder="Search tasks by title..."
          value={filters.search}
          onChange={(event) =>
            setFilters({
              search: event.target.value,
            })
          }
          className={`${INPUT_CLASS} pl-10`}
        />
      </div>

      <select
        aria-label="Filter by status"
        value={filters.status}
        onChange={(event) =>
          setFilters({
            status: event.target.value as Filters['status'],
          })
        }
        className={`${INPUT_CLASS} lg:w-44`}
      >
        <option value="ALL">All statuses</option>

        {TASK_STATUSES.map((status) => (
          <option key={status} value={status}>
            {STATUS_LABELS[status]}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by assignee"
        value={filters.assigneeId}
        onChange={(event) =>
          setFilters({
            assigneeId: event.target.value,
          })
        }
        className={`${INPUT_CLASS} lg:w-48`}
      >
        <option value="">All assignees</option>

        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name}
          </option>
        ))}
      </select>

      <button
        type="button"
        disabled={!hasFilters}
        onClick={resetFilters}
        className="flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
      >
        <RotateCcw size={15} />
        Reset
      </button>
    </div>
  );
}
