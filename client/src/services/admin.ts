import http from './http';
import type { ApiResponse, PaginatedResponse, Company, User } from '@/types';

export const adminApi = {
  getCompanies(params?: { page?: number; pageSize?: number; search?: string; status?: string }) {
    return http.get('/admin/companies', { params }) as Promise<ApiResponse<PaginatedResponse<Company>>>;
  },
  createCompany(data: { name: string; description?: string; logo?: string; scale?: string; industry?: string; address?: string; website?: string }) {
    return http.post('/admin/companies', data) as Promise<ApiResponse<Company>>;
  },
  updateCompany(id: string, data: Partial<Company>) {
    return http.patch(`/admin/companies/${id}`, data) as Promise<ApiResponse<Company>>;
  },
  disableCompany(id: string) {
    return http.post(`/admin/companies/${id}/disable`) as Promise<ApiResponse<void>>;
  },
  getUsers(params?: { page?: number; pageSize?: number; role?: string; status?: string }) {
    return http.get('/admin/users', { params }) as Promise<ApiResponse<PaginatedResponse<User>>>;
  },
  toggleUserStatus(id: string) {
    return http.put(`/admin/users/${id}/status`) as Promise<ApiResponse<void>>;
  },
  getStats() {
    return http.get('/admin/stats') as Promise<ApiResponse<{ totalUsers: number; totalCompanies: number; totalJobs: number; totalApplications: number }>>;
  },
};
