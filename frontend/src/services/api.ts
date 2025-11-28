import axios from 'axios';
import type { 
  Project, 
  CreateProjectRequest, 
  UpdateProjectRequest 
} from '../types/project';
import type {
  HandlerFlow,
  CreateHandlerFlowRequest,
  UpdateHandlerFlowRequest
} from '../types/node';
import { useAuthStore } from '../stores/authStore';
import { authApi } from './authApi';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const authStorage = localStorage.getItem('auth-storage');
  if (authStorage) {
    try {
      const { state } = JSON.parse(authStorage);
      if (state?.token) {
        config.headers.Authorization = `Bearer ${state.token}`;
      }
    } catch (e) {
      // Ignore parse errors
    }
  }
  return config;
});

// Add response interceptor for automatic token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized (token expired)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const authStorage = localStorage.getItem('auth-storage');
      if (!authStorage) {
        // No auth data, redirect to login
        useAuthStore.getState().logout();
        window.location.href = '/';
        return Promise.reject(error);
      }

      try {
        const { state } = JSON.parse(authStorage);
        if (!state?.refreshToken) {
          throw new Error('No refresh token available');
        }

        // Attempt to refresh token
        const refreshResponse = await authApi.refreshToken(state.refreshToken);
        const { token } = refreshResponse;

        // Update store with new token
        const authStore = useAuthStore.getState();
        authStore.login(token, state.refreshToken, state.user);

        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, logout user
        console.error('Token refresh failed:', refreshError);
        useAuthStore.getState().logout();
        window.location.href = '/';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Project API
export const projectApi = {
  list: async (): Promise<Project[]> => {
    const response = await api.get('/projects');
    return response.data;
  },

  get: async (id: string): Promise<Project> => {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },

  create: async (data: CreateProjectRequest): Promise<Project> => {
    const response = await api.post('/projects', data);
    return response.data;
  },

  update: async (id: string, data: UpdateProjectRequest): Promise<Project> => {
    const response = await api.put(`/projects/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/projects/${id}`);
  },

  generate: async (id: string): Promise<{ downloadUrl: string }> => {
    const response = await api.post(`/projects/${id}/generate`);
    return response.data;
  },
};

// Handler Flow API
export const handlerFlowApi = {
  list: async (projectId: string): Promise<HandlerFlow[]> => {
    const response = await api.get(`/projects/${projectId}/handlers`);
    return response.data;
  },

  get: async (projectId: string, handlerId: string): Promise<HandlerFlow> => {
    const response = await api.get(`/projects/${projectId}/handlers/${handlerId}`);
    return response.data;
  },

  create: async (data: CreateHandlerFlowRequest): Promise<HandlerFlow> => {
    const response = await api.post(`/projects/${data.projectId}/handlers`, data);
    return response.data;
  },

  update: async (
    projectId: string,
    handlerId: string,
    data: UpdateHandlerFlowRequest
  ): Promise<HandlerFlow> => {
    const response = await api.put(`/projects/${projectId}/handlers/${handlerId}`, data);
    return response.data;
  },

  delete: async (projectId: string, handlerId: string): Promise<void> => {
    await api.delete(`/projects/${projectId}/handlers/${handlerId}`);
  },
};

export default api;
