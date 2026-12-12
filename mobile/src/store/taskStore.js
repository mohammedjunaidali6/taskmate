import { create } from 'zustand';
import { taskService } from '../services/taskService';

const emptySummary = { total: 0, pending: 0, in_progress: 0, completed: 0 };

export const useTaskStore = create((set, get) => ({
  tasks: [],
  selectedTask: null,
  summary: emptySummary,
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
  isLoading: false,
  isSaving: false,
  error: null,

  fetchTasks: async (filters = {}) => {
    set({ isLoading: true, error: null });
    try {
      const result = await taskService.list({ page: 1, limit: 100, ...filters });
      set({ tasks: result.items, pagination: result.pagination });
      return result.items;
    } catch (error) {
      set({ error: error.userMessage || 'Unable to load tasks.' });
      return null;
    } finally {
      set({ isLoading: false });
    }
  },

  fetchSummary: async () => {
    try {
      const summary = await taskService.summary();
      set({ summary });
      return summary;
    } catch (error) {
      set({ error: error.userMessage || 'Unable to load your task summary.' });
      return null;
    }
  },

  fetchTask: async (id) => {
    set({ isLoading: true, error: null, selectedTask: null });
    try {
      const task = await taskService.getById(id);
      set({ selectedTask: task });
      return task;
    } catch (error) {
      set({ error: error.userMessage || 'Unable to load this task.' });
      return null;
    } finally {
      set({ isLoading: false });
    }
  },

  createTask: async (payload) => {
    set({ isSaving: true, error: null });
    try {
      const task = await taskService.create(payload);
      set({ tasks: [task, ...get().tasks], selectedTask: task });
      await get().fetchSummary();
      return task;
    } finally {
      set({ isSaving: false });
    }
  },

  updateTask: async (id, payload) => {
    set({ isSaving: true, error: null });
    try {
      const task = await taskService.update(id, payload);
      set({
        tasks: get().tasks.map((item) => item.id === id ? task : item),
        selectedTask: task
      });
      await get().fetchSummary();
      return task;
    } finally {
      set({ isSaving: false });
    }
  },

  deleteTask: async (id) => {
    set({ isSaving: true, error: null });
    try {
      await taskService.remove(id);
      set({
        tasks: get().tasks.filter((item) => item.id !== id),
        selectedTask: null
      });
      await get().fetchSummary();
    } finally {
      set({ isSaving: false });
    }
  },

  reset: () => set({
    tasks: [],
    selectedTask: null,
    summary: emptySummary,
    pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
    isLoading: false,
    isSaving: false,
    error: null
  })
}));
