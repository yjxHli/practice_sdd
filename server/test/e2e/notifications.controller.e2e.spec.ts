import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, CanActivate, ExecutionContext } from '@nestjs/common';
import request from 'supertest';
import { NotificationsController } from '../../src/modules/notifications/notifications.controller';
import { NotificationUseCase } from '../../src/modules/notifications/application/notification.use-case';

const mockNotificationUseCase = {
  getNotifications: jest.fn(),
  getUnreadCount: jest.fn(),
  markAsRead: jest.fn(),
  markAllAsRead: jest.fn(),
};

const mockJwtAuthGuard: CanActivate = {
  canActivate: (ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    req.user = { id: 'u1' };
    return true;
  },
};

describe('NotificationsController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [NotificationsController],
      providers: [
        { provide: NotificationUseCase, useValue: mockNotificationUseCase },
      ],
    })
      .overrideGuard(require('../../src/common/guards/jwt-auth.guard').JwtAuthGuard)
      .useValue(mockJwtAuthGuard)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /api/v1/notifications', () => {
    it('should return paginated notifications', async () => {
      const mockItems = [{ id: '1', receiverId: 'u1', type: 'JOB', title: 'test', content: 'body', relatedId: null, isRead: false, createdAt: new Date() }];
      mockNotificationUseCase.getNotifications.mockResolvedValue({ items: mockItems, total: 1 });

      const res = await request(app.getHttpServer())
        .get('/api/v1/notifications')
        .query({ page: '1', pageSize: '5' });

      expect(res.status).toBe(200);
      expect(res.body.items).toHaveLength(1);
      expect(res.body.total).toBe(1);
      expect(mockNotificationUseCase.getNotifications).toHaveBeenCalledWith('u1', 1, 5);
    });

    it('should use default page/pageSize when not provided', async () => {
      mockNotificationUseCase.getNotifications.mockResolvedValue({ items: [], total: 0 });

      await request(app.getHttpServer())
        .get('/api/v1/notifications');

      expect(mockNotificationUseCase.getNotifications).toHaveBeenCalledWith('u1', 1, 10);
    });
  });

  describe('GET /api/v1/notifications/unread-count', () => {
    it('should return unread count', async () => {
      mockNotificationUseCase.getUnreadCount.mockResolvedValue(5);

      const res = await request(app.getHttpServer())
        .get('/api/v1/notifications/unread-count');

      expect(res.status).toBe(200);
      expect(res.body.count).toBe(5);
      expect(mockNotificationUseCase.getUnreadCount).toHaveBeenCalledWith('u1');
    });
  });

  describe('PUT /api/v1/notifications/:id/read', () => {
    it('should mark notification as read', async () => {
      mockNotificationUseCase.markAsRead.mockResolvedValue(undefined);

      const res = await request(app.getHttpServer())
        .put('/api/v1/notifications/notif-1/read');

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Notification marked as read');
      expect(mockNotificationUseCase.markAsRead).toHaveBeenCalledWith('notif-1', 'u1');
    });

    it('should return 500 when notification not found', async () => {
      mockNotificationUseCase.markAsRead.mockRejectedValue(new Error('Notification not found'));

      const res = await request(app.getHttpServer())
        .put('/api/v1/notifications/notif-999/read');

      expect(res.status).toBe(500);
    });
  });

  describe('PUT /api/v1/notifications/read-all', () => {
    it('should mark all notifications as read', async () => {
      mockNotificationUseCase.markAllAsRead.mockResolvedValue(undefined);

      const res = await request(app.getHttpServer())
        .put('/api/v1/notifications/read-all');

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('All notifications marked as read');
      expect(mockNotificationUseCase.markAllAsRead).toHaveBeenCalledWith('u1');
    });
  });
});
