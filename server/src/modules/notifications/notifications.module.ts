import { Module } from '@nestjs/common';
import { NotificationsController } from './notifications.controller';
import { NotificationUseCase } from './application/notification.use-case';
import { NotificationGateway } from './notification.gateway';
import { AuthModule } from '../auth/auth.module';
import { DI_TOKENS } from '@/common/constants/di-tokens';
import { PrismaNotificationRepository } from './infrastructure/prisma-notification.repository';

@Module({
  imports: [AuthModule],
  controllers: [NotificationsController],
  providers: [
    NotificationUseCase,
    NotificationGateway,
    { provide: DI_TOKENS.NOTIFICATION_REPOSITORY, useClass: PrismaNotificationRepository },
  ],
  exports: [DI_TOKENS.NOTIFICATION_REPOSITORY],
})
export class NotificationsModule {}
