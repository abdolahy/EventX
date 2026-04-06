import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';

@WebSocketGateway({ cors: true })
export class ChatGateway implements OnGatewayDisconnect {
  private readonly logger = new Logger(ChatGateway.name);

  @WebSocketServer()
  server: Server;

  constructor(
    private chatService: ChatService,
    private configService: ConfigService,
  ) {}

  @SubscribeMessage('join_event')
  async handleJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { eventId: string; userId: string },
  ) {
    const room = `event:${payload.eventId}`;

    client.join(room);
    client.emit('joined', { room });
    this.logger.log(`User ${payload.userId} joined ${room}`);

    // Send chat history to the joining client
    const history = await this.chatService.getHistory(payload.eventId);
    client.emit('chat_history', history.reverse());
  }

  @SubscribeMessage('send_message')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: {
      eventId: string;
      userId: string;
      username: string;
      content: string;
    },
  ) {
    // Check moderation before saving
    const moderationResult = await this.checkModeration(body.content);

    if (moderationResult.flagged) {
      client.emit('message_blocked', {
        reason: moderationResult.reason || 'Inappropriate content',
      });
      return;
    }

    // Save to DB
    const saved = await this.chatService.saveMessage({
      eventId: body.eventId,
      userId: body.userId,
      username: body.username,
      content: body.content,
    });

    // Broadcast to room
    this.server.to(`event:${body.eventId}`).emit('new_message', saved);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  private async checkModeration(
    content: string,
  ): Promise<{ flagged: boolean; reason: string | null }> {
    const moderationUrl = this.configService.get<string>('MODERATION_URL');

    if (!moderationUrl) {
      return { flagged: false, reason: null };
    }

    try {
      const res = await fetch(`${moderationUrl}/api/moderate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: content }),
      });

      const data = await res.json();

      // Handle { flagged: true, reason: "..." } format
      if (data.flagged) {
        return {
          flagged: true,
          reason: data.reason || 'Inappropriate content',
        };
      }

      // Handle { result: "ko" } format
      if (data.result === 'ko') {
        return {
          flagged: true,
          reason: data.reason || 'Inappropriate content',
        };
      }

      return { flagged: false, reason: null };
    } catch (error) {
      // Graceful degradation: allow message if moderation is down
      this.logger.warn(
        `Moderation service unreachable: ${error instanceof Error ? error.message : String(error)}`,
      );
      return { flagged: false, reason: null };
    }
  }
}
