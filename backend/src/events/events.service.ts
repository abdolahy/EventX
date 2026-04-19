import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) { }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  private async findEventOrThrow(id: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: {
        tags: true,
        organizer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            organizationProfile: { select: { id: true } },
          },
        },
      },
    });
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  private async canViewPrivateEvent(
    event: { organizerId: string; organizer: { organizationProfile: { id: string } | null } },
    viewer?: { id: string; role?: string },
  ): Promise<boolean> {
    if (!viewer) return false;
    if (viewer.role === 'SUPER_ADMIN') return true;
    if (event.organizerId === viewer.id) return true;

    const orgId = event.organizer.organizationProfile?.id;
    if (!orgId) return false;

    const membership = await this.prisma.organizationMembership.findFirst({
      where: {
        organizationId: orgId,
        userId: viewer.id,
        status: 'APPROVED',
      },
      select: { id: true },
    });
    return Boolean(membership);
  }

  // ─── Create ───────────────────────────────────────────────────────────────

  async create(dto: CreateEventDto) {
    // Verify the organizer exists
    const organizer = await this.prisma.user.findUnique({
      where: { id: dto.organizerId },
      include: {
        organizationProfile: true,
      },
    });
    if (!organizer || !organizer.isOrganizer) {
      throw new NotFoundException('Organizer not found or user is not an organizer');
    }

    // Organizations are auto-approved on creation, no approval check needed

    // Validate endTime is not in the past
    if (dto.endTime) {
      const endTime = new Date(dto.endTime);
      const now = new Date();
      if (endTime < now) {
        throw new BadRequestException('Event end time cannot be in the past');
      }
    }

    const { tags, ...eventData } = dto;

    return this.prisma.event.create({
      data: {
        title: eventData.title,
        description: eventData.description,
        type: eventData.type,
        status: 'PUBLISHED',
        startTime: new Date(eventData.startTime),
        endTime: eventData.endTime ? new Date(eventData.endTime) : null,
        locationType: eventData.locationType,
        location: eventData.location,
        capacity: eventData.capacity ?? null,
        remainingCapacity: eventData.capacity ?? null,
        organizerId: eventData.organizerId,
        tags: tags?.length
          ? { create: tags.map((tag) => ({ tag })) }
          : undefined,
      },
      include: {
        tags: true,
        organizer: { select: { id: true, firstName: true, lastName: true, username: true } },
      },
    });
  }

  // ─── Read ─────────────────────────────────────────────────────────────────

  async findAll(query: {
    tag?: string;
    type?: string;
    page?: number;
    limit?: number;
    userId?: string;
    userRole?: string;
  }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    // Restrict private events at the DB level so pagination + totals stay correct.
    const where: any = {
      status: 'PUBLISHED',
      AND: [await this.buildVisibilityClause(query.userId, query.userRole)],
    };
    if (query.type) where.type = query.type;
    if (query.tag) where.tags = { some: { tag: query.tag } };

    const [events, total] = await this.prisma.$transaction([
      this.prisma.event.findMany({
        where,
        skip,
        take: limit,
        orderBy: { startTime: 'asc' },
        include: {
          tags: true,
          organizer: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              organizationProfile: { select: { id: true } },
            },
          },
        },
      }),
      this.prisma.event.count({ where }),
    ]);

    return {
      data: events,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  /**
   * Prisma `where` fragment restricting private events to those the viewer can
   * see: public to everyone; private only if viewer is SUPER_ADMIN, the
   * organizer, or an APPROVED member of the organizer's organization.
   */
  private async buildVisibilityClause(userId?: string, userRole?: string) {
    if (userRole === 'SUPER_ADMIN') return {};

    if (!userId) return { type: 'PUBLIC' as const };

    const memberships = await this.prisma.organizationMembership.findMany({
      where: { userId, status: 'APPROVED' },
      select: { organizationId: true },
    });
    const memberOrgIds = memberships.map((m) => m.organizationId);

    return {
      OR: [
        { type: 'PUBLIC' as const },
        { organizerId: userId },
        {
          type: 'PRIVATE' as const,
          organizer: {
            organizationProfile: { id: { in: memberOrgIds } },
          },
        },
      ],
    };
  }

  async findAllTags() {
    const tags = await this.prisma.eventTag.groupBy({
      by: ['tag'],
      _count: { tag: true },
      orderBy: { _count: { tag: 'desc' } },
    });

    return {
      data: tags.map((t) => ({ tag: t.tag, count: t._count.tag })),
    };
  }

  async findAllDebug() {
    const events = await this.prisma.event.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        tags: true,
        organizer: { select: { id: true, firstName: true, lastName: true, username: true } },
      },
    });
    return { data: events, meta: { total: events.length } };
  }

  async findPublishedByOrganizer(
    organizerId: string,
    viewer?: { id: string; role?: string },
  ) {
    const organizer = await this.prisma.user.findUnique({
      where: { id: organizerId },
      select: { id: true },
    });

    if (!organizer) {
      throw new NotFoundException('Organizer not found');
    }

    const events = await this.prisma.event.findMany({
      where: {
        organizerId,
        status: 'PUBLISHED',
        AND: [await this.buildVisibilityClause(viewer?.id, viewer?.role)],
      },
      orderBy: { startTime: 'asc' },
      include: {
        tags: true,
        organizer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            organizationProfile: { select: { id: true } },
          },
        },
      },
    });

    return {
      data: events,
      meta: {
        total: events.length,
        organizerId,
      },
    };
  }

  async findOne(id: string, viewer?: { id: string; role?: string }) {
    const event = await this.findEventOrThrow(id);

    if (event.type === 'PRIVATE' && !(await this.canViewPrivateEvent(event, viewer))) {
      // Hide existence of private events from non-members.
      throw new NotFoundException('Event not found');
    }

    return event;
  }

  // ─── Update ───────────────────────────────────────────────────────────────

  async update(id: string, dto: UpdateEventDto) {
    await this.findEventOrThrow(id);

    // Validate endTime is not in the past
    if (dto.endTime !== undefined) {
      const endTime = new Date(dto.endTime);
      const now = new Date();
      if (endTime < now) {
        throw new BadRequestException('Event end time cannot be in the past');
      }
    }

    const { tags, ...fields } = dto;

    const data: any = {};
    if (fields.title !== undefined) data.title = fields.title;
    if (fields.description !== undefined) data.description = fields.description;
    if (fields.type !== undefined) data.type = fields.type;
    if (fields.startTime !== undefined) data.startTime = new Date(fields.startTime);
    if (fields.endTime !== undefined) data.endTime = new Date(fields.endTime);
    if (fields.locationType !== undefined) data.locationType = fields.locationType;
    if (fields.location !== undefined) data.location = fields.location;
    if (fields.capacity !== undefined) {
      data.capacity = fields.capacity;
      // Keep remainingCapacity in sync when capacity changes on a draft/published event
      data.remainingCapacity = fields.capacity;
    }

    // Replace tags when provided — delete existing and re-create
    if (tags !== undefined) {
      data.tags = {
        deleteMany: {},
        create: tags.map((tag) => ({ tag })),
      };
    }

    return this.prisma.event.update({
      where: { id },
      data,
      include: {
        tags: true,
        organizer: { select: { id: true, firstName: true, lastName: true, username: true } },
      },
    });
  }

  // ─── Publish ──────────────────────────────────────────────────────────────

  async publish(id: string) {
    const event = await this.findEventOrThrow(id);

    if (event.status === 'PUBLISHED') {
      throw new BadRequestException('Event is already published');
    }
    if (event.status === 'CANCELLED') {
      throw new BadRequestException('Cannot publish a cancelled event');
    }

    return this.prisma.event.update({
      where: { id },
      data: { status: 'PUBLISHED' },
      include: {
        tags: true,
        organizer: { select: { id: true, firstName: true, lastName: true, username: true } },
      },
    });
  }

  // ─── Cancel ───────────────────────────────────────────────────────────────

  async cancel(id: string) {
    const event = await this.findEventOrThrow(id);

    if (event.status === 'CANCELLED') {
      throw new BadRequestException('Event is already cancelled');
    }

    // Cancel the event and update all bookings in a transaction
    const cancelled = await this.prisma.$transaction(async (tx) => {
      // Update event status
      const updatedEvent = await tx.event.update({
        where: { id },
        data: { status: 'CANCELLED' },
        include: {
          tags: true,
          organizer: { select: { id: true, firstName: true, lastName: true, username: true } },
        },
      });

      // Update all confirmed/pending bookings to CANCELLED
      await tx.booking.updateMany({
        where: {
          eventId: id,
          status: { in: ['CONFIRMED', 'PENDING'] },
        },
        data: { status: 'CANCELLED' },
      });

      return updatedEvent;
    });

    // Notify all users with confirmed bookings that the event is cancelled
    try {
      const confirmedBookings = await this.prisma.booking.findMany({
        where: {
          eventId: id,
          status: { in: ['CONFIRMED', 'PENDING'] },
        },
        select: { userId: true, id: true },
      });

      for (const booking of confirmedBookings) {
        await this.notificationsService.create({
          userId: booking.userId,
          type: 'EVENT_CANCELLED',
          title: 'Event Cancelled',
          message: `The event "${event.title}" has been cancelled.`,
          metadata: {
            kind: 'EVENT_CANCELLED',
            eventId: id,
            eventTitle: event.title,
            bookingId: booking.id,
          },
        });
      }

      if (confirmedBookings.length > 0) {
        this.logger.log(
          `Sent EVENT_CANCELLED notifications to ${confirmedBookings.length} users for event "${event.title}"`,
        );
      }
    } catch (err) {
      this.logger.warn(`Failed to send event cancellation notifications: ${err}`);
    }

    return cancelled;
  }

  // ─── Admin Cancel (with organizer notification) ───────────────────────────

  async adminCancel(id: string, adminUsername?: string) {
    const event = await this.findEventOrThrow(id);

    if (event.status === 'CANCELLED') {
      throw new BadRequestException('Event is already cancelled');
    }

    // Cancel the event and update all bookings in a transaction
    const cancelled = await this.prisma.$transaction(async (tx) => {
      // Update event status
      const updatedEvent = await tx.event.update({
        where: { id },
        data: { status: 'CANCELLED' },
        include: {
          tags: true,
          organizer: { select: { id: true, firstName: true, lastName: true, username: true } },
        },
      });

      // Update all confirmed/pending bookings to CANCELLED
      await tx.booking.updateMany({
        where: {
          eventId: id,
          status: { in: ['CONFIRMED', 'PENDING'] },
        },
        data: { status: 'CANCELLED' },
      });

      return updatedEvent;
    });

    // Notify the organizer that their event was cancelled by admin
    try {
      await this.notificationsService.create({
        userId: event.organizerId,
        type: 'EVENT_CANCELLED',
        title: 'Event Cancelled by Admin',
        message: adminUsername
          ? `Your event "${event.title}" has been cancelled by admin ${adminUsername}.`
          : `Your event "${event.title}" has been cancelled by an admin.`,
        metadata: {
          kind: 'EVENT_CANCELLED_BY_ADMIN',
          eventId: id,
          eventTitle: event.title,
          cancelledBy: 'SUPER_ADMIN',
        },
      });
      this.logger.log(
        `Sent admin cancellation notification to organizer ${event.organizerId} for event "${event.title}"`,
      );
    } catch (err) {
      this.logger.warn(`Failed to send organizer cancellation notification: ${err}`);
    }

    // Notify all users with confirmed bookings that the event is cancelled
    try {
      const confirmedBookings = await this.prisma.booking.findMany({
        where: {
          eventId: id,
          status: { in: ['CONFIRMED', 'PENDING'] },
        },
        select: { userId: true, id: true },
      });

      for (const booking of confirmedBookings) {
        await this.notificationsService.create({
          userId: booking.userId,
          type: 'EVENT_CANCELLED',
          title: 'Event Cancelled',
          message: `The event "${event.title}" has been cancelled.`,
          metadata: {
            kind: 'EVENT_CANCELLED',
            eventId: id,
            eventTitle: event.title,
            bookingId: booking.id,
          },
        });
      }

      if (confirmedBookings.length > 0) {
        this.logger.log(
          `Sent EVENT_CANCELLED notifications to ${confirmedBookings.length} users for event "${event.title}"`,
        );
      }
    } catch (err) {
      this.logger.warn(`Failed to send event cancellation notifications: ${err}`);
    }

    return cancelled;
  }

  // ─── Delete ───────────────────────────────────────────────────────────────

  async remove(id: string) {
    const event = await this.findEventOrThrow(id);

    if (event.status === 'PUBLISHED') {
      throw new BadRequestException(
        'Cannot delete a published event. Cancel it first.',
      );
    }

    await this.prisma.event.delete({ where: { id } });
    return { message: `Event "${event.title}" deleted successfully` };
  }
}
