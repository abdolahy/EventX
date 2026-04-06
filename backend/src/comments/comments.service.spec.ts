import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { PrismaService } from '../prisma/prisma.service';

describe('CommentsService', () => {
  let service: CommentsService;
  let prisma: any;

  const mockEvent = { id: 'event-1' };
  const mockUser = {
    id: 'user-1',
    username: 'mary',
    firstName: 'Mary',
    lastName: 'Garcia',
  };

  beforeEach(async () => {
    prisma = {
      event: {
        findUnique: jest.fn(),
      },
      user: {
        findUnique: jest.fn(),
      },
      eventComment: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommentsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<CommentsService>(CommentsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('creates a comment for a valid event and user', async () => {
      prisma.event.findUnique.mockResolvedValue(mockEvent);
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.eventComment.create.mockResolvedValue({
        id: 'comment-1',
        eventId: 'event-1',
        userId: 'user-1',
        username: 'mary',
        content: 'Hello world',
        parentId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await service.create({
        eventId: 'event-1',
        userId: 'user-1',
        content: '  Hello world  ',
      });

      expect(prisma.event.findUnique).toHaveBeenCalledWith({
        where: { id: 'event-1' },
        select: { id: true },
      });
      expect(prisma.user.findUnique).toHaveBeenCalled();
      expect(prisma.eventComment.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            eventId: 'event-1',
            userId: 'user-1',
            username: 'mary',
            content: 'Hello world',
          }),
        }),
      );
      expect(result.id).toBe('comment-1');
    });

    it('uses first and last name when username is missing', async () => {
      prisma.event.findUnique.mockResolvedValue(mockEvent);
      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        username: null,
      });
      prisma.eventComment.create.mockResolvedValue({ id: 'comment-2' });

      await service.create({
        eventId: 'event-1',
        userId: 'user-1',
        content: 'Name fallback',
      });

      expect(prisma.eventComment.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            username: 'Mary Garcia',
          }),
        }),
      );
    });

    it('throws when content is empty after trimming', async () => {
      prisma.event.findUnique.mockResolvedValue(mockEvent);

      await expect(
        service.create({
          eventId: 'event-1',
          userId: 'user-1',
          content: '   ',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws when event does not exist', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          eventId: 'missing-event',
          userId: 'user-1',
          content: 'Test',
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws when user does not exist', async () => {
      prisma.event.findUnique.mockResolvedValue(mockEvent);
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          eventId: 'event-1',
          userId: 'missing-user',
          content: 'Test',
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws when parent comment is invalid', async () => {
      prisma.event.findUnique.mockResolvedValue(mockEvent);
      prisma.eventComment.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          eventId: 'event-1',
          userId: 'user-1',
          content: 'Reply',
          parentId: 'bad-parent',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findByEvent', () => {
    it('returns comments for event ordered by newest first', async () => {
      prisma.event.findUnique.mockResolvedValue(mockEvent);
      prisma.eventComment.findMany.mockResolvedValue([
        { id: 'comment-1', content: 'First' },
      ]);

      const result = await service.findByEvent('event-1');

      expect(prisma.eventComment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            eventId: 'event-1',
            isDeleted: false,
            parentId: null,
          },
          orderBy: { createdAt: 'desc' },
        }),
      );
      expect(result.meta.total).toBe(1);
    });
  });

  describe('remove', () => {
    it('throws when requester userId is missing', async () => {
      await expect(service.remove('comment-1')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('throws when comment does not exist', async () => {
      prisma.eventComment.findUnique.mockResolvedValue(null);

      await expect(service.remove('comment-1', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws when user does not own comment', async () => {
      prisma.eventComment.findUnique.mockResolvedValue({
        id: 'comment-1',
        userId: 'another-user',
        isDeleted: false,
      });

      await expect(service.remove('comment-1', 'user-1')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('soft deletes the comment for owner', async () => {
      prisma.eventComment.findUnique.mockResolvedValue({
        id: 'comment-1',
        userId: 'user-1',
        isDeleted: false,
      });
      prisma.eventComment.update.mockResolvedValue({ id: 'comment-1' });

      const result = await service.remove('comment-1', 'user-1');

      expect(prisma.eventComment.update).toHaveBeenCalledWith({
        where: { id: 'comment-1' },
        data: {
          isDeleted: true,
          content: '[deleted]',
        },
      });
      expect(result).toEqual({ message: 'Comment deleted' });
    });
  });
});
