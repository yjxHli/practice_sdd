import http from './http';
import type { ApiResponse, PaginatedResponse, Application } from '@/types';

export const applicationsApi = {
  submit(data: { jobId: string; resumeId: string }) {
    return http.post('/applications', data) as Promise<ApiResponse<Application>>;
  },
  getMy(params?: { page?: number; pageSize?: number; status?: string }) {
    return http.get('/applications/my', { params }) as Promise<ApiResponse<PaginatedResponse<Application>>>;
  },
  getCompany(params?: { page?: number; pageSize?: number; status?: string; jobId?: string }) {
    return http.get('/applications/company', { params }) as Promise<ApiResponse<PaginatedResponse<Application>>>;
  },
  getById(id: string) {
    return http.get(`/applications/${id}`) as Promise<ApiResponse<Application>>;
  },
  markViewed(id: string) {
    return http.post(`/applications/${id}/view`) as Promise<ApiResponse<void>>;
  },
  notSuitable(id: string, data: { reason: string }) {
    return http.post(`/applications/${id}/not-suitable`, data) as Promise<ApiResponse<void>>;
  },
  interviewInvite(id: string, data: { interviewTime: string; location: string; interviewer?: string; notes?: string }) {
    return http.post(`/applications/${id}/interview-invite`, data) as Promise<ApiResponse<void>>;
  },
  interviewResult(id: string, data: { passed: boolean; feedback?: string }) {
    return http.post(`/applications/${id}/interview-result`, data) as Promise<ApiResponse<void>>;
  },
  sendOffer(id: string, data: { salary: string; startDate: string; benefits?: string }) {
    return http.post(`/applications/${id}/send-offer`, data) as Promise<ApiResponse<void>>;
  },
  offerResponse(id: string, data: { accepted: boolean; reason?: string }) {
    return http.post(`/applications/${id}/offer-response`, data) as Promise<ApiResponse<void>>;
  },
  withdraw(id: string) {
    return http.post(`/applications/${id}/withdraw`) as Promise<ApiResponse<void>>;
  },
};
