import { Injectable, NotFoundException, Logger, Inject, forwardRef } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { ListNotificationsQueryDto } from './dto/list-notifications-query.dto';
import { NotificationsGateway } from './notifications.gateway';

/**
 * NotificationsService
 *
 * TODO:
 *   - Create notification (called by other services: org approval, booking, event publish)
 *   - List user's notifications (paginated, newest first)
 *   - Mark as read / mark all as read
 *   - Unread count
 *
 * Works with: notifications
 */
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => NotificationsGateway))
    private readonly gateway: NotificationsGateway,
  ) {}

  async create(data: {
    userId: string;
    type: 'BOOKING_CONFIRMED' | 'BOOKING_CANCELLED' | 'EVENT_PUBLISHED' | 'EVENT_CANCELLED' | 'EVENT_REMINDER' | 'MEMBERSHIP_APPROVED' | 'COMMENT_DELETED' | 'GENERAL';
    title: string;
    message: string;
    metadata?: unknown;
  }) {
    const notification = await this.prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        title: data.title,
        message: data.message,
        metadata: data.metadata ?? undefined,
      },
    });

    // Push real-time notification via WebSocket
    try {
      this.gateway.sendToUser(data.userId, {
        id: notification.id,
        userId: notification.userId,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        metadata: notification.metadata,
        isRead: notification.isRead,
        createdAt: notification.createdAt.toISOString(),
      });
    } catch (err) {
      this.logger.warn(`Failed to push real-time notification: ${err}`);
    }

    return notification;
  }

  async listByUser(query: ListNotificationsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const [notifications, total, unreadCount] = await this.prisma.$transaction([
      this.prisma.notification.findMany({
        where: { userId: query.userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.notification.count({ where: { userId: query.userId } }),
      this.prisma.notification.count({
        where: {
          userId: query.userId,
          isRead: false,
        },
      }),
    ]);

    return {
      data: notifications,
      meta: {
        userId: query.userId,
        total,
        unreadCount,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async unreadCount(userId: string) {
    const count = await this.prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });

    return {
      userId,
      unreadCount: count,
    };
  }

  async markAsRead(notificationId: string, userId: string) {
    const updated = await this.prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId,
      },
      data: {
        isRead: true,
      },
    });

    if (updated.count === 0) {
      throw new NotFoundException('Notification not found');
    }

    return this.prisma.notification.findUnique({
      where: { id: notificationId },
    });
  }

  async markAllAsRead(userId: string) {
    const result = await this.prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    return {
      userId,
      updated: result.count,
    };
  }

  /**
   * Send event reminders to users with confirmed bookings
   * Runs every hour to check for events starting within 24 hours
   */
  @Cron(CronExpression.EVERY_HOUR)
  async sendEventReminders() {
    const now = new Date();
    const reminderWindowStart = new Date(now.getTime() + 23 * 60 * 60 * 1000); // 23 hours from now
    const reminderWindowEnd = new Date(now.getTime() + 24 * 60 * 60 * 1000);   // 24 hours from now

    try {
      // Find events starting within the next 24 hours
      const upcomingEvents = await this.prisma.event.findMany({
        where: {
          startTime: {
            gte: reminderWindowStart,
            lte: reminderWindowEnd,
          },
          status: 'PUBLISHED',
        },
        include: {
          bookings: {
            where: {
              status: 'CONFIRMED',
            },
            include: {
              user: {
                select: {
                  id: true,
                },
              },
            },
          },
        },
      });

      let notificationsSent = 0;

      for (const event of upcomingEvents) {
        for (const booking of event.bookings) {
          // Check if we already sent a reminder for this event to this user
          const existingReminder = await this.prisma.notification.findFirst({
            where: {
              userId: booking.userId,
              type: 'EVENT_REMINDER',
              metadata: {
                path: ['eventId'],
                equals: event.id,
              },
            },
          });

          if (!existingReminder) {
            await this.create({
              userId: booking.userId,
              type: 'EVENT_REMINDER',
              title: 'Event Starting Soon',
              message: `"${event.title}" is starting in less than 24 hours (${new Date(event.startTime).toLocaleString()}). Don't forget to attend!`,
              metadata: {
                kind: 'EVENT_REMINDER',
                eventId: event.id,
                eventTitle: event.title,
                eventStartTime: event.startTime,
                bookingId: booking.id,
              },
            });
            notificationsSent++;
          }
        }
      }

      if (notificationsSent > 0) {
        this.logger.log(`Sent ${notificationsSent} event reminder notifications`);
      }
    } catch (error) {
      this.logger.error('Failed to send event reminders', error instanceof Error ? error.stack : undefined);
    }
  }
}
