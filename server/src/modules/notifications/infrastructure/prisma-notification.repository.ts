import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { INotificationRepository } from '../domain/notification.repository.interface';
import {
  Notification,
  NotificationType,
  createNotification,
} from '../domain/notification.types';
import { Prisma, NotificationType as PrismaNotificationType } from '@prisma/client';

type PrismaNotificationRow = {
  id: string;
  receiverId: string;
  type: string;
  title: string;
  content: string;
  isRead: boolean;
  relatedId: string | null;
  createdAt: Date;
};

function toDomainNotification(row: PrismaNotificationRow): Notification {
  return createNotification({
    id: row.id,
    receiverId: row.receiverId,
    type: row.type as NotificationType,
    title: row.title,
    content: row.content,
    isRead: row.isRead,
    relatedId: row.relatedId,
    createdAt: row.createdAt,
  });
}

@Injectable()
export class PrismaNotificationRepository implements INotificationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByReceiver(
    receiverId: string,
    page: number = 1,
    pageSize: number = 20,
  ): Promise<{ items: Notification[]; total: number }> {
    const where: Prisma.NotificationWhereInput = { receiverId };
    const [rows, total] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.count({ where }),
    ]);
    return {
      items: rows.map((r) => toDomainNotification(r as PrismaNotificationRow)),
      total,
    };
  }

  async countUnread(receiverId: string): Promise<number> {
    return this.prisma.notification.count({
      where: { receiverId, isRead: false },
    });
  }

  async save(notification: Notification): Promise<void> {
    await this.prisma.notification.create({
      data: {
        id: notification.id,
        receiverId: notification.receiverId,
        type: notification.type as unknown as PrismaNotificationType,
        title: notification.title,
        content: notification.content,
        isRead: notification.isRead,
        relatedId: notification.relatedId,
        createdAt: notification.createdAt,
      },
    });
  }

  async markRead(id: string): Promise<void> {
    await this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  }

  async markAllRead(receiverId: string): Promise<void> {
    await this.prisma.notification.updateMany({
      where: { receiverId, isRead: false },
      data: { isRead: true },
    });
  }
}
