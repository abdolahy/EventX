import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { EventsService } from './events.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

describe('EventsService', () => {
  let service: EventsService;
  let prisma: any;
  let notifications: any;

  const mockOrganizer = {
    id: 'org-uuid-1',
    firstName: 'Alice',
    lastName: 'Org',
    role: 'USER',
    isOrganizer: true,
    organizationProfile: {
      id: 'org-profile-1',
      approvalStatus: 'APPROVED',
    },
  };

  const mockEvent = {
    id: 'event-uuid-1',
    title: 'Tech Meetup',
    description: 'A cool meetup',
    type: 'PUBLIC',
    startTime: new Date('2026-06-01T18:00:00Z'),
    endTime: new Date('2026-06-01T20:00:00Z'),
    locationType: 'PHYSICAL',
    location: 'Room 101',
    status: 'DRAFT',
    capacity: 100,
    remainingCapacity: 100,
    organizerId: 'org-uuid-1',
    tags: [{ id: 't1', eventId: 'event-uuid-1', tag: 'tech' }],
    organizer: { id: 'org-uuid-1', firstName: 'Alice', lastName: 'Org' },
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    prisma = {
      event: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
      user: {
        findUnique: jest.fn(),
      },
      booking: {
        findMany: jest.fn().mockResolvedValue([]),
      },
      $transaction: jest.fn(),
    };

    notifications = {
      create: jest.fn().mockResolvedValue({}),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventsService,
        { provide: PrismaService, useValue: prisma },
        { provide: NotificationsService, useValue: notifications },
      ],
    }).compile();

    service = module.get<EventsService>(EventsService);
  });

  afterEach(() => jest.clearAllMocks());

  // ─── create ─────────────────────────────────────────────────
  describe('create', () => {
    it('should create an event with tags', async () => {
      prisma.user.findUnique.mockResolvedValue(mockOrganizer);
      prisma.event.create.mockResolvedValue(mockEvent);

      const dto = {
        title: 'Tech Meetup',
        description: 'A cool meetup',
        type: 'PUBLIC',
        startTime: '2026-06-01T18:00:00Z',
        endTime: '2026-06-01T20:00:00Z',
        locationType: 'PHYSICAL',
        location: 'Room 101',
        capacity: 100,
        organizerId: 'org-uuid-1',
        tags: ['tech'],
      };

      const result = await service.create(dto as any);

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'org-uuid-1' },
        include: {
          organizationProfile: true,
        },
      });
      expect(prisma.event.create).toHaveBeenCalled();
      expect(result).toEqual(mockEvent);
    });

    it('should throw NotFoundException if organizer not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          title: 'Test',
          type: 'PUBLIC' as any,
          startTime: '2026-06-01T18:00:00Z',
          locationType: 'ONLINE' as any,
          organizerId: 'nonexistent',
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if user is not an organizer', async () => {
      prisma.user.findUnique.mockResolvedValue({ ...mockOrganizer, isOrganizer: false });

      await expect(
        service.create({
          title: 'Test',
          type: 'PUBLIC' as any,
          startTime: '2026-06-01T18:00:00Z',
          locationType: 'ONLINE' as any,
          organizerId: 'org-uuid-1',
        }),
      ).rejects.toThrow('Organizer not found or user is not an organizer');
    });

    it('should set remainingCapacity equal to capacity', async () => {
      prisma.user.findUnique.mockResolvedValue(mockOrganizer);
      prisma.event.create.mockImplementation((args: any) => {
        expect(args.data.capacity).toBe(50);
        expect(args.data.remainingCapacity).toBe(50);
        return mockEvent;
      });

      await service.create({
        title: 'Test',
        type: 'PUBLIC' as any,
        startTime: '2026-06-01T18:00:00Z',
        locationType: 'ONLINE' as any,
        organizerId: 'org-uuid-1',
        capacity: 50,
      });
    });

    it('should set capacity to null when not provided', async () => {
      prisma.user.findUnique.mockResolvedValue(mockOrganizer);
      prisma.event.create.mockImplementation((args: any) => {
        expect(args.data.capacity).toBeNull();
        expect(args.data.remainingCapacity).toBeNull();
        return mockEvent;
      });

      await service.create({
        title: 'Test',
        type: 'PUBLIC' as any,
        startTime: '2026-06-01T18:00:00Z',
        locationType: 'ONLINE' as any,
        organizerId: 'org-uuid-1',
      });
    });

    it('should throw BadRequestException when organization profile is not approved', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...mockOrganizer,
        organizationProfile: {
          id: 'org-profile-1',
          approvalStatus: 'PENDING',
        },
      });

      await expect(
        service.create({
          title: 'Pending org event',
          type: 'PUBLIC' as any,
          startTime: '2026-06-01T18:00:00Z',
          locationType: 'ONLINE' as any,
          organizerId: 'org-uuid-1',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ─── findAll ────────────────────────────────────────────────
  describe('findAll', () => {
    it('should return paginated published events', async () => {
      prisma.$transaction.mockResolvedValue([[mockEvent], 1]);

      const result = await service.findAll({});

      expect(result).toEqual({
        data: [mockEvent],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      });
    });

    it('should default to page 1 and limit 10', async () => {
      prisma.$transaction.mockResolvedValue([[], 0]);

      const result = await service.findAll({});

      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
    });

    it('should filter by tag', async () => {
      prisma.$transaction.mockResolvedValue([[], 0]);

      await service.findAll({ tag: 'tech' });

      expect(prisma.$transaction).toHaveBeenCalled();
    });

    it('should filter by type', async () => {
      prisma.$transaction.mockResolvedValue([[], 0]);

      await service.findAll({ type: 'PUBLIC' });

      expect(prisma.$transaction).toHaveBeenCalled();
    });

    it('should calculate totalPages correctly', async () => {
      prisma.$transaction.mockResolvedValue([[], 25]);

      const result = await service.findAll({ limit: 10 });

      expect(result.meta.totalPages).toBe(3);
    });
  });

  // ─── findAllDebug ──────────────────────────────────────────
  describe('findAllDebug', () => {
    it('should return all events regardless of status', async () => {
      prisma.event.findMany.mockResolvedValue([mockEvent]);

      const result = await service.findAllDebug();

      expect(result.data).toEqual([mockEvent]);
      expect(result.meta.total).toBe(1);
    });
  });

  // ─── findOne ───────────────────────────────────────────────
  describe('findOne', () => {
    it('should return event by ID', async () => {
      prisma.event.findUnique.mockResolvedValue(mockEvent);

      const result = await service.findOne('event-uuid-1');

      expect(result).toEqual(mockEvent);
    });

    it('should throw NotFoundException if event not found', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  // ─── update ────────────────────────────────────────────────
  describe('update', () => {
    it('should update event fields', async () => {
      prisma.event.findUnique.mockResolvedValue(mockEvent);
      prisma.event.update.mockResolvedValue({ ...mockEvent, title: 'Updated' });

      const result = await service.update('event-uuid-1', { title: 'Updated' });

      expect(prisma.event.update).toHaveBeenCalled();
      expect(result.title).toBe('Updated');
    });

    it('should throw NotFoundException if event not found', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(service.update('nonexistent', { title: 'X' })).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should replace tags when provided', async () => {
      prisma.event.findUnique.mockResolvedValue(mockEvent);
      prisma.event.update.mockResolvedValue(mockEvent);

      await service.update('event-uuid-1', { tags: ['music', 'art'] });

      const updateCall = prisma.event.update.mock.calls[0][0];
      expect(updateCall.data.tags).toEqual({
        deleteMany: {},
        create: [{ tag: 'music' }, { tag: 'art' }],
      });
    });

    it('should sync remainingCapacity when capacity changes', async () => {
      prisma.event.findUnique.mockResolvedValue(mockEvent);
      prisma.event.update.mockResolvedValue(mockEvent);

      await service.update('event-uuid-1', { capacity: 200 });

      const updateCall = prisma.event.update.mock.calls[0][0];
      expect(updateCall.data.capacity).toBe(200);
      expect(updateCall.data.remainingCapacity).toBe(200);
    });
  });

  // ─── publish ───────────────────────────────────────────────
  describe('publish', () => {
    it('should publish a DRAFT event', async () => {
      prisma.event.findUnique.mockResolvedValue({ ...mockEvent, status: 'DRAFT' });
      prisma.event.update.mockResolvedValue({ ...mockEvent, status: 'PUBLISHED' });

      const result = await service.publish('event-uuid-1');

      expect(prisma.event.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'event-uuid-1' },
          data: { status: 'PUBLISHED' },
        }),
      );
      expect(result.status).toBe('PUBLISHED');
    });

    it('should throw BadRequestException if event is already published', async () => {
      prisma.event.findUnique.mockResolvedValue({ ...mockEvent, status: 'PUBLISHED' });

      await expect(service.publish('event-uuid-1')).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if event is cancelled', async () => {
      prisma.event.findUnique.mockResolvedValue({ ...mockEvent, status: 'CANCELLED' });

      await expect(service.publish('event-uuid-1')).rejects.toThrow(
        'Cannot publish a cancelled event',
      );
    });

    it('should throw NotFoundException if event not found', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(service.publish('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  // ─── cancel ────────────────────────────────────────────────
  describe('cancel', () => {
    it('should cancel a PUBLISHED event and notify booked users', async () => {
      prisma.event.findUnique.mockResolvedValue({ ...mockEvent, status: 'PUBLISHED' });
      prisma.event.update.mockResolvedValue({ ...mockEvent, status: 'CANCELLED' });
      prisma.booking.findMany.mockResolvedValue([
        { userId: 'user-1', id: 'booking-1' },
        { userId: 'user-2', id: 'booking-2' },
      ]);

      const result = await service.cancel('event-uuid-1');

      expect(result.status).toBe('CANCELLED');
      expect(notifications.create).toHaveBeenCalledTimes(2);
      expect(notifications.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-1',
          type: 'EVENT_CANCELLED',
        }),
      );
      expect(notifications.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-2',
          type: 'EVENT_CANCELLED',
        }),
      );
    });

    it('should throw BadRequestException if event is already cancelled', async () => {
      prisma.event.findUnique.mockResolvedValue({ ...mockEvent, status: 'CANCELLED' });

      await expect(service.cancel('event-uuid-1')).rejects.toThrow(
        'Event is already cancelled',
      );
    });

    it('should throw NotFoundException if event not found', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(service.cancel('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  // ─── remove ────────────────────────────────────────────────
  describe('remove', () => {
    it('should delete a DRAFT event', async () => {
      prisma.event.findUnique.mockResolvedValue({ ...mockEvent, status: 'DRAFT' });
      prisma.event.delete.mockResolvedValue(mockEvent);

      const result = await service.remove('event-uuid-1');

      expect(prisma.event.delete).toHaveBeenCalledWith({ where: { id: 'event-uuid-1' } });
      expect(result.message).toContain('deleted successfully');
    });

    it('should delete a CANCELLED event', async () => {
      prisma.event.findUnique.mockResolvedValue({ ...mockEvent, status: 'CANCELLED' });
      prisma.event.delete.mockResolvedValue(mockEvent);

      const result = await service.remove('event-uuid-1');

      expect(result.message).toContain('deleted successfully');
    });

    it('should throw BadRequestException if event is PUBLISHED', async () => {
      prisma.event.findUnique.mockResolvedValue({ ...mockEvent, status: 'PUBLISHED' });

      await expect(service.remove('event-uuid-1')).rejects.toThrow(
        'Cannot delete a published event. Cancel it first.',
      );
    });

    it('should throw NotFoundException if event not found', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(service.remove('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });
});
