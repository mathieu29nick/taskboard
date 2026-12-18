
import type {
  Task,
  User,
  CreateTaskInput,
  UpdateTaskInput,
  TaskQuery,
} from '@/types/kanban';

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ??
  'http://localhost:3001'
).replace(/\/+$/, '');

interface ApiErrorResponse {
  statusCode?: number;
  message?: string | string[];
  error?: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);

  headers.set('Accept', 'application/json');

  if (options.body) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    cache: 'no-store',
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;

    try {
      const error = (await response.json()) as ApiErrorResponse;

      if (Array.isArray(error.message)) {
        message = error.message.join(', ');
      } else if (error.message) {
        message = error.message;
      }
    } catch {
      /* */
    }

    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const tasksApi = {
  getAll(
    filters: TaskQuery = {},
    signal?: AbortSignal,
  ): Promise<Task[]> {
    const params = new URLSearchParams();

    if (filters.search?.trim()) {
      params.set('search', filters.search.trim());
    }

    if (filters.status) {
      params.set('status', filters.status);
    }

    if (filters.assigneeId) {
      params.set('assigneeId', filters.assigneeId);
    }

    const query = params.toString();

    return request<Task[]>(
      `/tasks${query ? `?${query}` : ''}`,
      { signal },
    );
  },

  getById(id: string): Promise<Task> {
    return request<Task>(
      `/tasks/${encodeURIComponent(id)}`,
    );
  },

  create(data: CreateTaskInput): Promise<Task> {
    return request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update(
    id: string,
    data: UpdateTaskInput,
  ): Promise<Task> {
    return request<Task>(
      `/tasks/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      },
    );
  },

  delete(id: string): Promise<void> {
    return request<void>(
      `/tasks/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      },
    );
  },
};

export const usersApi = {
  getAll(): Promise<User[]> {
    return request<User[]>('/users');
  },
};
