import { apiClient } from './httpClient';
import { AuthResponse, User } from '@/types/api';

export const authApi = {
  signup: async (payload: { email: string; username: string; password: string }) => {
    const response = await apiClient.post<AuthResponse>('/auth/signup', payload);
    return response.data;
  },
  login: async (payload: { email: string; password: string }) => {
    const response = await apiClient.post<AuthResponse>('/auth/login', payload);
    return response.data;
  },
  logout: async () => {
    const response = await apiClient.post<{ message: string }>('/auth/logout');
    return response.data;
  },
  me: async () => {
    const response = await apiClient.get<User>('/auth/me');
    return response.data;
  },
};
