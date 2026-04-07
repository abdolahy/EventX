import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { execFile } from 'node:child_process';
import { constants as fsConstants } from 'node:fs';
import { access } from 'node:fs/promises';
import * as path from 'node:path';
import { promisify } from 'node:util';
import { Prisma } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ListCommentsQueryDto } from './dto/list-comments-query.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { VoteCommentDto } from './dto/vote-comment.dto';

const DELETED_COMMENT_PLACEHOLDER = 'Delete comment';
const MODERATION_SCRIPT_PATH_DEFAULT = 'moderation/main.py';
const MODERATION_PYTHON_BIN_DEFAULT = 'python3';
const MODERATION_TIMEOUT_MS_DEFAULT = 2500;
const MODERATION_SCORE_PENALTY = 20;
const MODERATION_REVIEW_WINDOW_MINUTES = 15;
const MODERATION_REVIEW_SWEEP_INTERVAL_MS = 60 * 1000;
const THIRD_OFFENSE_TIMEOUT_MINUTES = 2.5;
const FOURTH_OFFENSE_TIMEOUT_MINUTES = 60;
const FIFTH_OFFENSE_TIMEOUT_MINUTES = 2 * 24 * 60;
const PERMANENT_COMMENT_BAN_YEARS = 100;

const execFileAsync = promisify(execFile);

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
  offenseCount: number;
  timeoutUntil?: Date;
  commentBanUntil?: Date;
};

type DeletedCommentReviewStatus =
  | 'FINALIZED'
  | 'PENDING'
  | 'APPROVED'
  | 'REVERTED'
  | 'AUTO_APPROVED';

export type CommentTreeNode = SelectedComment & {
  voteScore: number;
  userVote: number;
  replies: CommentTreeNode[];
};

@Injectable()
export class CommentsService implements OnModuleDestroy {
  private readonly logger = new Logger(CommentsService.name);
  private moderationScriptPathCache: string | null = null;
  private readonly reviewSweepInterval: NodeJS.Timeout;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly notificationsService: NotificationsService,
  ) {
    this.reviewSweepInterval = setInterval(() => {
      void this.applyOverdueModerationActions().catch((error: unknown) => {
        const message = error instanceof Error ? error.message : String(error);
        this.logger.warn(`Moderation review auto-apply sweep failed: ${message}`);
      });
    }, MODERATION_REVIEW_SWEEP_INTERVAL_MS);

    this.reviewSweepInterval.unref();
  }

  onModuleDestroy() {
    clearInterval(this.reviewSweepInterval);
  }

  async create(dto: CreateCommentDto) {
    await this.ensureEventExists(dto.eventId);
    await this.applyOverdueModerationActions(dto.userId);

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
      const flaggedResult = await this.queueFlaggedCommentForReview(
        created.id,
        user.id,
        content,
        moderation.reason,
      );

      return {
        ...flaggedResult.deletedComment,
        voteScore: 0,
        userVote: 0,
        moderationAction: 'PENDING_REVIEW',
        moderationReason: flaggedResult.moderationReason,
        moderationReviewDeadlineAt: flaggedResult.reviewDeadlineAt.toISOString(),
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
      select: { id: true, userId: true, isDeleted: true, content: true },
    });

    if (!comment || comment.isDeleted) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== requesterUserId) {
      throw new ForbiddenException('You can only delete your own comments');
    }

    await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.eventComment.update({
        where: { id: commentId },
        data: {
          isDeleted: true,
          content: DELETED_COMMENT_PLACEHOLDER,
        },
      });

      await tx.deletedComment.upsert({
        where: { commentId },
        update: {
          userId: requesterUserId,
          deletedAt: new Date(),
          originalContent: comment.content,
          moderationReason: null,
          moderationAction: null,
          reviewStatus: 'FINALIZED',
          reviewDeadlineAt: null,
          reviewedBy: null,
          reviewedAt: null,
          penaltyAppliedAt: null,
        },
        create: {
          commentId,
          userId: requesterUserId,
          originalContent: comment.content,
          reviewStatus: 'FINALIZED',
        },
      });
    });

    return { message: 'Comment deleted' };
  }

  async listDeletedCommentsForAdmin(status?: string) {
    await this.applyOverdueModerationActions();

    const normalizedStatus = this.normalizeReviewStatus(status);
    const where = normalizedStatus
      ? ({ reviewStatus: normalizedStatus } as Record<string, unknown>)
      : {};

    const deletedComments = await (this.prisma.deletedComment as any).findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            username: true,
          },
        },
        comment: {
          select: {
            ...commentSelect,
            event: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
      orderBy: {
        deletedAt: 'desc',
      },
    } as any);

    const nowMs = Date.now();
    return deletedComments.map((entry: any) => ({
      ...entry,
      reviewTimeRemainingMs:
        entry.reviewStatus === 'PENDING' && entry.reviewDeadlineAt
          ? Math.max(0, entry.reviewDeadlineAt.getTime() - nowMs)
          : 0,
    }));
  }

  async reviewDeletedComment(
    commentId: string,
    action: 'APPROVE' | 'REVERT',
    reviewer: string,
  ) {
    await this.applyOverdueModerationActions();

    if (action === 'APPROVE') {
      const approved = await this.approvePendingModeration(
        commentId,
        reviewer,
        false,
      );

      if (!approved) {
        throw new BadRequestException('Comment review is no longer pending');
      }

      return approved;
    }

    return this.revertPendingModeration(commentId, reviewer);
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
    const pythonExecutable =
      this.configService.get<string>('MODERATION_PYTHON_BIN')?.trim() ||
      MODERATION_PYTHON_BIN_DEFAULT;

    const timeoutCandidate = Number(
      this.configService.get<string>('MODERATION_TIMEOUT_MS') ??
        String(MODERATION_TIMEOUT_MS_DEFAULT),
    );
    const timeoutMs =
      Number.isFinite(timeoutCandidate) && timeoutCandidate > 0
        ? timeoutCandidate
        : MODERATION_TIMEOUT_MS_DEFAULT;

    let scriptPath: string;
    try {
      scriptPath = await this.resolveModerationScriptPath();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Moderation script is unavailable: ${message}`);
      return {
        flagged: false,
        reason: null,
      };
    }

    try {
      const { stdout, stderr } = await execFileAsync(
        pythonExecutable,
        [scriptPath, '--text', content],
        {
          timeout: timeoutMs,
          maxBuffer: 128 * 1024,
        },
      );

      const stderrOutput = String(stderr ?? '').trim();
      if (stderrOutput) {
        this.logger.warn(
          `Moderation CLI produced stderr output: ${stderrOutput}`,
        );
      }

      const parsed = this.parseModerationCliOutput(stdout);
      if (!parsed) {
        const outputPreview = String(stdout ?? '')
          .trim()
          .split('\n')
          .slice(-3)
          .join(' | ');
        this.logger.warn(
          `Moderation CLI returned an invalid payload: ${outputPreview}`,
        );
        return {
          flagged: false,
          reason: null,
        };
      }

      this.logger.log(
        `Moderation verdict: flagged=${parsed.flagged}, reason=${parsed.reason ?? 'none'}`,
      );

      return parsed;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const stdoutOutput = String(
        (error as { stdout?: string | Buffer }).stdout ?? '',
      ).trim();
      const stderrOutput = String(
        (error as { stderr?: string | Buffer }).stderr ?? '',
      ).trim();
      const outputContext = [
        stdoutOutput ? `stdout=${stdoutOutput}` : '',
        stderrOutput ? `stderr=${stderrOutput}` : '',
      ]
        .filter(Boolean)
        .join(' | ');

      this.logger.warn(
        `Moderation CLI invocation failed: ${message}${outputContext ? ` (${outputContext})` : ''}`,
      );
      return {
        flagged: false,
        reason: null,
      };
    }
  }

  private parseModerationCliOutput(
    stdout: string | Buffer,
  ): { flagged: boolean; reason: string | null } | null {
    const output = String(stdout ?? '').trim();
    if (!output) {
      return null;
    }

    const line = output
      .split('\n')
      .map((value) => value.trim())
      .filter(Boolean)
      .at(-1);
    if (!line) {
      return null;
    }

    const payload = JSON.parse(line) as Record<string, unknown>;
    if (typeof payload.flagged !== 'boolean') {
      return null;
    }

    return {
      flagged: payload.flagged,
      reason: typeof payload.reason === 'string' ? payload.reason : null,
    };
  }

  private async resolveModerationScriptPath() {
    if (this.moderationScriptPathCache) {
      return this.moderationScriptPathCache;
    }

    const configuredPathRaw = this.configService
      .get<string>('MODERATION_SCRIPT_PATH')
      ?.trim();

    const configuredPath = configuredPathRaw
      ? path.isAbsolute(configuredPathRaw)
        ? configuredPathRaw
        : path.resolve(process.cwd(), configuredPathRaw)
      : null;

    const candidates = [
      configuredPath,
      // Local dev (`cwd` at repo root)
      path.resolve(process.cwd(), MODERATION_SCRIPT_PATH_DEFAULT),
      // Local dev (`cwd` at backend/)
      path.resolve(process.cwd(), '..', MODERATION_SCRIPT_PATH_DEFAULT),
      // Docker backend container mount path
      path.resolve('/app', MODERATION_SCRIPT_PATH_DEFAULT),
    ].filter((value): value is string => Boolean(value));

    for (const candidate of candidates) {
      try {
        await access(candidate, fsConstants.R_OK);
        this.moderationScriptPathCache = candidate;
        return candidate;
      } catch {
        continue;
      }
    }

    throw new Error(`No moderation script found in: ${candidates.join(', ')}`);
  }

  private async queueFlaggedCommentForReview(
    commentId: string,
    userId: string,
    originalContent: string,
    reason: string | null,
  ) {
    const normalizedReason = reason?.trim() || 'Comment violated moderation policy';
    const now = new Date();
    const reviewDeadlineAt = this.addMinutes(now, MODERATION_REVIEW_WINDOW_MINUTES);

    const deletedComment = await this.prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        const hiddenComment = await tx.eventComment.update({
          where: { id: commentId },
          data: {
            isDeleted: true,
            content: DELETED_COMMENT_PLACEHOLDER,
          },
          select: commentSelect,
        });

        await tx.deletedComment.upsert({
          where: { commentId },
          update: {
            userId,
            deletedAt: now,
            originalContent,
            moderationReason: normalizedReason,
            moderationAction: null,
            reviewStatus: 'PENDING',
            reviewDeadlineAt,
            reviewedBy: null,
            reviewedAt: null,
            penaltyAppliedAt: null,
          },
          create: {
            commentId,
            userId,
            deletedAt: now,
            originalContent,
            moderationReason: normalizedReason,
            reviewStatus: 'PENDING',
            reviewDeadlineAt,
          },
        });

        return hiddenComment;
      },
    );

    return {
      deletedComment,
      reviewDeadlineAt,
      moderationReason: normalizedReason,
    };
  }

  private normalizeReviewStatus(
    status?: string,
  ): DeletedCommentReviewStatus | null {
    const normalized = status?.trim().toUpperCase();

    if (!normalized) {
      return null;
    }

    const allowed: DeletedCommentReviewStatus[] = [
      'FINALIZED',
      'PENDING',
      'APPROVED',
      'REVERTED',
      'AUTO_APPROVED',
    ];

    if (!allowed.includes(normalized as DeletedCommentReviewStatus)) {
      throw new BadRequestException('Invalid deleted comment status filter');
    }

    return normalized as DeletedCommentReviewStatus;
  }

  private async applyOverdueModerationActions(userId?: string) {
    const overdueReviews = await (this.prisma.deletedComment as any).findMany({
      where: {
        reviewStatus: 'PENDING',
        reviewDeadlineAt: {
          lte: new Date(),
        },
        ...(userId ? { userId } : {}),
      },
      select: {
        commentId: true,
      },
      orderBy: {
        reviewDeadlineAt: 'asc',
      },
      take: 100,
    } as any);

    for (const overdueReview of overdueReviews as Array<{ commentId: string }>) {
      try {
        await this.approvePendingModeration(
          overdueReview.commentId,
          null,
          true,
          true,
        );
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.logger.warn(
          `Failed to auto-approve moderation for comment ${overdueReview.commentId}: ${message}`,
        );
      }
    }
  }

  private async approvePendingModeration(
    commentId: string,
    reviewer: string | null,
    autoApproved: boolean,
    skipIfNotPending = false,
  ) {
    const now = new Date();
    const reviewStatus: DeletedCommentReviewStatus = autoApproved
      ? 'AUTO_APPROVED'
      : 'APPROVED';

    const approvedResult = await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const deletedComment = (await (tx.deletedComment as any).findUnique({
        where: { commentId },
        select: {
          commentId: true,
          userId: true,
          moderationReason: true,
          reviewStatus: true,
        },
      } as any)) as {
        commentId: string;
        userId: string;
        moderationReason: string | null;
        reviewStatus: DeletedCommentReviewStatus;
      } | null;

      if (!deletedComment) {
        throw new NotFoundException('Deleted comment record not found');
      }

      if (deletedComment.reviewStatus !== 'PENDING') {
        if (skipIfNotPending) {
          return null;
        }

        throw new BadRequestException('Comment review is no longer pending');
      }

      const user = await tx.user.findUnique({
        where: { id: deletedComment.userId },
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

      const normalizedReason =
        deletedComment.moderationReason?.trim() ||
        'Comment violated moderation policy';
      const nextOffenseCount = user.moderationOffenseCount + 1;
      const nextScore = Math.max(0, user.moderationScore - MODERATION_SCORE_PENALTY);
      const nextDecision = this.resolveModerationDecision(
        nextOffenseCount,
        normalizedReason,
      );

      await tx.user.update({
        where: { id: deletedComment.userId },
        data: {
          moderationOffenseCount: nextOffenseCount,
          moderationScore: nextScore,
          commentTimeoutUntil:
            nextDecision.action === 'TIMEOUT'
              ? nextDecision.timeoutUntil
              : nextDecision.action === 'COMMENT_BAN' ||
                  nextDecision.action === 'SITE_BAN'
                ? null
                : user.commentTimeoutUntil,
          commentBanUntil:
            nextDecision.action === 'COMMENT_BAN'
              ? nextDecision.commentBanUntil
              : nextDecision.action === 'SITE_BAN'
                ? null
                : user.commentBanUntil,
          isBanned: nextDecision.action === 'SITE_BAN' ? true : user.isBanned,
        },
      });

      await (tx.deletedComment as any).update({
        where: { commentId },
        data: {
          moderationAction: nextDecision.action,
          reviewStatus,
          reviewedBy: reviewer,
          reviewedAt: now,
          penaltyAppliedAt: now,
        },
      } as any);

      return {
        decision: nextDecision,
        affectedUserId: deletedComment.userId,
      };
    });

    if (!approvedResult) {
      return null;
    }

    await this.notifyUserOfModerationAction(
      approvedResult.affectedUserId,
      approvedResult.decision,
    );

    return {
      success: true,
      commentId,
      reviewStatus,
      moderationAction: approvedResult.decision.action,
      offenseCount: approvedResult.decision.offenseCount,
    };
  }

  private async revertPendingModeration(commentId: string, reviewer: string) {
    const now = new Date();

    const revertedResult = await this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const deletedComment = (await (tx.deletedComment as any).findUnique({
        where: { commentId },
        select: {
          commentId: true,
          userId: true,
          originalContent: true,
          reviewStatus: true,
        },
      } as any)) as {
        commentId: string;
        userId: string;
        originalContent: string | null;
        reviewStatus: DeletedCommentReviewStatus;
      } | null;

      if (!deletedComment) {
        throw new NotFoundException('Deleted comment record not found');
      }

      if (deletedComment.reviewStatus !== 'PENDING') {
        throw new BadRequestException('Comment review is no longer pending');
      }

      if (!deletedComment.originalContent?.trim()) {
        throw new BadRequestException('Original comment content is unavailable');
      }

      await tx.eventComment.update({
        where: { id: commentId },
        data: {
          isDeleted: false,
          content: deletedComment.originalContent,
        },
      });

      await (tx.deletedComment as any).update({
        where: { commentId },
        data: {
          reviewStatus: 'REVERTED',
          reviewedBy: reviewer,
          reviewedAt: now,
          moderationAction: null,
          penaltyAppliedAt: null,
        },
      } as any);

      return {
        affectedUserId: deletedComment.userId,
      };
    });

    if (revertedResult?.affectedUserId) {
      await this.notificationsService.create({
        userId: revertedResult.affectedUserId,
        type: 'GENERAL',
        title: 'Comment moderation reverted',
        message:
          'An admin restored your comment and no moderation penalty was applied.',
        metadata: {
          kind: 'COMMENT_MODERATION',
          action: 'REVERTED',
          commentId,
        },
      });
    }

    return {
      success: true,
      commentId,
      reviewStatus: 'REVERTED' as const,
    };
  }

  private resolveModerationDecision(
    offenseCount: number,
    reason: string,
  ): ModerationDecision {
    // User-requested ladder: 1-2 warning, 3 timeout(2.5m), 4 timeout(1h),
    // 5 timeout(2d), 6 comment-ban, 7 site-ban.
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
