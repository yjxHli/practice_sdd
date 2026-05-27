import http from './http';
import type { ApiResponse, InterviewApproval, PaginatedResponse } from '@/types';

export const approvalsApi = {
  create(data: { applicationId: string; approverId: string }) {
    return http.post('/approvals', data) as Promise<ApiResponse<InterviewApproval>>;
  },
  getPending(params?: { page?: number; pageSize?: number }) {
    return http.get('/approvals/pending', { params }) as Promise<ApiResponse<PaginatedResponse<InterviewApproval>>>;
  },
  approve(id: string) {
    return http.post(`/approvals/${id}/approve`) as Promise<ApiResponse<void>>;
  },
  reject(id: string) {
    return http.post(`/approvals/${id}/reject`) as Promise<ApiResponse<void>>;
  },
};
