import apiClient from './apiClient';

export const authService = {
  async register(payload) {
    const response = await apiClient.post('/auth/register', payload, { skipAuth: true });
    return response.data.data;
  },
  async login(payload) {
    const response = await apiClient.post('/auth/login', payload, { skipAuth: true });
    return response.data.data;
  },
  async getCurrentUser() {
    const response = await apiClient.get('/auth/me');
    return response.data.data.user;
  }
};
