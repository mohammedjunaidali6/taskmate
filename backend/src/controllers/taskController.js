import { taskService } from '../services/taskService.js';

export const taskController = {
  async list(req, res) {
    const result = await taskService.list(req.user.id, req.validatedQuery);
    res.status(200).json({ success: true, data: result });
  },

  async create(req, res) {
    const task = await taskService.create(req.user.id, req.body);
    res.status(201).json({ success: true, data: { task } });
  },

  async get(req, res) {
    const task = await taskService.get(req.user.id, req.params.id);
    res.status(200).json({ success: true, data: { task } });
  },

  async update(req, res) {
    const task = await taskService.update(req.user.id, req.params.id, req.body);
    res.status(200).json({ success: true, data: { task } });
  },

  async remove(req, res) {
    await taskService.delete(req.user.id, req.params.id);
    res.status(204).send();
  },

  async summary(req, res) {
    const summary = await taskService.summary(req.user.id);
    res.status(200).json({ success: true, data: { summary } });
  }
};
