import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateDirectMessageDto } from './dto/create-direct-message.dto';
import { ListConversationQueryDto } from './dto/list-conversation-query.dto';

type DirectMessageUser = {
  id: string;
  firstName: string;
  lastName: string;
  username: string | null;
  avatarUrl: string | null;
};

type StoredDirectMessage = {
  id: string;
  senderId: string;
  receiverId: string;
  contentEncrypted: string;
  encryptionIv: string;
  encryptionMac: string;
  createdAt: Date;
  updatedAt: Date;
  sender: DirectMessageUser;
  receiver: DirectMessageUser;
};

@Injectable()
export class MessagesService implements OnModuleInit {
  private readonly logger = new Logger(MessagesService.name);
  private readonly encryptionKey: Buffer;
  private readonly macKey: Buffer;

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
    private readonly configService: ConfigService,
  ) {
    const configuredSecret = this.configService.get<string>('MESSAGE_ENCRYPTION_KEY')?.trim();
    const fallbackSecret = this.configService.get<string>('JWT_SECRET')?.trim();
    const secretSeed = configuredSecret || fallbackSecret;

    if (!secretSeed) {
      throw new Error('Message encryption secret is not configured');
    }

    // SSH2-style pattern: AES-CTR encryption + HMAC integrity protection.
    const keyMaterial = createHash('sha512').update(secretSeed).digest();
    this.encryptionKey = keyMaterial.subarray(0, 32);
    this.macKey = keyMaterial.subarray(32, 64);
  }

  async onModuleInit() {
    await this.encryptLegacyRows();
  }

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

    const encryptedPayload = this.encryptContent(content);

    const created = await this.prisma.directMessage.create({
      data: {
        senderId: dto.senderId,
        receiverId: dto.receiverId,
        contentEncrypted: encryptedPayload.contentEncrypted,
        encryptionIv: encryptedPayload.encryptionIv,
        encryptionMac: encryptedPayload.encryptionMac,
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

    return this.toApiMessage(created);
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

    const data = messages.map((message: StoredDirectMessage) =>
      this.toApiMessage(message),
    );

    return {
      data,
      meta: {
        userId: query.userId,
        otherUserId: query.otherUserId,
        total: data.length,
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
          content: this.safeDecryptContent(message),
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

  async findByIdsForAdmin(messageIds: string[]) {
    if (!messageIds.length) {
      return [];
    }

    const messages = await this.prisma.directMessage.findMany({
      where: {
        id: {
          in: messageIds,
        },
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

    return messages.map((message: StoredDirectMessage) =>
      this.toApiMessage(message),
    );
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

  private encryptContent(content: string) {
    const iv = randomBytes(16);
    const cipher = createCipheriv('aes-256-ctr', this.encryptionKey, iv);
    const encrypted = Buffer.concat([cipher.update(content, 'utf8'), cipher.final()]);
    const mac = createHmac('sha256', this.macKey)
      .update(iv)
      .update(encrypted)
      .digest();

    return {
      contentEncrypted: encrypted.toString('base64'),
      encryptionIv: iv.toString('base64'),
      encryptionMac: mac.toString('base64'),
    };
  }

  private decryptContent(contentEncrypted: string, encryptionIv: string, encryptionMac: string) {
    // Legacy rows from before the migration can be read, but new rows are always encrypted.
    if (!encryptionIv || !encryptionMac) {
      return contentEncrypted;
    }

    const iv = Buffer.from(encryptionIv, 'base64');
    const encrypted = Buffer.from(contentEncrypted, 'base64');
    const providedMac = Buffer.from(encryptionMac, 'base64');
    const expectedMac = createHmac('sha256', this.macKey)
      .update(iv)
      .update(encrypted)
      .digest();

    if (
      providedMac.length !== expectedMac.length ||
      !timingSafeEqual(providedMac, expectedMac)
    ) {
      throw new Error('Message integrity check failed');
    }

    const decipher = createDecipheriv('aes-256-ctr', this.encryptionKey, iv);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    return decrypted.toString('utf8');
  }

  private safeDecryptContent(message: {
    contentEncrypted: string;
    encryptionIv: string;
    encryptionMac: string;
  }) {
    try {
      return this.decryptContent(
        message.contentEncrypted,
        message.encryptionIv,
        message.encryptionMac,
      );
    } catch {
      return '[message unavailable]';
    }
  }

  private toApiMessage(message: StoredDirectMessage) {
    return {
      id: message.id,
      senderId: message.senderId,
      receiverId: message.receiverId,
      content: this.safeDecryptContent(message),
      createdAt: message.createdAt,
      updatedAt: message.updatedAt,
      sender: message.sender,
      receiver: message.receiver,
    };
  }

  private async encryptLegacyRows() {
    let totalEncrypted = 0;

    while (true) {
      const legacyRows = await this.prisma.directMessage.findMany({
        where: {
          OR: [{ encryptionIv: '' }, { encryptionMac: '' }],
        },
        take: 200,
        select: {
          id: true,
          contentEncrypted: true,
          encryptionIv: true,
          encryptionMac: true,
        },
      });

      if (legacyRows.length === 0) {
        if (totalEncrypted > 0) {
          this.logger.log(`Encrypted ${totalEncrypted} legacy direct messages`);
        }
        return;
      }

      await this.prisma.$transaction(
        legacyRows.map((row: {
          id: string;
          contentEncrypted: string;
          encryptionIv: string;
          encryptionMac: string;
        }) => {
          const encryptedPayload = this.encryptContent(row.contentEncrypted);
          return this.prisma.directMessage.update({
            where: { id: row.id },
            data: {
              contentEncrypted: encryptedPayload.contentEncrypted,
              encryptionIv: encryptedPayload.encryptionIv,
              encryptionMac: encryptedPayload.encryptionMac,
            },
          });
        }),
      );

      totalEncrypted += legacyRows.length;
    }
  }
}
