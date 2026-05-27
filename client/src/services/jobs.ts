import http from './http';
import type { ApiResponse, PaginatedResponse, Job } from '@/types';

export const jobsApi = {
  create(data: { title: string; department?: string; location: string; type: 'FULL_TIME' | 'PART_TIME' | 'INTERNSHIP'; salaryMin: number; salaryMax: number; description: string; requirements?: string; headcount?: number; deadline?: string }) {
    return http.post('/jobs', data) as Promise<ApiResponse<Job>>;
  },
  getList(params?: { page?: number; pageSize?: number; search?: string; type?: string; location?: string }) {
    return http.get('/jobs', { params }) as Promise<ApiResponse<PaginatedResponse<Job>>>;
  },
  getByCompany(companyId: string) {
    return http.get('/jobs', { params: { companyId, pageSize: 100 } }) as Promise<ApiResponse<PaginatedResponse<Job>>>;
  },
  getById(id: string) {
    return http.get(`/jobs/${id}`) as Promise<ApiResponse<Job>>;
  },
  update(id: string, data: Partial<Job>) {
    return http.patch(`/jobs/${id}`, data) as Promise<ApiResponse<Job>>;
  },
  activate(id: string) {
    return http.patch(`/jobs/${id}/activate`) as Promise<ApiResponse<void>>;
  },
  deactivate(id: string) {
    return http.patch(`/jobs/${id}/deactivate`) as Promise<ApiResponse<void>>;
  },
};
