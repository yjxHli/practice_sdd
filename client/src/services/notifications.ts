import http from './http';
import type { ApiResponse, PaginatedResponse, Notification } from '@/types';

export const notificationsApi = {
  getList(params?: { page?: number; pageSize?: number; isRead?: boolean }) {
    return http.get('/notifications', { params }) as Promise<ApiResponse<PaginatedResponse<Notification>>>;
  },
  getUnreadCount() {
    return http.get('/notifications/unread-count') as Promise<ApiResponse<{ count: number }>>;
  },
  markRead(id: string) {
    return http.put(`/notifications/${id}/read`) as Promise<ApiResponse<void>>;
  },
  markAllRead() {
    return http.put('/notifications/read-all') as Promise<ApiResponse<void>>;
  },
};
