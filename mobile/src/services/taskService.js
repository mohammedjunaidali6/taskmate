import apiClient from './apiClient';

export const taskService = {
  async list(filters = {}) {
    const response = await apiClient.get('/tasks', { params: filters });
    return response.data.data;
  },
  async summary() {
    const response = await apiClient.get('/tasks/summary');
    return response.data.data.summary;
  },
  async getById(id) {
    const response = await apiClient.get(`/tasks/${id}`);
    return response.data.data.task;
  },
  async create(payload) {
    const response = await apiClient.post('/tasks', payload);
    return response.data.data.task;
  },
  async update(id, payload) {
    const response = await apiClient.patch(`/tasks/${id}`, payload);
    return response.data.data.task;
  },
  async remove(id) {
    await apiClient.delete(`/tasks/${id}`);
  }
};
