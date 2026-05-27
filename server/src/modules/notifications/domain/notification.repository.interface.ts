import { Notification, NotificationType } from './notification.types';

export interface INotificationRepository {
  findByReceiver(receiverId: string, page?: number, pageSize?: number): Promise<{ items: Notification[]; total: number }>;
  countUnread(receiverId: string): Promise<number>;
  save(notification: Notification): Promise<void>;
  markRead(id: string): Promise<void>;
  markAllRead(receiverId: string): Promise<void>;
}
