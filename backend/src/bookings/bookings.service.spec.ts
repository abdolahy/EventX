import { Test, TestingModule } from '@nestjs/testing';
import {
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { Prisma } from '@prisma/client';

describe('BookingsService', () => {
  let service: BookingsService;
  let prisma: any;
  let notifications: any;

  const mockEvent = {
    id: 'event-uuid-1',
    title: 'Tech Meetup',
    status: 'PUBLISHED',
    capacity: 100,
    remainingCapacity: 50,
    startTime: new Date(),
  };

  const mockBooking = {
    id: 'booking-uuid-1',
    eventId: 'event-uuid-1',
    userId: 'user-uuid-1',
    status: 'PENDING',
    createdAt: new Date(),
    updatedAt: new Date(),
    event: {
      id: 'event-uuid-1',
      title: 'Tech Meetup',
      startTime: new Date(),
      capacity: 100,
      remainingCapacity: 49,
    },
    user: {
      id: 'user-uuid-1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
    },
  };

  beforeEach(async () => {
    prisma = {
      event: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      booking: {
        create: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        update: jest.fn(),
      },
      $transaction: jest.fn(),
    };

    notifications = {
      create: jest.fn().mockResolvedValue({}),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        { provide: PrismaService, useValue: prisma },
        { provide: NotificationsService, useValue: notifications },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  afterEach(() => jest.clearAllMocks());

  // ─── book ───────────────────────────────────────────────────
  describe('book', () => {
    it('should create a booking for a published event', async () => {
      prisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          event: {
            findUnique: jest.fn().mockResolvedValue(mockEvent),
            update: jest.fn().mockResolvedValue(mockEvent),
          },
          booking: {
            create: jest.fn().mockResolvedValue(mockBooking),
          },
        };
        return cb(tx);
      });

      const result = await service.book('event-uuid-1', 'user-uuid-1');

      expect(result).toEqual(mockBooking);
    });

    it('should throw NotFoundException if event does not exist', async () => {
      prisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          event: { findUnique: jest.fn().mockResolvedValue(null) },
        };
        return cb(tx);
      });

      await expect(service.book('nonexistent', 'user-uuid-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException if event is not PUBLISHED', async () => {
      prisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          event: {
            findUnique: jest.fn().mockResolvedValue({ ...mockEvent, status: 'DRAFT' }),
          },
        };
        return cb(tx);
      });

      await expect(service.book('event-uuid-1', 'user-uuid-1')).rejects.toThrow(
        'Can only book published events',
      );
    });

    it('should throw BadRequestException if event is full', async () => {
      prisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          event: {
            findUnique: jest.fn().mockResolvedValue({
              ...mockEvent,
              remainingCapacity: 0,
            }),
          },
        };
        return cb(tx);
      });

      await expect(service.book('event-uuid-1', 'user-uuid-1')).rejects.toThrow(
        'Event is full',
      );
    });

    it('should decrement remaining capacity for capacity-limited events', async () => {
      const mockUpdate = jest.fn().mockResolvedValue(mockEvent);
      prisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          event: {
            findUnique: jest.fn().mockResolvedValue(mockEvent),
            update: mockUpdate,
          },
          booking: {
            create: jest.fn().mockResolvedValue(mockBooking),
          },
        };
        return cb(tx);
      });

      await service.book('event-uuid-1', 'user-uuid-1');

      expect(mockUpdate).toHaveBeenCalledWith({
        where: { id: 'event-uuid-1' },
        data: { remainingCapacity: { decrement: 1 } },
      });
    });

    it('should not decrement capacity for unlimited events', async () => {
      const mockUpdate = jest.fn();
      prisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          event: {
            findUnique: jest.fn().mockResolvedValue({
              ...mockEvent,
              capacity: null,
              remainingCapacity: null,
            }),
            update: mockUpdate,
          },
          booking: {
            create: jest.fn().mockResolvedValue(mockBooking),
          },
        };
        return cb(tx);
      });

      await service.book('event-uuid-1', 'user-uuid-1');

      expect(mockUpdate).not.toHaveBeenCalled();
    });

    it('should throw ConflictException for duplicate booking', async () => {
      const prismaError = new Prisma.PrismaClientKnownRequestError('Unique constraint', {
        code: 'P2002',
        clientVersion: '6.3.0',
      });
      prisma.$transaction.mockRejectedValue(prismaError);

      await expect(service.book('event-uuid-1', 'user-uuid-1')).rejects.toThrow(
        ConflictException,
      );
    });

    it('should rethrow non-P2002 Prisma errors', async () => {
      prisma.$transaction.mockRejectedValue(new Error('Database down'));

      await expect(service.book('event-uuid-1', 'user-uuid-1')).rejects.toThrow(
        'Database down',
      );
    });
  });

  // ─── confirm ───────────────────────────────────────────────
  describe('confirm', () => {
    it('should confirm a PENDING booking', async () => {
      prisma.booking.findUnique.mockResolvedValue(mockBooking);
      prisma.booking.update.mockResolvedValue({ ...mockBooking, status: 'CONFIRMED' });

      const result = await service.confirm('booking-uuid-1');

      expect(prisma.booking.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'booking-uuid-1' },
          data: { status: 'CONFIRMED' },
        }),
      );
      expect(result.status).toBe('CONFIRMED');
      expect(notifications.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-uuid-1',
          type: 'BOOKING_CONFIRMED',
        }),
      );
    });

    it('should throw BadRequestException if booking is not PENDING', async () => {
      prisma.booking.findUnique.mockResolvedValue({ ...mockBooking, status: 'CONFIRMED' });

      await expect(service.confirm('booking-uuid-1')).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException if booking not found', async () => {
      prisma.booking.findUnique.mockResolvedValue(null);

      await expect(service.confirm('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  // ─── cancel ────────────────────────────────────────────────
  describe('cancel', () => {
    it('should cancel a booking and restore capacity', async () => {
      prisma.booking.findUnique.mockResolvedValue(mockBooking);
      prisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          event: {
            findUnique: jest.fn().mockResolvedValue(mockEvent),
            update: jest.fn().mockResolvedValue(mockEvent),
          },
          booking: {
            update: jest.fn().mockResolvedValue({ ...mockBooking, status: 'CANCELLED' }),
          },
        };
        return cb(tx);
      });

      const result = await service.cancel('booking-uuid-1');

      expect(result.status).toBe('CANCELLED');
      expect(notifications.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-uuid-1',
          type: 'BOOKING_CANCELLED',
        }),
      );
    });

    it('should throw BadRequestException if booking already cancelled', async () => {
      prisma.booking.findUnique.mockResolvedValue({ ...mockBooking, status: 'CANCELLED' });

      await expect(service.cancel('booking-uuid-1')).rejects.toThrow(
        'Booking is already cancelled',
      );
    });

    it('should throw NotFoundException if booking not found', async () => {
      prisma.booking.findUnique.mockResolvedValue(null);

      await expect(service.cancel('nonexistent')).rejects.toThrow(NotFoundException);
    });

    it('should not increment capacity for unlimited events during cancel', async () => {
      prisma.booking.findUnique.mockResolvedValue(mockBooking);
      const mockEventUpdate = jest.fn();
      prisma.$transaction.mockImplementation(async (cb: any) => {
        const tx = {
          event: {
            findUnique: jest.fn().mockResolvedValue({
              ...mockEvent,
              capacity: null,
            }),
            update: mockEventUpdate,
          },
          booking: {
            update: jest.fn().mockResolvedValue({ ...mockBooking, status: 'CANCELLED' }),
          },
        };
        return cb(tx);
      });

      await service.cancel('booking-uuid-1');

      expect(mockEventUpdate).not.toHaveBeenCalled();
    });
  });

  // ─── findByEvent ───────────────────────────────────────────
  describe('findByEvent', () => {
    it('should return bookings for an event', async () => {
      prisma.event.findUnique.mockResolvedValue(mockEvent);
      prisma.booking.findMany.mockResolvedValue([mockBooking]);

      const result = await service.findByEvent('event-uuid-1');

      expect(result.data).toEqual([mockBooking]);
      expect(result.meta.total).toBe(1);
      expect(result.meta.eventId).toBe('event-uuid-1');
    });

    it('should throw NotFoundException if event not found', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(service.findByEvent('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  // ─── findByUser ────────────────────────────────────────────
  describe('findByUser', () => {
    it('should return bookings for a user', async () => {
      prisma.booking.findMany.mockResolvedValue([mockBooking]);

      const result = await service.findByUser('user-uuid-1');

      expect(result.data).toEqual([mockBooking]);
      expect(result.meta.userId).toBe('user-uuid-1');
    });

    it('should return empty list when no bookings', async () => {
      prisma.booking.findMany.mockResolvedValue([]);

      const result = await service.findByUser('user-uuid-1');

      expect(result.data).toEqual([]);
      expect(result.meta.total).toBe(0);
    });
  });

  // ─── findOne ───────────────────────────────────────────────
  describe('findOne', () => {
    it('should return a single booking', async () => {
      prisma.booking.findUnique.mockResolvedValue(mockBooking);

      const result = await service.findOne('booking-uuid-1');

      expect(result).toEqual(mockBooking);
    });

    it('should throw NotFoundException if booking not found', async () => {
      prisma.booking.findUnique.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });
});
