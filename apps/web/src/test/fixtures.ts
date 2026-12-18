import type { Task, User } from '@/types/kanban';

export const mockUser: User = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'Alice Martin',
  email: 'alice@example.com',
  createdAt: '2026-12-01T10:00:00.000Z',
};

export const mockTask: Task = {
  id: 'task-1',
  title: 'Build REST API',
  description: 'Implement task management endpoints',
  status: 'TODO',
  priority: 'HIGH',
  assigneeId: mockUser.id,
  assignee: mockUser,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
};