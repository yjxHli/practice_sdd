import { NotificationUseCase } from '@/modules/notifications/application/notification.use-case';
import { NotificationDTO } from '@/modules/notifications/application/notification.dto';
import { INotificationRepository } from '@/modules/notifications/domain/notification.repository.interface';
import {
  NotificationType,
  createNotification,
} from '@/modules/notifications/domain/notification.types';
import type { Notification } from '@/modules/notifications/domain/notification.types';

function makeNotification(overrides: Partial<Notification> = {}): Notification {
  return createNotification({
    id: 'n1',
    receiverId: 'user-1',
    type: NotificationType.APPLICATION_SUBMITTED,
    title: 'New Application',
    content: 'You have received a new application.',
    ...overrides,
  });
}

describe('NotificationUseCase', () => {
  let useCase: NotificationUseCase;
  let notifRepo: jest.Mocked<INotificationRepository>;

  beforeEach(() => {
    notifRepo = {
      findByReceiver: jest.fn(),
      countUnread: jest.fn(),
      save: jest.fn(),
      markRead: jest.fn(),
      markAllRead: jest.fn(),
    } as jest.Mocked<INotificationRepository>;

    useCase = new NotificationUseCase(notifRepo);
  });

  describe('getNotifications', () => {
    it('should return notifications sorted by newest first', async () => {
      const older = makeNotification({
        id: 'n-old',
        createdAt: new Date('2025-01-01T10:00:00.000Z'),
      });
      const newer = makeNotification({
        id: 'n-new',
        createdAt: new Date('2025-06-01T10:00:00.000Z'),
      });

      notifRepo.findByReceiver.mockResolvedValue({
        items: [older, newer],
        total: 2,
      });

      const result = await useCase.getNotifications('user-1', 1, 10);

      expect(notifRepo.findByReceiver).toHaveBeenCalledWith('user-1', 1, 10);
      expect(result.items).toHaveLength(2);
      expect(result.total).toBe(2);
      expect(result.items[0].id).toBe('n-old');
      expect(result.items[0].isRead).toBe(false);
      expect(result.items[1].id).toBe('n-new');
    });

    it('should support pagination', async () => {
      const n1 = makeNotification({ id: 'n1' });
      const n2 = makeNotification({ id: 'n2' });

      notifRepo.findByReceiver.mockResolvedValue({
        items: [n1, n2],
        total: 25,
      });

      const result = await useCase.getNotifications('user-1', 2, 10);

      expect(notifRepo.findByReceiver).toHaveBeenCalledWith('user-1', 2, 10);
      expect(result.items).toHaveLength(2);
      expect(result.total).toBe(25);
    });

    it('should return empty list for user with no notifications', async () => {
      notifRepo.findByReceiver.mockResolvedValue({ items: [], total: 0 });

      const result = await useCase.getNotifications('user-1', 1, 10);

      expect(result.items).toHaveLength(0);
      expect(result.total).toBe(0);
    });

    it('should map notifications to DTOs with all fields', async () => {
      const createdAt = new Date('2025-03-15T08:00:00.000Z');
      const notification = makeNotification({
        id: 'n-dto',
        receiverId: 'user-1',
        type: NotificationType.APPROVAL_RESULT,
        title: 'Approval Result',
        content: 'Your application has been approved.',
        relatedId: 'app-123',
        isRead: true,
        createdAt,
      });

      notifRepo.findByReceiver.mockResolvedValue({
        items: [notification],
        total: 1,
      });

      const result = await useCase.getNotifications('user-1', 1, 10);

      const dto: NotificationDTO = result.items[0];
      expect(dto.id).toBe('n-dto');
      expect(dto.receiverId).toBe('user-1');
      expect(dto.type).toBe(NotificationType.APPROVAL_RESULT);
      expect(dto.title).toBe('Approval Result');
      expect(dto.content).toBe('Your application has been approved.');
      expect(dto.relatedId).toBe('app-123');
      expect(dto.isRead).toBe(true);
      expect(dto.createdAt).toEqual(createdAt);
    });
  });

  describe('getUnreadCount', () => {
    it('should return correct unread count', async () => {
      notifRepo.countUnread.mockResolvedValue(5);

      const result = await useCase.getUnreadCount('user-1');

      expect(notifRepo.countUnread).toHaveBeenCalledWith('user-1');
      expect(result).toBe(5);
    });

    it('should return 0 when all read', async () => {
      notifRepo.countUnread.mockResolvedValue(0);

      const result = await useCase.getUnreadCount('user-1');

      expect(result).toBe(0);
    });
  });

  describe('markAsRead', () => {
    it('should mark a single notification as read', async () => {
      const notification = makeNotification({
        id: 'n-mark',
        receiverId: 'user-1',
        isRead: false,
      });

      notifRepo.findByReceiver.mockResolvedValue({
        items: [notification],
        total: 1,
      });

      await useCase.markAsRead('n-mark', 'user-1');

      expect(notifRepo.findByReceiver).toHaveBeenCalledWith('user-1', 1, expect.any(Number));
      expect(notifRepo.markRead).toHaveBeenCalledWith('n-mark');
    });

    it('should throw if not found', async () => {
      notifRepo.findByReceiver.mockResolvedValue({ items: [], total: 0 });

      await expect(useCase.markAsRead('nonexistent', 'user-1'))
        .rejects.toThrow('Notification not found');
    });

    it('should throw if not owned by the receiver', async () => {
      notifRepo.findByReceiver.mockResolvedValue({
        items: [makeNotification({ id: 'n-mine', receiverId: 'user-1' })],
        total: 1,
      });

      await expect(useCase.markAsRead('n-owned-by-user2', 'user-1'))
        .rejects.toThrow('Notification not found');
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all user notifications as read', async () => {
      await useCase.markAllAsRead('user-1');

      expect(notifRepo.markAllRead).toHaveBeenCalledWith('user-1');
    });

    it('should work even when all already read', async () => {
      await useCase.markAllAsRead('user-1');

      expect(notifRepo.markAllRead).toHaveBeenCalledWith('user-1');
    });
  });
});
