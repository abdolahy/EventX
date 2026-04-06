import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { ListCommentsQueryDto } from './dto/list-comments-query.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { VoteCommentDto } from './dto/vote-comment.dto';

const commentSelect = {
  id: true,
  eventId: true,
  userId: true,
  username: true,
  content: true,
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
  parentId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export type CommentTreeNode = SelectedComment & {
  voteScore: number;
  userVote: number;
  replies: CommentTreeNode[];
};

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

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
      select: { id: true, username: true, firstName: true, lastName: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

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
          isDeleted: false,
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
          isDeleted: false,
          parentId: null,
        },
      }),
      this.prisma.eventComment.findMany({
        where: {
          eventId,
          isDeleted: false,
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
        content: '[deleted]',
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
}
