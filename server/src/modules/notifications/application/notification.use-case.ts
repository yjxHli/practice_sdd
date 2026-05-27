import { Injectable, Inject } from '@nestjs/common';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { INotificationRepository } from '@/modules/notifications/domain/notification.repository.interface';
import type { Notification } from '@/modules/notifications/domain/notification.types';
import { NotificationDTO } from './notification.dto';

function toNotificationDTO(notification: Notification): NotificationDTO {
  return {
    id: notification.id,
    receiverId: notification.receiverId,
    type: notification.type,
    title: notification.title,
    content: notification.content,
    relatedId: notification.relatedId,
    isRead: notification.isRead,
    createdAt: notification.createdAt,
  };
}

@Injectable()
export class NotificationUseCase {
  constructor(@Inject(DI_TOKENS.NOTIFICATION_REPOSITORY) private readonly notifRepo: INotificationRepository) {}

  async getNotifications(
    receiverId: string,
    page: number,
    pageSize: number,
  ): Promise<{ items: NotificationDTO[]; total: number }> {
    const result = await this.notifRepo.findByReceiver(receiverId, page, pageSize);
    return {
      items: result.items.map(toNotificationDTO),
      total: result.total,
    };
  }

  async getUnreadCount(receiverId: string): Promise<number> {
    return this.notifRepo.countUnread(receiverId);
  }

  async markAsRead(notificationId: string, receiverId: string): Promise<void> {
    const result = await this.notifRepo.findByReceiver(receiverId, 1, 10000);
    const found = result.items.find((n) => n.id === notificationId);
    if (!found) {
      throw new Error('Notification not found');
    }
    await this.notifRepo.markRead(notificationId);
  }

  async markAllAsRead(receiverId: string): Promise<void> {
    await this.notifRepo.markAllRead(receiverId);
  }
}
