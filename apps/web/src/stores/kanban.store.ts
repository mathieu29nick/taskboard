
import { create } from 'zustand';
import { tasksApi, usersApi } from '@/lib/api';

import type {
  Task,
  User,
  TaskStatus,
  TaskFilters,
  TaskModal,
  CreateTaskInput,
  UpdateTaskInput,
} from '@/types/kanban';

const DEFAULT_FILTERS: TaskFilters = {
  search: '',
  status: 'ALL',
  assigneeId: '',
};

interface KanbanState {
  tasks: Task[];
  users: User[];

  filters: TaskFilters;
  modal: TaskModal;

  isLoading: boolean;
  isLoadingUsers: boolean;
  isCreating: boolean;

  pendingTaskIds: string[];

  error: string | null;
  usersError: string | null;
  mutationError: string | null;

  fetchTasks: () => Promise<void>;
  fetchUsers: () => Promise<void>;

  addTask: (data: CreateTaskInput) => Promise<Task>;

  updateTask: (
    id: string,
    data: UpdateTaskInput,
  ) => Promise<Task>;

  moveTask: (
    id: string,
    status: TaskStatus,
  ) => Promise<void>;

  assignTask: (
    id: string,
    assigneeId: string | null,
  ) => Promise<void>;

  deleteTask: (id: string) => Promise<void>;

  setFilters: (filters: Partial<TaskFilters>) => void;
  resetFilters: () => void;

  openCreateModal: (status?: TaskStatus) => void;
  openEditModal: (taskId: string) => void;
  openDeleteModal: (taskId: string) => void;
  closeModal: () => void;

  clearError: () => void;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'An unexpected error occurred';
}

export const useKanbanStore = create<KanbanState>(
  (set, get) => ({
    tasks: [],
    users: [],

    filters: { ...DEFAULT_FILTERS },
    modal: { type: 'closed' },

    isLoading: false,
    isLoadingUsers: false,
    isCreating: false,

    pendingTaskIds: [],

    error: null,
    usersError: null,
    mutationError: null,

    fetchTasks: async () => {
      if (
        get().isLoading ||
        get().isCreating ||
        get().pendingTaskIds.length > 0
      ) {
        return;
      }

      set({
        isLoading: true,
        error: null,
      });

      try {
        const tasks = await tasksApi.getAll();

        set({ tasks });
      } catch (error) {
        set({
          error: getErrorMessage(error),
        });
      } finally {
        set({ isLoading: false });
      }
    },

  
    fetchUsers: async () => {
      if (get().isLoadingUsers) {
        return;
      }

      set({
        isLoadingUsers: true,
        usersError: null,
      });

      try {
        const users = await usersApi.getAll();

        set({ users });
      } catch (error) {
        set({
          usersError: getErrorMessage(error),
        });
      } finally {
        set({ isLoadingUsers: false });
      }
    },

    addTask: async (data) => {
      if (get().isCreating || get().isLoading) {
        throw new Error('Please wait for the current request');
      }

      set({
        isCreating: true,
        mutationError: null,
      });

      try {
        const task = await tasksApi.create(data);

        set((state) => ({
          tasks: [task, ...state.tasks],
        }));

        return task;
      } catch (error) {
        set({
          mutationError: getErrorMessage(error),
        });

        throw error;
      } finally {
        set({ isCreating: false });
      }
    },

    updateTask: async (id, data) => {
      if (
        get().isLoading ||
        get().pendingTaskIds.includes(id)
      ) {
        throw new Error('Task is currently being updated');
      }

      set((state) => ({
        pendingTaskIds: [...state.pendingTaskIds, id],
        mutationError: null,
      }));

      try {
        const updatedTask = await tasksApi.update(id, data);

        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? updatedTask : task,
          ),
        }));

        return updatedTask;
      } catch (error) {
        set({
          mutationError: getErrorMessage(error),
        });

        throw error;
      } finally {
        set((state) => ({
          pendingTaskIds: state.pendingTaskIds.filter(
            (taskId) => taskId !== id,
          ),
        }));
      }
    },

    moveTask: async (id, status) => {
      const previousTask = get().tasks.find(
        (task) => task.id === id,
      );

      if (
        !previousTask ||
        previousTask.status === status ||
        get().isLoading ||
        get().pendingTaskIds.includes(id)
      ) {
        return;
      }

      set((state) => ({
        tasks: state.tasks.map((task) =>
          task.id === id
            ? { ...task, status }
            : task,
        ),
        pendingTaskIds: [...state.pendingTaskIds, id],
        mutationError: null,
      }));

      try {
        const updatedTask = await tasksApi.update(id, {
          status,
        });

        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? updatedTask : task,
          ),
        }));
      } catch (error) {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? previousTask : task,
          ),
          mutationError: getErrorMessage(error),
        }));

        throw error;
      } finally {
        set((state) => ({
          pendingTaskIds: state.pendingTaskIds.filter(
            (taskId) => taskId !== id,
          ),
        }));
      }
    },

    assignTask: async (id, assigneeId) => {
      await get().updateTask(id, { assigneeId });
    },

    deleteTask: async (id) => {
      if (
        get().isLoading ||
        get().pendingTaskIds.includes(id)
      ) {
        throw new Error('Task is currently being updated');
      }

      set((state) => ({
        pendingTaskIds: [...state.pendingTaskIds, id],
        mutationError: null,
      }));

      try {
        await tasksApi.delete(id);

        set((state) => ({
          tasks: state.tasks.filter(
            (task) => task.id !== id,
          ),
        }));
      } catch (error) {
        set({
          mutationError: getErrorMessage(error),
        });

        throw error;
      } finally {
        set((state) => ({
          pendingTaskIds: state.pendingTaskIds.filter(
            (taskId) => taskId !== id,
          ),
        }));
      }
    },

    setFilters: (filters) =>
      set((state) => ({
        filters: {
          ...state.filters,
          ...filters,
        },
      })),

    resetFilters: () =>
      set({
        filters: { ...DEFAULT_FILTERS },
      }),

    openCreateModal: (status = 'TODO') =>
      set({
        modal: {
          type: 'create',
          status,
        },
        mutationError: null,
      }),

    openEditModal: (taskId) =>
      set({
        modal: {
          type: 'edit',
          taskId,
        },
        mutationError: null,
      }),

    openDeleteModal: (taskId) =>
      set({
        modal: {
          type: 'delete',
          taskId,
        },
        mutationError: null,
      }),

    closeModal: () =>
      set({
        modal: { type: 'closed' },
        mutationError: null,
      }),

    clearError: () =>
      set({
        error: null,
        usersError: null,
        mutationError: null,
      }),
  }),
);
