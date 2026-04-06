import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ListCommentsQueryDto } from './dto/list-comments-query.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { VoteCommentDto } from './dto/vote-comment.dto';

const DELETED_COMMENT_PLACEHOLDER = 'Delete comment';
const MODERATION_BASE_URL_DEFAULT = 'http://moderation:5000';
const MODERATION_TIMEOUT_MS_DEFAULT = 2500;
const MODERATION_SCORE_PENALTY = 20;
const SITE_BAN_OFFENSE_THRESHOLD = 5;
const COMMENT_BAN_DURATION_DAYS = 30;

const commentSelect = {
  id: true,
  eventId: true,
  userId: true,
  username: true,
  content: true,
  isDeleted: true,
  parentId: true,
  createdAt: true,
  updatedAt: true,
} as const;

export interface SelectedComment {
  id: string;
  eventId: string;
  userId: string | null;
  username: string;
  content: string;
  isDeleted: boolean;
  parentId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

type ModerationUser = {
  id: string;
  username: string | null;
  firstName: string;
  lastName: string;
  isBanned: boolean;
  moderationScore: number;
  moderationOffenseCount: number;
  commentTimeoutUntil: Date | null;
  commentBanUntil: Date | null;
};

type ModerationAction = 'WARNING' | 'TIMEOUT' | 'COMMENT_BAN' | 'SITE_BAN';

type ModerationDecision = {
  action: ModerationAction;
  reason: string;
  timeoutUntil?: Date;
  commentBanUntil?: Date;
};

export type CommentTreeNode = SelectedComment & {
  voteScore: number;
  userVote: number;
  replies: CommentTreeNode[];
};

@Injectable()
export class CommentsService {
  private readonly logger = new Logger(CommentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(dto: CreateCommentDto) {
    await this.ensureEventExists(dto.eventId);

    const content = dto.content.trim();
    if (!content) {
      throw new BadRequestException('Comment content cannot be empty');
    }

    if (dto.parentId) {
      const parent = await this.prisma.eventComment.findUnique({
        where: { id: dto.parentId },
        select: { id: true, eventId: true, isDeleted: true },
      });

      if (!parent || parent.isDeleted || parent.eventId !== dto.eventId) {
        throw new BadRequestException('Parent comment is invalid');
      }
    }

    const user = await this.prisma.user.findUnique({
      where: { id: dto.userId },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        isBanned: true,
        moderationScore: true,
        moderationOffenseCount: true,
        commentTimeoutUntil: true,
        commentBanUntil: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    this.ensureUserCanComment(user);

    const username = user.username?.trim() || `${user.firstName} ${user.lastName}`.trim();

    const created = await this.prisma.eventComment.create({
      data: {
        eventId: dto.eventId,
        userId: user.id,
        username,
        content,
        parentId: dto.parentId ?? null,
      },
      select: commentSelect,
    });

    const moderation = await this.moderateCommentContent(content);
    if (moderation.flagged) {
      const flaggedResult = await this.handleFlaggedComment(
        created.id,
        user.id,
        moderation.reason,
      );

      return {
        ...flaggedResult.deletedComment,
        voteScore: 0,
        userVote: 0,
        moderationAction: flaggedResult.decision.action,
        moderationReason: moderation.reason,
      };
    }

    return {
      ...created,
      voteScore: 0,
      userVote: 0,
    };
  }

  async findByEvent(eventId: string, query: ListCommentsQueryDto) {
    await this.ensureEventExists(eventId);

    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [rootComments, total, allReplies]: [
      SelectedComment[],
      number,
      SelectedComment[],
    ] = await this.prisma.$transaction([
      this.prisma.eventComment.findMany({
        where: {
          eventId,
          parentId: null,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: commentSelect,
      }),
      this.prisma.eventComment.count({
        where: {
          eventId,
          parentId: null,
        },
      }),
      this.prisma.eventComment.findMany({
        where: {
          eventId,
          parentId: { not: null },
        },
        orderBy: { createdAt: 'asc' },
        select: commentSelect,
      }),
    ]);

    const repliesByParent = new Map<string, SelectedComment[]>();
    for (const reply of allReplies) {
      if (!reply.parentId) continue;
      const siblings = repliesByParent.get(reply.parentId) ?? [];
      siblings.push(reply);
      repliesByParent.set(reply.parentId, siblings);
    }

    const allCommentIds = [...rootComments, ...allReplies].map(
      (comment) => comment.id,
    );

    const voteScoreByComment = new Map<string, number>();
    if (allCommentIds.length > 0) {
      const voteSums = await this.prisma.commentVote.groupBy({
        by: ['commentId'],
        where: {
          commentId: { in: allCommentIds },
        },
        _sum: {
          value: true,
        },
      });

      for (const voteSum of voteSums) {
        voteScoreByComment.set(voteSum.commentId, voteSum._sum.value ?? 0);
      }
    }

    const userVoteByComment = new Map<string, number>();
    if (query.userId && allCommentIds.length > 0) {
      const viewerVotes = await this.prisma.commentVote.findMany({
        where: {
          commentId: { in: allCommentIds },
          userId: query.userId,
        },
        select: {
          commentId: true,
          value: true,
        },
      });

      for (const vote of viewerVotes) {
        userVoteByComment.set(vote.commentId, vote.value);
      }
    }

    const buildTree = (comment: SelectedComment): CommentTreeNode => {
      const replies = (repliesByParent.get(comment.id) ?? []).map((child) =>
        buildTree(child),
      );

      return {
        ...comment,
        voteScore: voteScoreByComment.get(comment.id) ?? 0,
        userVote: userVoteByComment.get(comment.id) ?? 0,
        replies,
      };
    };

    const comments = rootComments.map((comment) => buildTree(comment));

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
      data: comments,
      meta: {
        total,
        eventId,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
      },
    };
  }

  async update(commentId: string, dto: UpdateCommentDto) {
    const content = dto.content.trim();
    if (!content) {
      throw new BadRequestException('Comment content cannot be empty');
    }

    const comment = await this.prisma.eventComment.findUnique({
      where: { id: commentId },
      select: { id: true, userId: true, isDeleted: true },
    });

    if (!comment || comment.isDeleted) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== dto.userId) {
      throw new ForbiddenException('You can only edit your own comments');
    }

    return this.prisma.eventComment.update({
      where: { id: commentId },
      data: { content },
      select: commentSelect,
    });
  }

  async vote(commentId: string, dto: VoteCommentDto) {
    const comment = await this.prisma.eventComment.findUnique({
      where: { id: commentId },
      select: { id: true, isDeleted: true },
    });

    if (!comment || comment.isDeleted) {
      throw new NotFoundException('Comment not found');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: dto.userId },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dto.value === 0) {
      await this.prisma.commentVote.deleteMany({
        where: {
          commentId,
          userId: dto.userId,
        },
      });
    } else {
      await this.prisma.commentVote.upsert({
        where: {
          commentId_userId: {
            commentId,
            userId: dto.userId,
          },
        },
        create: {
          commentId,
          userId: dto.userId,
          value: dto.value,
        },
        update: {
          value: dto.value,
        },
      });
    }

    const aggregate = await this.prisma.commentVote.aggregate({
      where: { commentId },
      _sum: {
        value: true,
      },
    });

    return {
      commentId,
      userId: dto.userId,
      userVote: dto.value,
      voteScore: aggregate._sum.value ?? 0,
    };
  }

  async remove(commentId: string, requesterUserId?: string) {
    if (!requesterUserId) {
      throw new BadRequestException('userId query parameter is required');
    }

    const comment = await this.prisma.eventComment.findUnique({
      where: { id: commentId },
      select: { id: true, userId: true, isDeleted: true },
    });

    if (!comment || comment.isDeleted) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== requesterUserId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await this.prisma.eventComment.update({
      where: { id: commentId },
      data: {
        isDeleted: true,
        content: DELETED_COMMENT_PLACEHOLDER,
      },
    });

    return { message: 'Comment deleted' };
  }

  private async ensureEventExists(eventId: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      select: { id: true },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }
  }

  private ensureUserCanComment(user: ModerationUser) {
    const now = new Date();

    if (user.isBanned) {
      throw new ForbiddenException('Your account is banned from the platform');
    }

    if (user.commentBanUntil && user.commentBanUntil > now) {
      throw new ForbiddenException(
        `You are banned from commenting until ${user.commentBanUntil.toISOString()}`,
      );
    }

    if (user.commentTimeoutUntil && user.commentTimeoutUntil > now) {
      throw new ForbiddenException(
        `You are timed out from commenting until ${user.commentTimeoutUntil.toISOString()}`,
      );
    }
  }

  private async moderateCommentContent(content: string): Promise<{
    flagged: boolean;
    reason: string | null;
  }> {
    const configuredBaseUrl =
      this.configService.get<string>('MODERATION_API_URL')?.trim() ||
      MODERATION_BASE_URL_DEFAULT;
    const baseUrl = configuredBaseUrl.replace(/\/$/, '');

    const timeoutCandidate = Number(
      this.configService.get<string>('MODERATION_TIMEOUT_MS') ??
        String(MODERATION_TIMEOUT_MS_DEFAULT),
    );
    const timeoutMs =
      Number.isFinite(timeoutCandidate) && timeoutCandidate > 0
        ? timeoutCandidate
        : MODERATION_TIMEOUT_MS_DEFAULT;

    const endpoints = ['/api/moderate', '/moderate'];
    for (const endpoint of endpoints) {
      const moderated = await this.tryModerationEndpoint(
        `${baseUrl}${endpoint}`,
        content,
        timeoutMs,
      );

      if (moderated) {
        return moderated;
      }
    }

    return {
      flagged: false,
      reason: null,
    };
  }

  private async tryModerationEndpoint(
    url: string,
    content: string,
    timeoutMs: number,
  ): Promise<{ flagged: boolean; reason: string | null } | null> {
    const abortController = new AbortController();
    const timeout = setTimeout(() => abortController.abort(), timeoutMs);

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: content }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        return null;
      }

      const payload = (await response.json().catch(() => null)) as
        | Record<string, unknown>
        | null;
      if (!payload) {
        return null;
      }

      if (typeof payload.flagged === 'boolean') {
        return {
          flagged: payload.flagged,
          reason: typeof payload.reason === 'string' ? payload.reason : null,
        };
      }

      if (typeof payload.result === 'string') {
        const normalized = payload.result.toLowerCase();
        if (normalized === 'ok' || normalized === 'ko') {
          const reasonCandidate =
            typeof payload.reason === 'string'
              ? payload.reason
              : typeof payload.explanation === 'string'
                ? payload.explanation
                : null;

          return {
            flagged: normalized === 'ko',
            reason: reasonCandidate,
          };
        }
      }

      return null;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        this.logger.warn(`Moderation timeout at ${url}`);
      } else {
        const message = error instanceof Error ? error.message : String(error);
        this.logger.warn(`Moderation call failed at ${url}: ${message}`);
      }
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  private async handleFlaggedComment(
    commentId: string,
    userId: string,
    reason: string | null,
  ) {
    const normalizedReason = reason?.trim() || 'Comment violated moderation policy';

    const result = await this.prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        const user = await tx.user.findUnique({
          where: { id: userId },
          select: {
            id: true,
            isBanned: true,
            moderationScore: true,
            moderationOffenseCount: true,
            commentTimeoutUntil: true,
            commentBanUntil: true,
          },
        });

        if (!user) {
          throw new NotFoundException('User not found');
        }

        const nextOffenseCount = user.moderationOffenseCount + 1;
        const nextScore = Math.max(0, user.moderationScore - MODERATION_SCORE_PENALTY);
        const decision = this.resolveModerationDecision(
          nextOffenseCount,
          nextScore,
          normalizedReason,
        );

        const updatedUser = await tx.user.update({
          where: { id: userId },
          data: {
            moderationOffenseCount: nextOffenseCount,
            moderationScore: nextScore,
            commentTimeoutUntil:
              decision.action === 'TIMEOUT'
                ? decision.timeoutUntil
                : decision.action === 'COMMENT_BAN' || decision.action === 'SITE_BAN'
                  ? null
                  : user.commentTimeoutUntil,
            commentBanUntil:
              decision.action === 'COMMENT_BAN'
                ? decision.commentBanUntil
                : decision.action === 'SITE_BAN'
                  ? null
                  : user.commentBanUntil,
            isBanned: decision.action === 'SITE_BAN' ? true : user.isBanned,
          },
          select: {
            id: true,
            moderationScore: true,
            moderationOffenseCount: true,
          },
        });

        const deletedComment = await tx.eventComment.update({
          where: { id: commentId },
          data: {
            isDeleted: true,
            content: DELETED_COMMENT_PLACEHOLDER,
          },
          select: commentSelect,
        });

        return {
          updatedUser,
          deletedComment,
          decision,
        };
      },
    );

    await this.notifyUserOfModerationAction(userId, result.decision);

    return result;
  }

  private resolveModerationDecision(
    offenseCount: number,
    score: number,
    reason: string,
  ): ModerationDecision {
    const now = new Date();

    if (score <= 0 || offenseCount >= SITE_BAN_OFFENSE_THRESHOLD) {
      return {
        action: 'SITE_BAN',
        reason,
      };
    }

    if (offenseCount >= 4) {
      return {
        action: 'COMMENT_BAN',
        reason,
        commentBanUntil: this.addDays(now, COMMENT_BAN_DURATION_DAYS),
      };
    }

    if (offenseCount >= 2) {
      const timeoutMinutes = offenseCount === 2 ? 30 : 24 * 60;
      return {
        action: 'TIMEOUT',
        reason,
        timeoutUntil: this.addMinutes(now, timeoutMinutes),
      };
    }

    return {
      action: 'WARNING',
      reason,
    };
  }

  private async notifyUserOfModerationAction(
    userId: string,
    decision: ModerationDecision,
  ) {
    const messageSuffix = decision.reason
      ? ` Reason: ${decision.reason}`
      : '';

    switch (decision.action) {
      case 'WARNING':
        await this.notificationsService.create({
          userId,
          type: 'GENERAL',
          title: 'Warning issued for your comment',
          message: `Your comment was removed by moderation.${messageSuffix}`,
          metadata: {
            kind: 'COMMENT_MODERATION',
            action: decision.action,
          },
        });
        break;
      case 'TIMEOUT':
        await this.notificationsService.create({
          userId,
          type: 'GENERAL',
          title: 'Comment timeout applied',
          message: `You are temporarily blocked from commenting until ${decision.timeoutUntil?.toISOString()}.${messageSuffix}`,
          metadata: {
            kind: 'COMMENT_MODERATION',
            action: decision.action,
            timeoutUntil: decision.timeoutUntil?.toISOString(),
          },
        });
        break;
      case 'COMMENT_BAN':
        await this.notificationsService.create({
          userId,
          type: 'GENERAL',
          title: 'Commenting access suspended',
          message: `You are banned from commenting until ${decision.commentBanUntil?.toISOString()}.${messageSuffix}`,
          metadata: {
            kind: 'COMMENT_MODERATION',
            action: decision.action,
            commentBanUntil: decision.commentBanUntil?.toISOString(),
          },
        });
        break;
      case 'SITE_BAN':
        await this.notificationsService.create({
          userId,
          type: 'GENERAL',
          title: 'Account banned',
          message: `Your account has been banned due to repeated moderation violations.${messageSuffix}`,
          metadata: {
            kind: 'COMMENT_MODERATION',
            action: decision.action,
          },
        });
        break;
      default:
        break;
    }
  }

  private addMinutes(date: Date, minutes: number) {
    return new Date(date.getTime() + minutes * 60 * 1000);
  }

  private addDays(date: Date, days: number) {
    return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
  }
}
