import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';
import Redis from 'ioredis';

interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  role: string | null;
  avatarUrl: string | null;
  content: string;
  timestamp: string;
}

const MAX_HISTORY = 200;
const REDIS_KEY = 'global-chat:history';

@WebSocketGateway({ namespace: '/global-chat', cors: { origin: ['https://eventx.ma', 'https://www.eventx.ma', 'http://localhost:3000'] } })
export class GlobalChatGateway implements OnGatewayInit, OnGatewayConnection {
  private readonly logger = new Logger(GlobalChatGateway.name);
  private readonly memory: ChatMessage[] = [];
  private redis: Redis;

  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  afterInit() {
    const redisUrl = this.configService.get<string>('REDIS_URL') ?? 'redis://redis:6379';
    this.redis = new Redis(redisUrl, { lazyConnect: false });
    this.redis.on('error', (err) => this.logger.warn(`Redis error: ${err.message}`));
  }

  private async loadHistory(): Promise<ChatMessage[]> {
    try {
      const raw = await this.redis.lrange(REDIS_KEY, 0, -1);
      return raw.map(s => JSON.parse(s) as ChatMessage);
    } catch {
      return this.memory;
    }
  }

  private async persistMessage(msg: ChatMessage) {
    try {
      await this.redis.rpush(REDIS_KEY, JSON.stringify(msg));
      await this.redis.ltrim(REDIS_KEY, -MAX_HISTORY, -1);
    } catch {
      // Redis unavailable — fall back to in-memory only
      this.memory.push(msg);
      if (this.memory.length > MAX_HISTORY) this.memory.shift();
    }
  }

  private extractToken(client: Socket): string | null {
    const auth = (client.handshake.auth as Record<string, unknown> | undefined)?.token;
    if (typeof auth === 'string' && auth.length > 0) return auth;
    const header = client.handshake.headers.authorization as string | undefined;
    if (typeof header === 'string' && header.toLowerCase().startsWith('bearer ')) return header.slice(7);
    const q = client.handshake.query?.token;
    if (typeof q === 'string') return q;
    return null;
  }

  private async loadUserData(userId: string, client: Socket) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true, firstName: true, lastName: true, role: true, avatarUrl: true },
    });
    if (user) {
      client.data.userId = user.id;
      client.data.username = user.username ?? 'user';
      client.data.displayName = (user.firstName && user.lastName)
        ? `${user.firstName} ${user.lastName}`
        : (user.username ?? 'user');
      client.data.role = user.role ?? null;
      client.data.avatarUrl = user.avatarUrl ?? null;
    }
    return user;
  }

  async handleConnection(client: Socket) {
    const token = this.extractToken(client);
    if (token) {
      try {
        const secret = this.configService.get<string>('JWT_SECRET');
        const payload = await this.jwtService.verifyAsync<{ sub: string }>(token, { secret });
        if (payload.sub) {
          await this.loadUserData(payload.sub, client);
        }
      } catch {
        // anonymous
      }
    }
    const history = await this.loadHistory();
    client.emit('chat:history', history);
  }

  @SubscribeMessage('profile:update')
  async handleProfileUpdate(@ConnectedSocket() client: Socket) {
    const userId = client.data.userId as string | undefined;
    if (!userId) return;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { avatarUrl: true, username: true, firstName: true, lastName: true },
    });
    if (!user) return;

    const newAvatarUrl = user.avatarUrl ?? null;
    client.data.avatarUrl = newAvatarUrl;
    client.data.displayName = (user.firstName && user.lastName)
      ? `${user.firstName} ${user.lastName}`
      : (user.username ?? 'user');

    // Update avatarUrl in Redis history for this user
    try {
      const raw = await this.redis.lrange(REDIS_KEY, 0, -1);
      const updated = raw.map(s => {
        const m = JSON.parse(s) as ChatMessage;
        if (m.userId === userId) m.avatarUrl = newAvatarUrl;
        return JSON.stringify(m);
      });
      if (updated.length > 0) {
        await this.redis.del(REDIS_KEY);
        await this.redis.rpush(REDIS_KEY, ...updated);
      }
    } catch {
      // Redis unavailable
    }

    client.emit('profile:updated', { avatarUrl: newAvatarUrl });
  }

  @SubscribeMessage('chat:send')
  async handleSend(
    @MessageBody() data: { content: string },
    @ConnectedSocket() client: Socket,
  ) {
    if (!client.data.userId) {
      client.emit('chat:error', { message: 'Login required to chat' });
      return;
    }

    const content = typeof data?.content === 'string' ? data.content.trim().slice(0, 300) : '';
    if (!content) return;

    const msg: ChatMessage = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      userId: String(client.data.userId),
      username: String(client.data.username),
      displayName: String(client.data.displayName),
      role: client.data.role ? String(client.data.role) : null,
      avatarUrl: client.data.avatarUrl ? String(client.data.avatarUrl) : null,
      content,
      timestamp: new Date().toISOString(),
    };

    await this.persistMessage(msg);
    this.server.emit('chat:message', msg);
    this.logger.log(`[chat] ${msg.username}: ${content.slice(0, 60)}`);
  }
}
