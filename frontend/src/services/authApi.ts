import axios from 'axios';
import type { LoginRequest, RegisterRequest, LoginResponse, User } from '../types/auth';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests - use Zustand auth storage
api.interceptors.request.use((config) => {
  const authStorage = localStorage.getItem('auth-storage');
  if (authStorage) {
    try {
      const { state } = JSON.parse(authStorage);
      if (state?.token) {
        config.headers.Authorization = `Bearer ${state.token}`;
      }
    } catch (e) {
      console.error('Auth storage parse error:', e);
      // Clear corrupted storage
      localStorage.removeItem('auth-storage');
    }
  }
  return config;
});

export const authApi = {
  register: async (data: RegisterRequest): Promise<LoginResponse> => {
    const response = await api.post<{ data: LoginResponse }>('/auth/register', data);
    return response.data.data;
  },

  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<{ data: LoginResponse }>('/auth/login', data);
    return response.data.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  getMe: async (): Promise<User> => {
    const response = await api.get<{ data: User }>('/auth/me');
    return response.data.data;
  },

  refreshToken: async (refreshToken: string): Promise<{ token: string; expiresAt: string }> => {
    const response = await api.post<{ data: { token: string; expiresAt: string } }>('/auth/refresh', {
      refreshToken,
    });
    return response.data.data;
  },
};
