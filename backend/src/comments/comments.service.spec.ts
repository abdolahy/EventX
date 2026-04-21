/// <reference types="jest" />

import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CommentsService } from './comments.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

describe('CommentsService', () => {
  let service: CommentsService;
  let prisma: any;
  let notifications: any;
  let config: any;
  let moderateSpy: jest.SpyInstance;

  const mockEvent = { id: 'event-1' };
  const mockUser = {
    id: 'user-1',
    username: 'mary',
    firstName: 'Mary',
    lastName: 'Garcia',
    isBanned: false,
    moderationScore: 100,
    moderationOffenseCount: 0,
    commentTimeoutUntil: null,
    commentBanUntil: null,
  };

  beforeEach(async () => {
    prisma = {
      event: {
        findUnique: jest.fn(),
      },
      user: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      eventComment: {
        count: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      commentVote: {
        groupBy: jest.fn(),
        findMany: jest.fn(),
        deleteMany: jest.fn(),
        upsert: jest.fn(),
        aggregate: jest.fn(),
      },
      deletedComment: {
        upsert: jest.fn(),
      },
      $transaction: jest.fn(async (callbackOrQueries: any) => {
        if (typeof callbackOrQueries === 'function') {
          return callbackOrQueries(prisma);
        }
        return callbackOrQueries;
      }),
    };

    notifications = {
      create: jest.fn().mockResolvedValue({ id: 'notif-1' }),
    };

    config = {
      get: jest.fn((key: string) => {
        if (key === 'MODERATION_SERVICE_URL') {
          return 'http://moderation:5000';
        }
        if (key === 'MODERATION_TIMEOUT_MS') {
          return '100';
        }
        return undefined;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommentsService,
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: config },
        { provide: NotificationsService, useValue: notifications },
      ],
    }).compile();

    service = module.get<CommentsService>(CommentsService);
    moderateSpy = jest
      .spyOn(service as any, 'moderateCommentContent')
      .mockResolvedValue({ flagged: false, reason: null });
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
        isDeleted: false,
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

    it('auto deletes comment and penalizes user when moderation flags content', async () => {
      prisma.event.findUnique.mockResolvedValue(mockEvent);
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.eventComment.create.mockResolvedValue({
        id: 'comment-flagged',
        eventId: 'event-1',
        userId: 'user-1',
        username: 'mary',
        content: 'bad words',
        isDeleted: false,
        parentId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      moderateSpy.mockResolvedValueOnce({
        flagged: true,
        reason: 'abusive language',
      });

      prisma.user.update.mockResolvedValue({
        id: 'user-1',
        moderationScore: 80,
        moderationOffenseCount: 1,
      });

      prisma.eventComment.update.mockResolvedValue({
        id: 'comment-flagged',
        eventId: 'event-1',
        userId: 'user-1',
        username: 'mary',
        content: 'Delete comment',
        isDeleted: true,
        parentId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await service.create({
        eventId: 'event-1',
        userId: 'user-1',
        content: 'bad words',
      });

      expect(result.content).toBe('Delete comment');
      expect(result.isDeleted).toBe(true);
      expect((result as any).moderationAction).toBe('WARNING');
      expect(prisma.user.update).toHaveBeenCalled();
      expect(prisma.deletedComment.upsert).toHaveBeenCalled();
      expect(notifications.create).toHaveBeenCalled();
    });

    it('applies a 2.5-minute timeout on the third offense', async () => {
      prisma.event.findUnique.mockResolvedValue(mockEvent);
      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        moderationOffenseCount: 2,
      });
      prisma.eventComment.create.mockResolvedValue({
        id: 'comment-timeout-3',
        eventId: 'event-1',
        userId: 'user-1',
        username: 'mary',
        content: 'bad words',
        isDeleted: false,
        parentId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      moderateSpy.mockResolvedValueOnce({
        flagged: true,
        reason: 'offensive language',
      });

      prisma.user.update.mockResolvedValue({
        id: 'user-1',
        moderationScore: 40,
        moderationOffenseCount: 3,
      });

      prisma.eventComment.update.mockResolvedValue({
        id: 'comment-timeout-3',
        eventId: 'event-1',
        userId: 'user-1',
        username: 'mary',
        content: 'Delete comment',
        isDeleted: true,
        parentId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await service.create({
        eventId: 'event-1',
        userId: 'user-1',
        content: 'bad words',
      });

      expect((result as any).moderationAction).toBe('TIMEOUT');
      const userUpdateInput = prisma.user.update.mock.calls[0][0];
      expect(userUpdateInput.data.commentTimeoutUntil).toEqual(expect.any(Date));

      const timeoutDate = userUpdateInput.data.commentTimeoutUntil as Date;
      const deltaMs = timeoutDate.getTime() - Date.now();
      expect(deltaMs).toBeGreaterThanOrEqual(120000);
      expect(deltaMs).toBeLessThanOrEqual(180000);
    });

    it('bans the account on the seventh offense', async () => {
      prisma.event.findUnique.mockResolvedValue(mockEvent);
      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        moderationOffenseCount: 6,
      });
      prisma.eventComment.create.mockResolvedValue({
        id: 'comment-ban-7',
        eventId: 'event-1',
        userId: 'user-1',
        username: 'mary',
        content: 'bad words',
        isDeleted: false,
        parentId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      moderateSpy.mockResolvedValueOnce({
        flagged: true,
        reason: 'threatening language',
      });

      prisma.user.update.mockResolvedValue({
        id: 'user-1',
        moderationScore: 20,
        moderationOffenseCount: 7,
      });

      prisma.eventComment.update.mockResolvedValue({
        id: 'comment-ban-7',
        eventId: 'event-1',
        userId: 'user-1',
        username: 'mary',
        content: 'Delete comment',
        isDeleted: true,
        parentId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await service.create({
        eventId: 'event-1',
        userId: 'user-1',
        content: 'bad words',
      });

      expect((result as any).moderationAction).toBe('SITE_BAN');
      const userUpdateInput = prisma.user.update.mock.calls[0][0];
      expect(userUpdateInput.data.isBanned).toBe(true);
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
    it('returns paginated comments with replies', async () => {
      prisma.event.findUnique.mockResolvedValue(mockEvent);
      prisma.commentVote.groupBy.mockResolvedValue([]);
      prisma.$transaction.mockResolvedValue([
        [
          {
            id: 'comment-1',
            content: 'First',
          },
        ],
        1,
          [
            {
              id: 'reply-1',
              parentId: 'comment-1',
              content: 'Reply',
            },
          ],
      ]);

      const result = await service.findByEvent('event-1', { page: 1, limit: 10 });

      expect(prisma.$transaction).toHaveBeenCalled();
      expect(result.meta.total).toBe(1);
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
      expect(result.meta.hasNextPage).toBe(false);
      expect(result.data[0].replies).toHaveLength(1);
      expect(result.data[0].voteScore).toBe(0);
      expect(result.data[0].userVote).toBe(0);
    });
  });

  describe('vote', () => {
    it('upserts an upvote and returns updated score', async () => {
      prisma.eventComment.findUnique.mockResolvedValue({
        id: 'comment-1',
        isDeleted: false,
      });
      prisma.user.findUnique.mockResolvedValue({ id: 'user-1' });
      prisma.commentVote.upsert.mockResolvedValue({});
      prisma.commentVote.aggregate.mockResolvedValue({
        _sum: { value: 4 },
      });

      const result = await service.vote('comment-1', {
        userId: 'user-1',
        value: 1,
      });

      expect(prisma.commentVote.upsert).toHaveBeenCalled();
      expect(result).toEqual({
        commentId: 'comment-1',
        userId: 'user-1',
        userVote: 1,
        voteScore: 4,
      });
    });

    it('clears vote when value is 0', async () => {
      prisma.eventComment.findUnique.mockResolvedValue({
        id: 'comment-1',
        isDeleted: false,
      });
      prisma.user.findUnique.mockResolvedValue({ id: 'user-1' });
      prisma.commentVote.deleteMany.mockResolvedValue({ count: 1 });
      prisma.commentVote.aggregate.mockResolvedValue({
        _sum: { value: 0 },
      });

      const result = await service.vote('comment-1', {
        userId: 'user-1',
        value: 0,
      });

      expect(prisma.commentVote.deleteMany).toHaveBeenCalledWith({
        where: {
          commentId: 'comment-1',
          userId: 'user-1',
        },
      });
      expect(result.voteScore).toBe(0);
      expect(result.userVote).toBe(0);
    });
  });

  describe('update', () => {
    it('edits comment content for owner', async () => {
      prisma.eventComment.findUnique.mockResolvedValue({
        id: 'comment-1',
        userId: 'user-1',
        isDeleted: false,
      });
      prisma.eventComment.update.mockResolvedValue({
        id: 'comment-1',
        content: 'Updated content',
      });

      const result = await service.update('comment-1', {
        userId: 'user-1',
        content: '  Updated content  ',
      });

      expect(prisma.eventComment.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'comment-1' },
          data: { content: 'Updated content' },
        }),
      );
      expect(moderateSpy).toHaveBeenCalledWith('Updated content');
      expect(result.content).toBe('Updated content');
    });

    it('auto deletes edited comment and penalizes user when moderation flags content', async () => {
      prisma.eventComment.findUnique.mockResolvedValue({
        id: 'comment-1',
        userId: 'user-1',
        isDeleted: false,
      });
      prisma.user.findUnique.mockResolvedValue(mockUser);
      moderateSpy.mockResolvedValueOnce({
        flagged: true,
        reason: 'abusive language',
      });

      prisma.user.update.mockResolvedValue({
        id: 'user-1',
        moderationScore: 80,
        moderationOffenseCount: 1,
      });

      prisma.eventComment.update
        .mockResolvedValueOnce({
          id: 'comment-1',
        })
        .mockResolvedValueOnce({
          id: 'comment-1',
          eventId: 'event-1',
          userId: 'user-1',
          username: 'mary',
          content: 'bad words',
          isDeleted: true,
          parentId: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        });

      const result = await service.update('comment-1', {
        userId: 'user-1',
        content: '  bad words  ',
      });

      expect(moderateSpy).toHaveBeenCalledWith('bad words');
      expect(prisma.eventComment.update).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({
          where: { id: 'comment-1' },
          data: { content: 'bad words' },
        }),
      );
      expect(prisma.deletedComment.upsert).toHaveBeenCalled();
      expect(prisma.user.update).toHaveBeenCalled();
      expect(notifications.create).toHaveBeenCalled();
      expect(result.content).toBe('Delete comment');
      expect(result.isDeleted).toBe(true);
      expect((result as any).moderationAction).toBe('WARNING');
    });

    it('throws when content is empty', async () => {
      await expect(
        service.update('comment-1', { userId: 'user-1', content: '   ' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws when user does not own comment', async () => {
      prisma.eventComment.findUnique.mockResolvedValue({
        id: 'comment-1',
        userId: 'another-user',
        isDeleted: false,
      });

      await expect(
        service.update('comment-1', { userId: 'user-1', content: 'Nope' }),
      ).rejects.toThrow(ForbiddenException);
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
      prisma.deletedComment.upsert.mockResolvedValue({ id: 'deleted-1' });

      const result = await service.remove('comment-1', 'user-1');

      expect(prisma.eventComment.update).toHaveBeenCalledWith({
        where: { id: 'comment-1' },
        data: {
          isDeleted: true,
          content: 'Delete comment',
        },
      });
      expect(prisma.deletedComment.upsert).toHaveBeenCalledWith({
        where: { commentId: 'comment-1' },
        update: expect.objectContaining({
          userId: 'user-1',
        }),
        create: {
          commentId: 'comment-1',
          userId: 'user-1',
        },
      });
      expect(result).toEqual({ message: 'Comment deleted' });
    });
  });
});
