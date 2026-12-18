
import {
  jest,
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
} from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { TaskStatus, TaskPriority } from '@prisma/client';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { TasksService } from './tasks.service.js';

type TaskWithAssignee = Prisma.TaskGetPayload<{
  include: { assignee: true };
}>;

describe('TasksService', () => {
  let service: TasksService;
  let module: TestingModule;

  const mockPrisma = {
    task: {
      findMany: jest.fn<
        (args: Prisma.TaskFindManyArgs) =>
          Promise<TaskWithAssignee[]>
      >(),

      findUnique: jest.fn<
        (args: Prisma.TaskFindUniqueArgs) =>
          Promise<TaskWithAssignee | null>
      >(),

      create: jest.fn<
        (args: Prisma.TaskCreateArgs) =>
          Promise<TaskWithAssignee>
      >(),

      update: jest.fn<
        (args: Prisma.TaskUpdateArgs) =>
          Promise<TaskWithAssignee>
      >(),

      delete: jest.fn<
        (args: Prisma.TaskDeleteArgs) =>
          Promise<TaskWithAssignee>
      >(),
    },

    user: {
      findUnique: jest.fn<
        (args: Prisma.UserFindUniqueArgs) =>
          Promise<{ id: string } | null>
      >(),
    },
  };

  const mockTask: TaskWithAssignee = {
    id: 'task-1',
    title: 'Implement API',
    description: 'Create REST endpoints',
    status: TaskStatus.TODO,
    priority: TaskPriority.MEDIUM,
    assigneeId: null,
    assignee: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    module = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  afterEach(async () => {
    await module.close();
  });

  describe('create', () => {
    it('should create a task without an assignee', async () => {
      const dto = {
        title: 'Implement API',
      };

      mockPrisma.task.create.mockResolvedValue(mockTask);

      const result = await service.create(dto);

      expect(result).toEqual(mockTask);

      expect(mockPrisma.task.create).toHaveBeenCalledWith({
        data: dto,
        include: {
          assignee: true,
        },
      });

      expect(
        mockPrisma.user.findUnique,
      ).not.toHaveBeenCalled();
    });

    it('should reject an invalid assignee', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          title: 'Implement API',
          assigneeId: 'unknown-user',
        }),
      ).rejects.toThrow(BadRequestException);

      expect(
        mockPrisma.task.create,
      ).not.toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should throw when a task does not exist', async () => {
      mockPrisma.task.findUnique.mockResolvedValue(null);

      await expect(
        service.findOne('unknown-task'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update the task status', async () => {
      const updatedTask: TaskWithAssignee = {
        ...mockTask,
        status: TaskStatus.IN_PROGRESS,
      };

      mockPrisma.task.findUnique.mockResolvedValue(mockTask);
      mockPrisma.task.update.mockResolvedValue(updatedTask);

      const result = await service.update(mockTask.id, {
        status: TaskStatus.IN_PROGRESS,
      });

      expect(result).toEqual(updatedTask);

      expect(mockPrisma.task.update).toHaveBeenCalledWith({
        where: {
          id: mockTask.id,
        },
        data: {
          status: TaskStatus.IN_PROGRESS,
        },
        include: {
          assignee: true,
        },
      });
    });

    it('should allow removing an assignee', async () => {
      const assignedTask: TaskWithAssignee = {
        ...mockTask,
        assigneeId: 'user-1',
        assignee: {
          id: 'user-1',
          name: 'Test User',
          email: 'test@example.com',
          createdAt: new Date(),
        },
      };

      mockPrisma.task.findUnique.mockResolvedValue(
        assignedTask,
      );

      mockPrisma.task.update.mockResolvedValue(mockTask);

      const result = await service.update(mockTask.id, {
        assigneeId: null,
      });

      expect(result.assigneeId).toBeNull();
      expect(result.assignee).toBeNull();

      expect(mockPrisma.task.update).toHaveBeenCalledWith({
        where: {
          id: mockTask.id,
        },
        data: {
          assigneeId: null,
        },
        include: {
          assignee: true,
        },
      });

      expect(
        mockPrisma.user.findUnique,
      ).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should apply status, assignee and title filters', async () => {
      mockPrisma.task.findMany.mockResolvedValue([mockTask]);

      const result = await service.findAll({
        status: TaskStatus.TODO,
        assigneeId: 'user-1',
        search: ' API ',
      });

      expect(result).toEqual([mockTask]);

      expect(mockPrisma.task.findMany).toHaveBeenCalledWith({
        where: {
          status: TaskStatus.TODO,
          assigneeId: 'user-1',
          title: {
            contains: 'API',
          },
        },
        include: {
          assignee: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    });
  });
});
