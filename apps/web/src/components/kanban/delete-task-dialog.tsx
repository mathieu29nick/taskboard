
'use client';

import {
  AlertTriangle,
  LoaderCircle,
} from 'lucide-react';

import type { Task } from '@/types/kanban';

import { useKanbanStore } from '@/stores/kanban.store';
import { Modal } from './modal';

interface DeleteTaskDialogProps {
  task: Task;
}

export function DeleteTaskDialog({
  task,
}: DeleteTaskDialogProps) {
  const deleteTask = useKanbanStore(
    (state) => state.deleteTask,
  );

  const closeModal = useKanbanStore(
    (state) => state.closeModal,
  );

  const mutationError = useKanbanStore(
    (state) => state.mutationError,
  );

  const isDeleting = useKanbanStore(
    (state) => state.pendingTaskIds.includes(task.id),
  );

  async function handleDelete() {
    try {
      await deleteTask(task.id);
      closeModal();
    } catch {
      /* */
    }
  }

  return (
    <Modal
      title="Delete task"
      onClose={closeModal}
      isBusy={isDeleting}
    >
      <div className="flex items-start gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
          <AlertTriangle size={23} />
        </div>

        <div>
          <p className="break-words text-sm text-slate-600">
            Are you sure you want to delete{' '}
            <strong className="text-slate-900">
              {task.title}
            </strong>
            ?
          </p>

          <p className="mt-2 text-sm text-slate-500">
            This action cannot be undone.
          </p>
        </div>
      </div>

      {mutationError && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {mutationError}
        </p>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          disabled={isDeleting}
          onClick={closeModal}
          className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={isDeleting}
          onClick={() => void handleDelete()}
          className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700"
        >
          {isDeleting && (
            <LoaderCircle
              size={16}
              className="animate-spin"
            />
          )}

          {isDeleting ? 'Deleting...' : 'Delete task'}
        </button>
      </div>
    </Modal>
  );
}
