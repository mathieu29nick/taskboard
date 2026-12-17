
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { QueryTasksDto } from './dto/query-tasks.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryTasksDto) {
    const where: Prisma.TaskWhereInput = {};

    if (query.status) {
      where.status = query.status;
    }

    if (query.assigneeId) {
      where.assigneeId = query.assigneeId;
    }

    if (query.search?.trim()) {
      where.title = {
        contains: query.search.trim(),
      };
    }

    return this.prisma.task.findMany({
      where,
      include: {
        assignee: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        assignee: true,
      },
    });

    if (!task) {
      throw new NotFoundException(`Task ${id} not found`);
    }

    return task;
  }

  async create(dto: CreateTaskDto) {
    await this.validateAssignee(dto.assigneeId);

    try {
      return await this.prisma.task.create({
        data: dto,
        include: {
          assignee: true,
        },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async update(id: string, dto: UpdateTaskDto) {
    await this.findOne(id);
    await this.validateAssignee(dto.assigneeId);

    try {
      return await this.prisma.task.update({
        where: { id },
        data: dto,
        include: {
          assignee: true,
        },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.prisma.task.delete({
        where: { id },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  private async validateAssignee(
    assigneeId?: string | null,
  ): Promise<void> {
    if (assigneeId === undefined || assigneeId === null) {
      return;
    }

    const user = await this.prisma.user.findUnique({
      where: { id: assigneeId },
      select: { id: true },
    });

    if (!user) {
      throw new BadRequestException(
        `User ${assigneeId} does not exist`,
      );
    }
  }

  private handlePrismaError(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError
    ) {
      if (error.code === 'P2025') {
        throw new NotFoundException('Task not found');
      }

      if (error.code === 'P2003') {
        throw new BadRequestException(
          'Invalid assignee reference',
        );
      }
    }

    throw error;
  }
}
