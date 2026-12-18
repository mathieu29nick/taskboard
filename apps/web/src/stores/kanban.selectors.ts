
import type {
  Task,
  TaskFilters,
  TaskStatus,
} from '@/types/kanban';

export function filterTasks(
  tasks: Task[],
  filters: TaskFilters,
): Task[] {
  const search = filters.search.trim().toLowerCase();

  return tasks.filter((task) => {
    const matchesSearch =
      !search ||
      task.title.toLowerCase().includes(search);

    const matchesStatus =
      filters.status === 'ALL' ||
      task.status === filters.status;

    const matchesAssignee =
      !filters.assigneeId ||
      task.assigneeId === filters.assigneeId;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesAssignee
    );
  });
}

export function groupTasksByStatus(
  tasks: Task[],
): Record<TaskStatus, Task[]> {
  const groups: Record<TaskStatus, Task[]> = {
    TODO: [],
    IN_PROGRESS: [],
    DONE: [],
  };

  for (const task of tasks) {
    groups[task.status].push(task);
  }

  return groups;
}

export function getTaskCounts(
  tasks: Task[],
): Record<TaskStatus, number> {
  const counts: Record<TaskStatus, number> = {
    TODO: 0,
    IN_PROGRESS: 0,
    DONE: 0,
  };

  for (const task of tasks) {
    counts[task.status]++;
  }

  return counts;
}

export function getTaskById(
  tasks: Task[],
  id: string,
): Task | undefined {
  return tasks.find((task) => task.id === id);
}
