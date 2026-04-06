import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateDirectMessageDto } from './dto/create-direct-message.dto';
import { ListConversationQueryDto } from './dto/list-conversation-query.dto';

@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(dto: CreateDirectMessageDto) {
    const content = dto.content.trim();
    if (!content) {
      throw new BadRequestException('Message content cannot be empty');
    }

    if (dto.senderId === dto.receiverId) {
      throw new BadRequestException('You cannot message yourself');
    }

    const [sender, receiver] = await this.prisma.$transaction([
      this.prisma.user.findUnique({
        where: { id: dto.senderId },
        select: { id: true },
      }),
      this.prisma.user.findUnique({
        where: { id: dto.receiverId },
        select: { id: true },
      }),
    ]);

    if (!sender) {
      throw new NotFoundException('Sender user not found');
    }

    if (!receiver) {
      throw new NotFoundException('Receiver user not found');
    }

    const created = await this.prisma.directMessage.create({
      data: {
        senderId: dto.senderId,
        receiverId: dto.receiverId,
        content,
      },
      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
            avatarUrl: true,
          },
        },
        receiver: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
            avatarUrl: true,
          },
        },
      },
    });

    const senderDisplay =
      created.sender.username ??
      `${created.sender.firstName} ${created.sender.lastName}`.trim();

    await this.notificationsService.create({
      userId: created.receiverId,
      type: 'GENERAL',
      title: `New message from ${senderDisplay}`,
      message: content.length > 120 ? `${content.slice(0, 117)}...` : content,
      metadata: {
        kind: 'DIRECT_MESSAGE',
        fromUserId: created.senderId,
        messageId: created.id,
      },
    });

    return created;
  }

  async listConversation(query: ListConversationQueryDto) {
    if (query.userId === query.otherUserId) {
      throw new BadRequestException('Conversation users must be different');
    }

    await this.ensureUserExists(query.userId);
    await this.ensureUserExists(query.otherUserId);

    const limit = query.limit ?? 100;

    const messages = await this.prisma.directMessage.findMany({
      where: {
        OR: [
          {
            senderId: query.userId,
            receiverId: query.otherUserId,
          },
          {
            senderId: query.otherUserId,
            receiverId: query.userId,
          },
        ],
      },
      orderBy: {
        createdAt: 'asc',
      },
      take: limit,
      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
            avatarUrl: true,
          },
        },
        receiver: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
            avatarUrl: true,
          },
        },
      },
    });

    return {
      data: messages,
      meta: {
        userId: query.userId,
        otherUserId: query.otherUserId,
        total: messages.length,
        limit,
      },
    };
  }

  async listInbox(userId: string) {
    await this.ensureUserExists(userId);

    const latestMessages = await this.prisma.directMessage.findMany({
      where: {
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 300,
      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
            avatarUrl: true,
          },
        },
        receiver: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
            avatarUrl: true,
          },
        },
      },
    });

    const seenPeerIds = new Set<string>();
    const conversations: Array<{
      peer: {
        id: string;
        firstName: string;
        lastName: string;
        username: string | null;
        avatarUrl: string | null;
      };
      lastMessage: {
        id: string;
        senderId: string;
        receiverId: string;
        content: string;
        createdAt: Date;
      };
    }> = [];

    for (const message of latestMessages) {
      const peer = message.senderId === userId ? message.receiver : message.sender;
      if (seenPeerIds.has(peer.id)) {
        continue;
      }

      seenPeerIds.add(peer.id);
      conversations.push({
        peer,
        lastMessage: {
          id: message.id,
          senderId: message.senderId,
          receiverId: message.receiverId,
          content: message.content,
          createdAt: message.createdAt,
        },
      });
    }

    return {
      data: conversations,
      meta: {
        userId,
        total: conversations.length,
      },
    };
  }

  private async ensureUserExists(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }
  }
}
