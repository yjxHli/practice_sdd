import http from './http';
import type { ApiResponse } from '@/types';

export const uploadApi = {
  uploadImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return http.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }) as Promise<ApiResponse<{ url: string }>>;
  },
  uploadAttachment(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return http.post('/upload/attachment', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }) as Promise<ApiResponse<{ url: string }>>;
  },
  deleteFile(path: string) {
    return http.delete(`/upload/${path}`) as Promise<ApiResponse<void>>;
  },
};
