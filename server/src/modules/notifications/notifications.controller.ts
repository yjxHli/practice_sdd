import {
  Controller,
  Get,
  Put,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { NotificationUseCase } from './application/notification.use-case';

@ApiTags('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/v1/notifications')
export class NotificationsController {
  constructor(private readonly notificationUseCase: NotificationUseCase) {}

  @Get()
  @ApiOperation({ summary: 'Get notifications list' })
  async getNotifications(
    @CurrentUser('id') receiverId: string,
    @Query('page') page: string,
    @Query('pageSize') pageSize: string,
  ) {
    return this.notificationUseCase.getNotifications(
      receiverId,
      parseInt(page, 10) || 1,
      parseInt(pageSize, 10) || 10,
    );
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread notification count' })
  async getUnreadCount(@CurrentUser('id') receiverId: string) {
    const count = await this.notificationUseCase.getUnreadCount(receiverId);
    return { count };
  }

  @Put(':id/read')
  @ApiOperation({ summary: 'Mark a notification as read' })
  @HttpCode(HttpStatus.OK)
  async markAsRead(
    @Param('id') id: string,
    @CurrentUser('id') receiverId: string,
  ) {
    await this.notificationUseCase.markAsRead(id, receiverId);
    return { message: 'Notification marked as read' };
  }

  @Put('read-all')
  @ApiOperation({ summary: 'Mark all notifications as read' })
  @HttpCode(HttpStatus.OK)
  async markAllAsRead(@CurrentUser('id') receiverId: string) {
    await this.notificationUseCase.markAllAsRead(receiverId);
    return { message: 'All notifications marked as read' };
  }
}
