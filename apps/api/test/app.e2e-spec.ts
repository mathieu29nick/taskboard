
import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterAll,
} from '@jest/globals';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { configureApp } from '../src/app.config.js';
import { App } from 'supertest/types.js';

describe('Tasks API (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let userId: string;

  beforeAll(async () => {
    if (process.env.DATABASE_URL !== 'file:./test.db') {
      throw new Error('E2E tests require the test database');
    }

    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    configureApp(app);

    await app.init();

    prisma = app.get(PrismaService);

    const user = await prisma.user.create({
      data: {
        name: 'Test User',
        email: 'test@example.com',
      },
    });

    userId = user.id;
  });

  beforeEach(async () => {
    await prisma.task.deleteMany();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('GET /users should return team members', async () => {
    const response = await request(app.getHttpServer())
      .get('/users')
      .expect(200);

    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: userId,
          name: 'Test User',
        }),
      ]),
    );
  });

  it('should complete the task CRUD lifecycle', async () => {
    const server = app.getHttpServer();

    // Create task
    const createResponse = await request(server)
      .post('/tasks')
      .send({
        title: 'Build Kanban board',
        description: 'Implement the frontend',
        priority: 'HIGH',
        assigneeId: userId,
      })
      .expect(201);

    const createdTask = createResponse.body as {
      id: string;
    };

    const taskId = createdTask.id;

    expect(createResponse.body).toMatchObject({
      title: 'Build Kanban board',
      status: 'TODO',
      priority: 'HIGH',
      assigneeId: userId,
    });

    // Read task
    await request(server)
      .get(`/tasks/${taskId}`)
      .expect(200);

    // Filter tasks
    const listResponse = await request(server)
      .get('/tasks')
      .query({
        status: 'TODO',
        assigneeId: userId,
        search: 'Kanban',
      })
      .expect(200);

    expect(listResponse.body).toHaveLength(1);

    // Update status
    const updateResponse = await request(server)
      .patch(`/tasks/${taskId}`)
      .send({
        status: 'IN_PROGRESS',
      })
      .expect(200);

    expect(updateResponse.body).toMatchObject({
      status: 'IN_PROGRESS',
    });

    // Remove assignee
    const unassignResponse = await request(server)
      .patch(`/tasks/${taskId}`)
      .send({
        assigneeId: null,
      })
      .expect(200);

    expect(unassignResponse.body).toMatchObject({
      assigneeId: null,
      assignee: null,
    });

    // Delete task
    await request(server)
      .delete(`/tasks/${taskId}`)
      .expect(204);

    // Verify deletion
    await request(server)
      .get(`/tasks/${taskId}`)
      .expect(404);
  });

  it('POST /tasks should reject invalid input', async () => {
    await request(app.getHttpServer())
      .post('/tasks')
      .send({
        title: '',
        priority: 'INVALID',
      })
      .expect(400);
  });

  it('POST /tasks should reject unknown properties', async () => {
    await request(app.getHttpServer())
      .post('/tasks')
      .send({
        title: 'Valid task',
        unknownField: true,
      })
      .expect(400);
  });
});
