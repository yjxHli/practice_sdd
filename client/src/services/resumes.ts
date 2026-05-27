import http from './http';
import type { ApiResponse, Resume } from '@/types';

export const resumesApi = {
  create(data: { name: string; basicInfo: Record<string, any>; jobIntention?: Record<string, any>; educations: Record<string, any>[]; workExperiences?: Record<string, any>[]; projects?: Record<string, any>[]; skills: string[] }) {
    return http.post('/resumes', data) as Promise<ApiResponse<Resume>>;
  },
  getList() {
    return http.get('/resumes') as Promise<ApiResponse<Resume[]>>;
  },
  getById(id: string) {
    return http.get(`/resumes/${id}`) as Promise<ApiResponse<Resume>>;
  },
  update(id: string, data: Partial<Resume>) {
    return http.put(`/resumes/${id}`, data) as Promise<ApiResponse<Resume>>;
  },
  delete(id: string) {
    return http.delete(`/resumes/${id}`) as Promise<ApiResponse<void>>;
  },
  setDefault(id: string) {
    return http.put(`/resumes/${id}/default`) as Promise<ApiResponse<void>>;
  },
  uploadAttachment(id: string, fileUrl: string) {
    return http.put(`/resumes/${id}/attachment`, { attachment: fileUrl }) as Promise<ApiResponse<Resume>>;
  },
};
