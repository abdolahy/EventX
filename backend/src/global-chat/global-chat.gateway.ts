import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service';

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

@WebSocketGateway({ namespace: '/global-chat', cors: { origin: '*' } })
export class GlobalChatGateway implements OnGatewayConnection {
  private readonly logger = new Logger(GlobalChatGateway.name);
  private readonly history: ChatMessage[] = [];

  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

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
        // anonymous — can view but not send
      }
    }
    client.emit('chat:history', this.history);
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
    const oldAvatarUrl = client.data.avatarUrl as string | null;

    client.data.avatarUrl = newAvatarUrl;
    client.data.displayName = (user.firstName && user.lastName)
      ? `${user.firstName} ${user.lastName}`
      : (user.username ?? 'user');

    // Update avatarUrl in history messages for this user so existing messages show new avatar
    if (oldAvatarUrl !== newAvatarUrl) {
      for (const msg of this.history) {
        if (msg.userId === userId) {
          msg.avatarUrl = newAvatarUrl;
          msg.displayName = client.data.displayName as string;
        }
      }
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

    this.history.push(msg);
    if (this.history.length > MAX_HISTORY) this.history.shift();

    this.server.emit('chat:message', msg);
    this.logger.log(`[chat] ${msg.username}: ${content.slice(0, 60)}`);
  }
}
