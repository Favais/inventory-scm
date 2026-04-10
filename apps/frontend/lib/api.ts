// lib/api.ts
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { TokenStorage } from './utils/storage';
import { promise } from 'zod';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001',
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const response = await api.post(
          '/auth/refresh',
          {},
          { withCredentials: true },
        );

        const { accessToken } = response.data;

        // Store new access token only
        const rememberMe = TokenStorage.prototype.isRememberMe();
        TokenStorage.prototype.setTokens(accessToken, rememberMe);

        // Update original request with new token
        if (originalRequest.headers) {
          originalRequest.headers['Authorization'] = `Bearer ${accessToken}`;
        }

        return api(originalRequest);
      } catch (error) {
        // Refresh failed → logout
        TokenStorage.prototype.clearTokens();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
