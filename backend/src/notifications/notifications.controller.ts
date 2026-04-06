import {
  Controller,
  Get,
  Patch,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { ListNotificationsQueryDto } from './dto/list-notifications-query.dto';
import { UserIdQueryDto } from './dto/user-id-query.dto';

/**
 * NotificationsController
 *
 * TODO:
 *   GET    /api/v1/notifications           → list user's notifications (paginated)
 *   POST   /api/v1/notifications/:id/read  → mark as read
 *   POST   /api/v1/notifications/read-all  → mark all as read
 *   GET    /api/v1/notifications/unread-count → unread badge count
 *
 * Auth: JWT required
 */
@ApiTags('Notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List user notifications (newest first)' })
  list(@Query() query: ListNotificationsQueryDto) {
    return this.notificationsService.listByUser(query);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread notification count for user' })
  unreadCount(@Query() query: UserIdQueryDto) {
    return this.notificationsService.unreadCount(query.userId);
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Mark all notifications as read for user' })
  markAllAsRead(@Query() query: UserIdQueryDto) {
    return this.notificationsService.markAllAsRead(query.userId);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark one notification as read for user' })
  markAsRead(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: UserIdQueryDto,
  ) {
    return this.notificationsService.markAsRead(id, query.userId);
  }
}
