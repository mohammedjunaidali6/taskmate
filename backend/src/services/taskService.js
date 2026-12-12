import { taskRepository } from '../repositories/taskRepository.js';
import { AppError } from '../utils/AppError.js';

export const taskService = {
  list(userId, filters) {
    return taskRepository.listByUser(userId, filters);
  },

  create(userId, input) {
    return taskRepository.create(userId, input);
  },

  async get(userId, taskId) {
    const task = await taskRepository.findById(userId, taskId);
    if (!task) throw new AppError('Task not found', 404, 'TASK_NOT_FOUND');
    return task;
  },

  async update(userId, taskId, updates) {
    const task = await taskRepository.update(userId, taskId, updates);
    if (!task) throw new AppError('Task not found', 404, 'TASK_NOT_FOUND');
    return task;
  },

  async delete(userId, taskId) {
    const deleted = await taskRepository.delete(userId, taskId);
    if (!deleted) throw new AppError('Task not found', 404, 'TASK_NOT_FOUND');
  },

  summary(userId) {
    return taskRepository.getSummary(userId);
  }
};
