import api from './api';
import { Task, TasksResponse, TaskFilters } from '@/types';

export const tasksApi = {
  getAll: async (filters: Partial<TaskFilters> = {}): Promise<TasksResponse> => {
    const params = new URLSearchParams();
    if (filters.search) params.set('search', filters.search);
    if (filters.status) params.set('status', filters.status);
    if (filters.priority) params.set('priority', filters.priority);
    if (filters.page) params.set('page', String(filters.page));
    params.set('limit', '9');

    const { data } = await api.get<TasksResponse>(`/tasks?${params.toString()}`);
    return data;
  },

  getById: async (id: number): Promise<Task> => {
    const { data } = await api.get<Task>(`/tasks/${id}`);
    return data;
  },

  create: async (payload: {
    title: string;
    description?: string;
    status?: string;
    priority?: string;
    dueDate?: string | null;
  }): Promise<Task> => {
    const { data } = await api.post<Task>('/tasks', payload);
    return data;
  },

  update: async (
    id: number,
    payload: {
      title?: string;
      description?: string;
      status?: string;
      priority?: string;
      dueDate?: string | null;
    }
  ): Promise<Task> => {
    const { data } = await api.patch<Task>(`/tasks/${id}`, payload);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },

  toggle: async (id: number): Promise<Task> => {
    const { data } = await api.patch<Task>(`/tasks/${id}/toggle`);
    return data;
  },
};
