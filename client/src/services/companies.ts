import http from './http';
import type { ApiResponse, PaginatedResponse, Company } from '@/types';

export const companiesApi = {
  create(data: { name: string; description?: string; logo?: string; scale?: string; industry?: string; address?: string; website?: string }) {
    return http.post('/companies', data) as Promise<ApiResponse<Company>>;
  },
  getList(params?: { page?: number; pageSize?: number; search?: string }) {
    return http.get('/companies', { params }) as Promise<ApiResponse<PaginatedResponse<Company>>>;
  },
  getMine() {
    return http.get('/companies/mine') as Promise<ApiResponse<Company>>;
  },
  getById(id: string) {
    return http.get(`/companies/${id}`) as Promise<ApiResponse<Company>>;
  },
  update(id: string, data: Partial<Company>) {
    return http.patch(`/companies/${id}`, data) as Promise<ApiResponse<Company>>;
  },
  disable(id: string) {
    return http.post(`/companies/${id}/disable`) as Promise<ApiResponse<void>>;
  },
};
