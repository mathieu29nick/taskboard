
import {
  describe,
  it,
  expect,
  beforeEach,
  vi,
} from 'vitest';

import { tasksApi } from '@/lib/api';
import { useKanbanStore } from './kanban.store';
import { mockTask } from '@/test/fixtures';
import type { Task } from '@/types/kanban';

vi.mock('@/lib/api', () => ({
  tasksApi: {
    getAll: vi.fn(),
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  usersApi: {
    getAll: vi.fn(),
  },
}));

describe('Kanban store', () => {
  beforeEach(() => {
    vi.resetAllMocks();

    useKanbanStore.setState(
      useKanbanStore.getInitialState(),
      true,
    );

    useKanbanStore.setState({
      tasks: [mockTask],
    });
  });

  it('should update task status optimistically', async () => {
    const updatedTask: Task = {
      ...mockTask,
      status: 'IN_PROGRESS',
    };

    let resolveRequest!: (task: Task) => void;

    vi.mocked(tasksApi.update).mockReturnValue(
      new Promise<Task>((resolve) => {
        resolveRequest = resolve;
      }),
    );

    const movePromise = useKanbanStore
      .getState()
      .moveTask(mockTask.id, 'IN_PROGRESS');

    expect(
      useKanbanStore.getState().tasks[0].status,
    ).toBe('IN_PROGRESS');

    expect(
      useKanbanStore.getState().pendingTaskIds,
    ).toContain(mockTask.id);

    resolveRequest(updatedTask);

    await movePromise;

    expect(
      useKanbanStore.getState().tasks[0],
    ).toEqual(updatedTask);

    expect(
      useKanbanStore.getState().pendingTaskIds,
    ).toEqual([]);

    expect(tasksApi.update).toHaveBeenCalledWith(
      mockTask.id,
      { status: 'IN_PROGRESS' },
    );
  });

  it('should roll back task status when the API fails', async () => {
    let rejectRequest!: (error: Error) => void;

    vi.mocked(tasksApi.update).mockReturnValue(
      new Promise<Task>((_, reject) => {
        rejectRequest = reject;
      }),
    );

    const movePromise = useKanbanStore
      .getState()
      .moveTask(mockTask.id, 'DONE');

    expect(
      useKanbanStore.getState().tasks[0].status,
    ).toBe('DONE');

    const rejection = expect(movePromise)
      .rejects.toThrow('Network error');

    rejectRequest(new Error('Network error'));

    await rejection;

    const state = useKanbanStore.getState();

    expect(state.tasks[0]).toEqual(mockTask);
    expect(state.tasks[0].status).toBe('TODO');
    expect(state.mutationError).toBe('Network error');
    expect(state.pendingTaskIds).toEqual([]);
  });
});
