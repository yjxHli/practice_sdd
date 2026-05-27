import http from './http';
import type { ApiResponse, User } from '@/types';

export const authApi = {
  register(data: { phone: string; password: string; name?: string; role: 'CANDIDATE' | 'HR' }) {
    return http.post('/auth/register', data) as Promise<ApiResponse<{ user: User; token: string }>>;
  },
  login(data: { phone: string; password: string }) {
    return http.post('/auth/login', data) as Promise<ApiResponse<{ user: User; token: string }>>;
  },
  changePassword(data: { oldPassword: string; newPassword: string }) {
    return http.post('/auth/change-password', data) as Promise<ApiResponse<void>>;
  },
  getProfile() {
    return http.get('/auth/profile') as Promise<ApiResponse<User>>;
  },
};
