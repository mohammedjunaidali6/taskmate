import axios from 'axios';
import { API_BASE_URL, REQUEST_TIMEOUT } from '../constants/config';
import { tokenStorage } from './tokenStorage';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json'
  }
});

apiClient.interceptors.request.use(async (config) => {
  if (!config.skipAuth) {
    const token = await tokenStorage.getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const serverMessage = error.response?.data?.error?.message;
    error.userMessage = serverMessage || (error.code === 'ECONNABORTED'
      ? 'The server took too long to respond. Please try again.'
      : error.response
        ? 'The request could not be completed.'
        : 'Unable to connect. Check that your phone and laptop are on the same Wi-Fi network and the backend is running.');
    return Promise.reject(error);
  }
);

export default apiClient;
