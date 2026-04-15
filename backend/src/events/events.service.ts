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
        organizer: { select: { id: true, firstName: true, lastName: true } },
      },
    });
    if (!event) throw new NotFoundException('Event not found');
    return event;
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

    if (
      organizer.organizationProfile &&
      organizer.organizationProfile.approvalStatus !== 'APPROVED' &&
      organizer.role !== 'SUPER_ADMIN'
    ) {
      throw new BadRequestException(
        'Organization profile is not approved yet',
      );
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
        organizer: { select: { id: true, firstName: true, lastName: true } },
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
  }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: any = { status: 'PUBLISHED' };
    if (query.type) where.type = query.type;
    if (query.tag) where.tags = { some: { tag: query.tag } };

    // Fetch events with organizer info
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

    // Filter private events - only show to organization members
    let filteredEvents = events;
    if (query.userId) {
      // Get user's organization memberships
      const memberships = await this.prisma.organizationMembership.findMany({
        where: { userId: query.userId, status: 'APPROVED' },
        select: { organizationId: true },
      });
      const memberOrgIds = new Set(memberships.map((m) => m.organizationId));

      filteredEvents = events.filter((event) => {
        if (event.type === 'PUBLIC') return true;
        // For private events, check if user is member of organizer's organization
        const orgId = event.organizer.organizationProfile?.id;
        return orgId ? memberOrgIds.has(orgId) : false;
      });
    } else {
      // No user - only show public events
      filteredEvents = events.filter((event) => event.type === 'PUBLIC');
    }

    return {
      data: filteredEvents,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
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
        organizer: { select: { id: true, firstName: true, lastName: true } },
      },
    });
    return { data: events, meta: { total: events.length } };
  }

  async findPublishedByOrganizer(organizerId: string) {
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
      },
      orderBy: { startTime: 'asc' },
      include: {
        tags: true,
        organizer: { select: { id: true, firstName: true, lastName: true } },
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

  async findOne(id: string) {
    return this.findEventOrThrow(id);
  }

  // ─── Update ───────────────────────────────────────────────────────────────

  async update(id: string, dto: UpdateEventDto) {
    await this.findEventOrThrow(id);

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
        organizer: { select: { id: true, firstName: true, lastName: true } },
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
        organizer: { select: { id: true, firstName: true, lastName: true } },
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
          organizer: { select: { id: true, firstName: true, lastName: true } },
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
