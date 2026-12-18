
import {
  describe,
  it,
  expect,
  beforeEach,
  vi,
} from 'vitest';

import {
  render,
  screen,
} from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import { TaskCard } from './task-card';
import { mockTask } from '@/test/fixtures';
import { useKanbanStore } from '@/stores/kanban.store';

describe('TaskCard', () => {
  beforeEach(() => {
    useKanbanStore.setState(
      useKanbanStore.getInitialState(),
      true,
    );
  });

  it('should display task details and assignee', () => {
    render(<TaskCard task={mockTask} />);

    expect(
      screen.getByText(mockTask.title),
    ).toBeInTheDocument();

    expect(
      screen.getByText(mockTask.description!),
    ).toBeInTheDocument();

    expect(
      screen.getByText('High priority'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('Alice Martin'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('AM'),
    ).toBeInTheDocument();
  });

  it('should call moveTask when the status changes', async () => {
    const user = userEvent.setup();

    const moveTask = vi.fn<
      ReturnType<typeof useKanbanStore.getState>['moveTask']
    >().mockResolvedValue(undefined);

    useKanbanStore.setState({
      moveTask,
    });

    render(<TaskCard task={mockTask} />);

    await user.selectOptions(
      screen.getByRole('combobox', {
        name: `Change status of ${mockTask.title}`,
      }),
      'DONE',
    );

    expect(moveTask).toHaveBeenCalledOnce();

    expect(moveTask).toHaveBeenCalledWith(
      mockTask.id,
      'DONE',
    );
  });
});
