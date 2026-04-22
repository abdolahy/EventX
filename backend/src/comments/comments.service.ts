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
const MODERATION_TIMEOUT_MS_DEFAULT = 5000;
const MODERATION_SCORE_PENALTY = 20;
const THIRD_OFFENSE_TIMEOUT_MINUTES = 2.5;
const FOURTH_OFFENSE_TIMEOUT_MINUTES = 60;
const FIFTH_OFFENSE_TIMEOUT_MINUTES = 2 * 24 * 60;
const PERMANENT_COMMENT_BAN_YEARS = 100;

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
  user: {
    select: {
      avatarUrl: true,
      role: true,
      firstName: true,
      lastName: true,
    },
  },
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
  user?: {
    avatarUrl: string | null;
    role: string | null;
    firstName: string | null;
    lastName: string | null;
  } | null;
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
  offenseCount: number;
  timeoutUntil?: Date;
  commentBanUntil?: Date;
};

export type CommentTreeNode = SelectedComment & {
  avatarUrl: string | null;
  firstName: string | null;
  lastName: string | null;
  role: string | null;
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

  private sanitizeDeletedComment<T extends { isDeleted: boolean; content: string }>(
    comment: T,
  ): T {
    if (!comment.isDeleted) {
      return comment;
    }

    return {
      ...comment,
      content: DELETED_COMMENT_PLACEHOLDER,
    };
  }

  async create(dto: CreateCommentDto, userId: string) {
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
      where: { id: userId },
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

    const moderation = await this.moderateCommentContent(content);
    
    const username = user.username?.trim() || `${user.firstName} ${user.lastName}`.trim();

    const created = await this.prisma.eventComment.create({
      data: {
        eventId: dto.eventId,
        userId: user.id,
        username,
        content,
        parentId: dto.parentId ?? null,
        isDeleted: moderation.flagged,
      },
      select: commentSelect,
    });

    if (moderation.flagged) {
      const flaggedResult = await this.handleFlaggedComment(
        created.id,
        userId,
        moderation.reason,
      );

      return this.sanitizeDeletedComment({
        ...flaggedResult.deletedComment,
        avatarUrl: flaggedResult.deletedComment.user?.avatarUrl ?? null,
        firstName: flaggedResult.deletedComment.user?.firstName ?? null,
        lastName: flaggedResult.deletedComment.user?.lastName ?? null,
        role: flaggedResult.deletedComment.user?.role ?? null,
        voteScore: 0,
        userVote: 0,
        moderationAction: flaggedResult.decision.action,
        moderationReason: flaggedResult.decision.reason,
      });
    }

    return {
      ...created,
      avatarUrl: created.user?.avatarUrl ?? null,
      firstName: created.user?.firstName ?? null,
      lastName: created.user?.lastName ?? null,
      role: created.user?.role ?? null,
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

      const sanitizedComment = this.sanitizeDeletedComment(comment);

      return {
        ...sanitizedComment,
        avatarUrl: comment.user?.avatarUrl ?? null,
        firstName: comment.user?.firstName ?? null,
        lastName: comment.user?.lastName ?? null,
        role: comment.user?.role ?? null,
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

  async update(commentId: string, dto: UpdateCommentDto, userId: string) {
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

    if (comment.userId !== userId) {
      throw new ForbiddenException('You can only edit your own comments');
    }

    const moderation = await this.moderateCommentContent(content);

    if (moderation.flagged) {
      await this.prisma.eventComment.update({
        where: { id: commentId },
        data: { content },
      });

      const flaggedResult = await this.handleFlaggedComment(
        comment.id,
        userId,
        moderation.reason,
      );

      return this.sanitizeDeletedComment({
        ...flaggedResult.deletedComment,
        avatarUrl: flaggedResult.deletedComment.user?.avatarUrl ?? null,
        firstName: flaggedResult.deletedComment.user?.firstName ?? null,
        lastName: flaggedResult.deletedComment.user?.lastName ?? null,
        role: flaggedResult.deletedComment.user?.role ?? null,
        moderationAction: flaggedResult.decision.action,
        moderationReason: flaggedResult.decision.reason,
      });
    }

    const updated = await this.prisma.eventComment.update({
      where: { id: commentId },
      data: { content },
      select: commentSelect,
    });

    return {
      ...updated,
      avatarUrl: updated.user?.avatarUrl ?? null,
      firstName: updated.user?.firstName ?? null,
      lastName: updated.user?.lastName ?? null,
      role: updated.user?.role ?? null,
    };
  }

  async vote(commentId: string, dto: VoteCommentDto, userId: string) {
    const comment = await this.prisma.eventComment.findUnique({
      where: { id: commentId },
      select: { id: true, isDeleted: true },
    });

    if (!comment || comment.isDeleted) {
      throw new NotFoundException('Comment not found');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dto.value === 0) {
      await this.prisma.commentVote.deleteMany({
        where: {
          commentId,
          userId: userId,
        },
      });
    } else {
      await this.prisma.commentVote.upsert({
        where: {
          commentId_userId: {
            commentId,
            userId: userId,
          },
        },
        create: {
          commentId,
          userId: userId,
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
      userId: userId,
      userVote: dto.value,
      voteScore: aggregate._sum.value ?? 0,
    };
  }

  async remove(
    commentId: string,
    requesterUserId?: string,
    requesterRole?: string,
  ) {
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

    const isAdmin = requesterRole === 'SUPER_ADMIN';
    if (!isAdmin && comment.userId !== requesterUserId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    const originalAuthorId = comment.userId ?? requesterUserId;

    await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.eventComment.update({
        where: { id: commentId },
        data: {
          isDeleted: true,
        },
      });

      await tx.deletedComment.upsert({
        where: { commentId },
        update: {
          userId: originalAuthorId,
          deletedAt: new Date(),
        },
        create: {
          commentId,
          userId: originalAuthorId,
        },
      });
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
    const serviceUrl =
      this.configService.get<string>('MODERATION_SERVICE_URL')?.trim();

    if (!serviceUrl) {
      this.logger.warn(
        'MODERATION_SERVICE_URL not configured — skipping moderation, comment allowed through',
      );
      return { flagged: false, reason: null };
    }

    const timeoutCandidate = Number(
      this.configService.get<string>('MODERATION_TIMEOUT_MS') ??
        String(MODERATION_TIMEOUT_MS_DEFAULT),
    );
    const timeoutMs =
      Number.isFinite(timeoutCandidate) && timeoutCandidate > 0
        ? timeoutCandidate
        : MODERATION_TIMEOUT_MS_DEFAULT;

    try {
      this.logger.log(`Sending content to moderation service: ${serviceUrl}/api/moderate`);
      
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      const response = await fetch(`${serviceUrl}/api/moderate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: content }),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (!response.ok) {
        this.logger.warn(
          `Moderation service returned HTTP ${response.status} — skipping, comment allowed through`,
        );
        return { flagged: false, reason: null };
      }

      const data = (await response.json()) as Record<string, unknown>;
      
      this.logger.log(`Moderation verdict: flagged=${data.flagged}, reason=${data.reason}`);

      if (typeof data.flagged !== 'boolean') {
        this.logger.warn('Moderation service returned invalid payload');
        return { flagged: false, reason: null };
      }

      this.logger.log(
        `Moderation verdict: flagged=${data.flagged}, reason=${(data.reason as string) ?? 'none'}`,
      );

      return {
        flagged: data.flagged,
        reason: typeof data.reason === 'string' ? data.reason : null,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Moderation service unreachable: ${message} — comment allowed through`);
      return { flagged: false, reason: null };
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
          },
          select: commentSelect,
        });

        await tx.deletedComment.upsert({
          where: { commentId },
          update: {
            userId,
            deletedAt: new Date(),
          },
          create: {
            commentId,
            userId,
          },
        });

        return {
          updatedUser,
          deletedComment,
          decision,
        };
      },
    );

    await this.notifyUserOfModerationAction(
      userId,
      result.decision,
      result.deletedComment.id,
      result.deletedComment.eventId,
    );

    return result;
  }

  private resolveModerationDecision(
    offenseCount: number,
    reason: string,
  ): ModerationDecision {
    const now = new Date();

    if (offenseCount >= 7) {
      return {
        action: 'SITE_BAN',
        reason,
        offenseCount,
      };
    }

    if (offenseCount === 6) {
      return {
        action: 'COMMENT_BAN',
        reason,
        offenseCount,
        commentBanUntil: this.addYears(now, PERMANENT_COMMENT_BAN_YEARS),
      };
    }

    if (offenseCount === 5) {
      return {
        action: 'TIMEOUT',
        reason,
        offenseCount,
        timeoutUntil: this.addMinutes(now, FIFTH_OFFENSE_TIMEOUT_MINUTES),
      };
    }

    if (offenseCount === 4) {
      return {
        action: 'TIMEOUT',
        reason,
        offenseCount,
        timeoutUntil: this.addMinutes(now, FOURTH_OFFENSE_TIMEOUT_MINUTES),
      };
    }

    if (offenseCount === 3) {
      return {
        action: 'TIMEOUT',
        reason,
        offenseCount,
        timeoutUntil: this.addMinutes(now, THIRD_OFFENSE_TIMEOUT_MINUTES),
      };
    }

    return {
      action: 'WARNING',
      reason,
      offenseCount,
    };
  }

  private async notifyUserOfModerationAction(
    userId: string,
    decision: ModerationDecision,
    commentId: string,
    eventId: string,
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
          message: `Your comment was removed by moderation (offense #${decision.offenseCount}).${messageSuffix}`,
          metadata: {
            kind: 'COMMENT_MODERATION',
            action: decision.action,
            offenseCount: decision.offenseCount,
            commentId,
            eventId,
          },
        });
        break;
      case 'TIMEOUT':
        await this.notificationsService.create({
          userId,
          type: 'GENERAL',
          title: 'Comment timeout applied',
          message: `You are temporarily blocked from commenting until ${decision.timeoutUntil?.toISOString()} (offense #${decision.offenseCount}).${messageSuffix}`,
          metadata: {
            kind: 'COMMENT_MODERATION',
            action: decision.action,
            offenseCount: decision.offenseCount,
            timeoutUntil: decision.timeoutUntil?.toISOString(),
            commentId,
            eventId,
          },
        });
        break;
      case 'COMMENT_BAN':
        await this.notificationsService.create({
          userId,
          type: 'GENERAL',
          title: 'Commenting access suspended',
          message: `You are banned from commenting after offense #${decision.offenseCount}.${messageSuffix}`,
          metadata: {
            kind: 'COMMENT_MODERATION',
            action: decision.action,
            offenseCount: decision.offenseCount,
            commentBanUntil: decision.commentBanUntil?.toISOString(),
            commentId,
            eventId,
          },
        });
        break;
      case 'SITE_BAN':
        await this.notificationsService.create({
          userId,
          type: 'GENERAL',
          title: 'Account banned',
          message: `Your account has been banned due to repeated moderation violations (offense #${decision.offenseCount}).${messageSuffix}`,
          metadata: {
            kind: 'COMMENT_MODERATION',
            action: decision.action,
            offenseCount: decision.offenseCount,
            commentId,
            eventId,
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

  private addYears(date: Date, years: number) {
    const copied = new Date(date);
    copied.setFullYear(copied.getFullYear() + years);
    return copied;
  }
}
