import { authService } from '../services/authService.js';

export const authController = {
  async register(req, res) {
    const result = await authService.register(req.body);
    res.status(201).json({ success: true, data: result });
  },

  async login(req, res) {
    const result = await authService.login(req.body);
    res.status(200).json({ success: true, data: result });
  },

  async me(req, res) {
    res.status(200).json({ success: true, data: { user: req.user } });
  }
};
