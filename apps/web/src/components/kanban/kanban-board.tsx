
'use client';

import { useEffect, useMemo } from 'react';

import {
  Plus,
  LayoutDashboard,
  RefreshCw,
  AlertCircle,
  SearchX,
  X,
} from 'lucide-react';

import { TASK_STATUSES } from '@/types/kanban';

import { useKanbanStore } from '@/stores/kanban.store';

import {
  filterTasks,
  groupTasksByStatus,
  getTaskById,
} from '@/stores/kanban.selectors';

import { BoardStats } from './board-stats';
import { KanbanColumn } from './kanban-column';
import { TaskFilters } from './task-filters';
import { TaskForm } from './task-form';
import { DeleteTaskDialog } from './delete-task-dialog';

export function KanbanBoard() {
  const tasks = useKanbanStore(
    (state) => state.tasks,
  );

  const filters = useKanbanStore(
    (state) => state.filters,
  );

  const modal = useKanbanStore(
    (state) => state.modal,
  );

  const isLoading = useKanbanStore(
    (state) => state.isLoading,
  );

  const isCreating = useKanbanStore(
    (state) => state.isCreating,
  );

  const isLoadingUsers = useKanbanStore(
    (state) => state.isLoadingUsers,
  );

  const hasPendingTasks = useKanbanStore(
    (state) => state.pendingTaskIds.length > 0,
  );

  const error = useKanbanStore(
    (state) => state.error,
  );

  const usersError = useKanbanStore(
    (state) => state.usersError,
  );

  const mutationError = useKanbanStore(
    (state) => state.mutationError,
  );

  const fetchTasks = useKanbanStore(
    (state) => state.fetchTasks,
  );

  const fetchUsers = useKanbanStore(
    (state) => state.fetchUsers,
  );

  const openCreateModal = useKanbanStore(
    (state) => state.openCreateModal,
  );

  const resetFilters = useKanbanStore(
    (state) => state.resetFilters,
  );

  const clearError = useKanbanStore(
    (state) => state.clearError,
  );

  useEffect(() => {
    void fetchTasks();
    void fetchUsers();
  }, [fetchTasks, fetchUsers]);

  const filteredTasks = useMemo(
    () => filterTasks(tasks, filters),
    [tasks, filters],
  );

  const columns = useMemo(
    () => groupTasksByStatus(filteredTasks),
    [filteredTasks],
  );

  const selectedTask =
    modal.type === 'edit' || modal.type === 'delete'
      ? getTaskById(tasks, modal.taskId)
      : undefined;

  const isRefreshing =
    isLoading || isLoadingUsers;

  const disableRefresh =
    isRefreshing || isCreating || hasPendingTasks;

  function handleRefresh() {
    void fetchTasks();
    void fetchUsers();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-400 items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <LayoutDashboard size={22} />
            </div>

            <div>
              <p className="text-lg font-bold tracking-tight">
                Taskboard
              </p>

              <p className="hidden text-xs text-slate-500 sm:block">
                Project management workspace
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isLoading || isCreating}
            onClick={() => openCreateModal()}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus size={18} />
            New task
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-400 space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-indigo-600">
              Workspace
            </p>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Project board
            </h1>

            <p className="mt-1.5 text-sm text-slate-500">
              Organize, track and manage your team&apos;s tasks.
            </p>
          </div>

          <button
            type="button"
            disabled={disableRefresh}
            onClick={handleRefresh}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            <RefreshCw
              size={16}
              className={isRefreshing ? 'animate-spin' : ''}
            />

            Refresh
          </button>
        </div>

        <BoardStats tasks={tasks} />

        <TaskFilters />

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={20} />

            <div className="flex-1">
              <p className="font-semibold">
                Unable to load tasks
              </p>

              <p className="mt-1">{error}</p>
            </div>

            <button
              type="button"
              onClick={() => void fetchTasks()}
              disabled={isLoading}
              className="rounded-lg bg-red-100 px-3 py-2 font-medium hover:bg-red-200"
            >
              Try again
            </button>
          </div>
        )}

        {usersError && (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
          >
            <AlertCircle size={18} />

            <p className="flex-1">
              Unable to load team members: {usersError}
            </p>

            <button
              type="button"
              disabled={isLoadingUsers}
              onClick={() => void fetchUsers()}
              className="font-medium underline"
            >
              Retry
            </button>
          </div>
        )}

        {mutationError && modal.type === 'closed' && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={18} />

            <p className="flex-1">
              {mutationError}
            </p>

            <button
              type="button"
              aria-label="Dismiss error"
              onClick={clearError}
            >
              <X size={18} />
            </button>
          </div>
        )}

        {isLoading && tasks.length === 0 ? (
          <div
            role="status"
            aria-label="Loading tasks"
            className="grid grid-cols-1 gap-4 lg:grid-cols-3"
          >
            {TASK_STATUSES.map((status) => (
              <div
                key={status}
                className="min-h-80 animate-pulse space-y-4 rounded-2xl bg-slate-100 p-4"
              >
                <div className="h-5 w-28 rounded bg-slate-200" />

                {[1, 2].map((index) => (
                  <div
                    key={index}
                    className="space-y-4 rounded-xl bg-white p-4"
                  >
                    <div className="h-4 w-20 rounded bg-slate-200" />
                    <div className="h-4 w-3/4 rounded bg-slate-200" />
                    <div className="h-8 rounded bg-slate-100" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <>
            {!error &&
              tasks.length > 0 &&
              filteredTasks.length === 0 && (
                <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white px-4 py-8 text-center">
                  <SearchX
                    size={30}
                    className="mb-3 text-slate-400"
                  />

                  <h2 className="font-semibold text-slate-700">
                    No matching tasks
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Try adjusting your search or filters.
                  </p>

                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-3 text-sm font-medium text-indigo-600 hover:underline"
                  >
                    Clear filters
                  </button>
                </div>
              )}

            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Showing {filteredTasks.length} of{' '}
                {tasks.length} tasks
              </p>

              {hasPendingTasks && (
                <span className="text-xs text-indigo-600">
                  Saving changes...
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
              {TASK_STATUSES.map((status) => (
                <KanbanColumn
                  key={status}
                  status={status}
                  tasks={columns[status]}
                />
              ))}
            </div>
          </>
        )}

        <footer className="border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
          Taskboard — Keep your team moving forward.
        </footer>
      </main>

      {modal.type === 'create' && (
        <TaskForm
          key={`create-${modal.status}`}
          initialStatus={modal.status}
        />
      )}

      {modal.type === 'edit' && selectedTask && (
        <TaskForm
          key={`edit-${selectedTask.id}`}
          task={selectedTask}
        />
      )}

      {modal.type === 'delete' && selectedTask && (
        <DeleteTaskDialog
          key={`delete-${selectedTask.id}`}
          task={selectedTask}
        />
      )}
    </div>
  );
}
