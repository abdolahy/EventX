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

  // ========== DIRECT MESSAGE HANDLERS ==========

  /**
   * User joins a direct message room with a friend
   * Room naming: dm_${sortedUserId1}_${sortedUserId2}
   */
  @SubscribeMessage('join_direct_message')
  async handleJoinDirectMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { userId: string; friendId: string },
  ) {
    try {
      const { userId, friendId } = payload;

      // Create or get conversation
      const conversation = await this.chatService.createOrGetConversation(
        userId,
        friendId,
      );

      // Create room name (alphabetically sorted for consistency)
      const [user1, user2] =
        userId < friendId ? [userId, friendId] : [friendId, userId];
      const roomName = `dm_${user1}_${user2}`;

      // Join the room
      client.join(roomName);

      // Mark all messages as read for this user
      await this.chatService.markConversationAsRead(conversation.id, userId);

      // Fetch message history
      const history = await this.chatService.getDirectMessageHistory(
        conversation.id,
        20,
      );

      // Send history to client
      client.emit('direct_message_history', {
        conversationId: conversation.id,
        friendId,
        messages: history,
      });

      // Notify friend that user is online (optional)
      this.server.to(roomName).emit('direct_message_user_online', {
        userId,
        timestamp: new Date(),
      });

      this.logger.log(
        `User ${userId} joined direct message room with ${friendId}`,
      );
    } catch (error) {
      this.logger.error(
        `Error joining direct message: ${error instanceof Error ? error.message : String(error)}`,
      );
      client.emit('error', {
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Handle direct message from one friend to another
   */
  @SubscribeMessage('send_direct_message')
  async handleSendDirectMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    payload: {
      conversationId: string;
      senderId: string;
      receiverId: string;
      content: string;
    },
  ) {
    try {
      const { conversationId, senderId, receiverId, content } = payload;

      // Check moderation before saving
      const moderationResult = await this.checkModeration(content);

      if (moderationResult.flagged) {
        client.emit('direct_message_blocked', {
          reason: moderationResult.reason || 'Content flagged',
        });
        return;
      }

      // Save message to database
      const message = await this.chatService.saveDirectMessage(
        conversationId,
        senderId,
        receiverId,
        content,
      );

      // Create room name
      const [user1, user2] =
        senderId < receiverId ? [senderId, receiverId] : [receiverId, senderId];
      const roomName = `dm_${user1}_${user2}`;

      // Broadcast message to both users in the room
      this.server.to(roomName).emit('direct_message_received', {
        id: message.id,
        conversationId: message.conversationId,
        senderId: message.senderId,
        receiverId: message.receiverId,
        content: message.content,
        createdAt: message.createdAt,
        isRead: message.isRead,
      });

      this.logger.log(
        `Direct message sent from ${senderId} to ${receiverId}`,
      );
    } catch (error) {
      this.logger.error(
        `Error sending direct message: ${error instanceof Error ? error.message : String(error)}`,
      );
      client.emit('error', {
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Handle message read receipt
   */
  @SubscribeMessage('mark_direct_message_read')
  async handleMarkDirectMessageRead(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { messageId: string; userId: string },
  ) {
    try {
      const { messageId, userId } = payload;

      const message = await this.chatService.markDirectMessageAsRead(
        messageId,
        userId,
      );

      // Notify sender that message was read
      this.server.emit('direct_message_read', {
        messageId: message.id,
        readAt: new Date(),
      });
    } catch (error) {
      this.logger.error(
        `Error marking message as read: ${error instanceof Error ? error.message : String(error)}`,
      );
      client.emit('error', {
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Handle typing indicator
   */
  @SubscribeMessage('direct_message_typing')
  handleDirectMessageTyping(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    payload: { userId: string; friendId: string; isTyping: boolean },
  ) {
    const { userId, friendId, isTyping } = payload;
    const [user1, user2] =
      userId < friendId ? [userId, friendId] : [friendId, userId];
    const roomName = `dm_${user1}_${user2}`;

    this.server.to(roomName).emit('direct_message_user_typing', {
      userId,
      isTyping,
    });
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
