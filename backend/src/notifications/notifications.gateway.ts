import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  namespace: '/notifications',
  cors: { origin: ['https://eventx.ma', 'https://www.eventx.ma', 'http://localhost:3000'] },
})
export class NotificationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(NotificationsGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  @WebSocketServer()
  server: Server;

  private userSockets = new Map<string, Set<string>>();

  private extractToken(client: Socket): string | null {
    const authToken = (client.handshake.auth as Record<string, unknown> | undefined)
      ?.token;
    if (typeof authToken === 'string' && authToken.length > 0) {
      return authToken;
    }
    const header =
      client.handshake.headers.authorization ??
      (client.handshake.headers.Authorization as string | undefined);
    if (typeof header === 'string' && header.toLowerCase().startsWith('bearer ')) {
      return header.slice(7);
    }
    const queryToken = client.handshake.query?.token;
    if (typeof queryToken === 'string') {
      return queryToken;
    }
    return null;
  }

  async handleConnection(client: Socket) {
    const token = this.extractToken(client);
    if (!token) {
      this.logger.warn(`Socket ${client.id} rejected: no token`);
      client.disconnect(true);
      return;
    }

    try {
      const secret = this.configService.get<string>('JWT_SECRET');
      const payload = await this.jwtService.verifyAsync<{ sub: string }>(token, {
        secret,
      });
      const userId = payload.sub;
      if (!userId) {
        throw new Error('Token missing sub');
      }

      client.data.userId = userId;
      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId)!.add(client.id);
      client.join(`user:${userId}`);

      this.logger.log(`User ${userId} connected (socket ${client.id})`);
      client.emit('registered', { userId });
    } catch (err) {
      this.logger.warn(
        `Socket ${client.id} rejected: ${err instanceof Error ? err.message : 'invalid token'}`,
      );
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data?.userId;
    if (userId && this.userSockets.has(userId)) {
      this.userSockets.get(userId)!.delete(client.id);
      if (this.userSockets.get(userId)!.size === 0) {
        this.userSockets.delete(userId);
      }
      this.logger.log(`User ${userId} disconnected (socket ${client.id})`);
    }
  }

  sendToUser(userId: string, notification: Record<string, unknown>) {
    this.server.to(`user:${userId}`).emit('new_notification', notification);
    this.logger.log(`Pushed notification to user ${userId}: ${notification.type}`);
  }

  sendToUsers(userIds: string[], notification: Record<string, unknown>) {
    for (const userId of userIds) {
      this.server.to(`user:${userId}`).emit('new_notification', notification);
    }
    this.logger.log(
      `Pushed notification to ${userIds.length} users: ${notification.type}`,
    );
  }
}
