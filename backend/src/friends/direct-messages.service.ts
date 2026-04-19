import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FriendsService } from './friends.service';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosResponse } from 'axios';

@Injectable()
export class DirectMessagesService {
  constructor(
    private prisma: PrismaService,
    private friendsService: FriendsService,
    private httpService: HttpService,
  ) {}

  /**
   * Get or create conversation with validation
   * Calls Chat Service via HTTP
   */
  async getOrCreateConversationWithValidation(userId: string, friendId: string) {
    // Validate that users are friends
    const areFriends = await this.friendsService.areFriends(userId, friendId);
    if (!areFriends) {
      throw new ForbiddenException('You are not friends with this user');
    }

    if (userId === friendId) {
      throw new BadRequestException('Cannot create conversation with yourself');
    }

    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.getChatServiceUrl()}/conversations/get-or-create`,
          { userId1: userId, userId2: friendId },
        ),
      );
      return (response as AxiosResponse).data;
    } catch (error) {
      console.error('Chat service error (createOrGetConversation):', error);
      throw new HttpException(
        `Failed to create conversation with chat service: ${error instanceof Error ? error.message : 'Unknown error'}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Get direct message history with validation
   */
  async getDirectMessageHistoryWithValidation(
    userId: string,
    friendId: string,
    limit: number,
    cursor?: string,
  ) {
    // Validate friendship
    const areFriends = await this.friendsService.areFriends(userId, friendId);
    if (!areFriends) {
      throw new ForbiddenException('You are not friends with this user');
    }

    try {
      // First get the conversation
      const conversation =
        await this.getOrCreateConversationWithValidation(userId, friendId);

      if (!conversation) {
        return {
          conversationId: null,
          messages: [],
        };
      }

      // Fetch messages from chat service
      const response = await firstValueFrom(
        this.httpService.get(
          `${this.getChatServiceUrl()}/conversations/${conversation.id}/messages`,
          {
            params: {
              limit,
              ...(cursor && { cursor }),
            },
          },
        ),
      );
      const chatData = (response as AxiosResponse).data;
      const messages = chatData.messages || [];

      // Get unique sender/receiver IDs to fetch user data
      const userIds = [...new Set([
        ...messages.map((m: any) => m.senderId),
        ...messages.map((m: any) => m.receiverId),
      ])];

      // Fetch user data for all participants
      const users = await this.prisma.user.findMany({
        where: { id: { in: userIds } },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          username: true,
          avatarUrl: true,
        },
      });

      const userMap = new Map(users.map(u => [u.id, u]));

      // Enrich messages with sender/receiver data
      const enrichedMessages = messages.map((msg: any) => ({
        ...msg,
        sender: userMap.get(msg.senderId) || {
          id: msg.senderId,
          firstName: 'Unknown',
          lastName: '',
          username: null,
          avatarUrl: null,
        },
        receiver: userMap.get(msg.receiverId) || {
          id: msg.receiverId,
          firstName: 'Unknown',
          lastName: '',
          username: null,
          avatarUrl: null,
        },
      }));

      return {
        conversationId: conversation.id,
        messages: enrichedMessages,
      };
    } catch (error) {
      throw new HttpException(
        'Failed to fetch message history',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Send direct message with validation
   */
  async sendDirectMessageWithValidation(
    userId: string,
    friendId: string,
    content: string,
  ) {
    // Validate friendship
    const areFriends = await this.friendsService.areFriends(userId, friendId);
    if (!areFriends) {
      throw new ForbiddenException('You are not friends with this user');
    }

    if (!content || content.trim().length === 0) {
      throw new BadRequestException('Message content cannot be empty');
    }

    try {
      // Get conversation
      const conversation =
        await this.getOrCreateConversationWithValidation(userId, friendId);

      if (!conversation) {
        throw new NotFoundException('Conversation not found');
      }

      // Save message via Chat Service
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.getChatServiceUrl()}/messages`,
          {
            conversationId: conversation.id,
            senderId: userId,
            receiverId: friendId,
            content,
          },
        ),
      );
      const message = (response as AxiosResponse).data;

      // Fetch sender and receiver user data
      const [sender, receiver] = await Promise.all([
        this.prisma.user.findUnique({
          where: { id: userId },
          select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true },
        }),
        this.prisma.user.findUnique({
          where: { id: friendId },
          select: { id: true, firstName: true, lastName: true, username: true, avatarUrl: true },
        }),
      ]);

      return {
        ...message,
        sender: sender || { id: userId, firstName: 'Unknown', lastName: '', username: null, avatarUrl: null },
        receiver: receiver || { id: friendId, firstName: 'Unknown', lastName: '', username: null, avatarUrl: null },
      };
    } catch (error) {
      console.error('Chat service error (sendDirectMessage):', error);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        `Failed to send message: ${error instanceof Error ? error.message : 'Unknown error'}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Mark message as read with validation
   */
  async markMessageAsReadWithValidation(messageId: string, userId: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.put(
          `${this.getChatServiceUrl()}/messages/${messageId}/read`,
          { userId },
        ),
      );
      return (response as AxiosResponse).data;
    } catch (error) {
      throw new HttpException(
        'Failed to mark message as read',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Mark entire conversation as read with validation
   */
  async markConversationAsReadWithValidation(
    conversationId: string,
    userId: string,
  ) {
    try {
      const response = await firstValueFrom(
        this.httpService.put(
          `${this.getChatServiceUrl()}/conversations/${conversationId}/read`,
          { userId },
        ),
      );
      return (response as AxiosResponse).data;
    } catch (error) {
      throw new HttpException(
        'Failed to mark conversation as read',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Delete message with validation
   */
  async deleteDirectMessageWithValidation(messageId: string, userId: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.delete(
          `${this.getChatServiceUrl()}/messages/${messageId}`,
          {
            data: { userId },
          },
        ),
      );
      return (response as AxiosResponse).data;
    } catch (error) {
      throw new HttpException(
        'Failed to delete message',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Get unread message count
   */
  async getUnreadCount(userId: string): Promise<number> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(
          `${this.getChatServiceUrl()}/messages/unread/count/${userId}`,
        ),
      );
      return (response as AxiosResponse).data.unreadCount;
    } catch (error) {
      throw new HttpException(
        'Failed to get unread count',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Get unread count per conversation
   */
  async getUnreadCountPerConversation(userId: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.get(
          `${this.getChatServiceUrl()}/messages/unread/per-conversation/${userId}`,
        ),
      );
      return (response as AxiosResponse).data;
    } catch (error) {
      throw new HttpException(
        'Failed to get unread count per conversation',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Get all conversations for user with metadata
   */
  async getConversationsForUser(userId: string, limit: number) {
    try {
      const response = await firstValueFrom(
        this.httpService.get(
          `${this.getChatServiceUrl()}/conversations/user/${userId}`,
          {
            params: { limit },
          },
        ),
      );

      const chatData = (response as AxiosResponse).data;
      const conversations = chatData.conversations || [];

      // Transform chat service data into frontend expected format
      const transformedConversations = await Promise.all(
        conversations.map(async (conv: any) => {
          // Determine which user is the peer (not the current user)
          const peerId = conv.user1Id === userId ? conv.user2Id : conv.user1Id;

          // Fetch peer user data
          const peer = await this.prisma.user.findUnique({
            where: { id: peerId },
            select: {
              id: true,
              firstName: true,
              lastName: true,
              username: true,
              avatarUrl: true,
            },
          });

          if (!peer) return null;

          // Get last message from the conversation
          const lastMessage = conv.messages?.[0] || null;

          return {
            peer: {
              id: peer.id,
              firstName: peer.firstName,
              lastName: peer.lastName,
              username: peer.username,
              avatarUrl: peer.avatarUrl,
            },
            lastMessage: lastMessage
              ? {
                  id: lastMessage.id,
                  senderId: lastMessage.senderId,
                  receiverId: lastMessage.receiverId,
                  content: lastMessage.content,
                  createdAt: lastMessage.createdAt,
                }
              : null,
          };
        }),
      );

      // Filter out nulls and conversations without lastMessage
      const validConversations = transformedConversations.filter(
        (conv): conv is NonNullable<typeof conv> =>
          conv !== null && conv.lastMessage !== null,
      );

      return { data: validConversations };
    } catch (error) {
      // Return empty data instead of throwing error for better UX
      return { data: [] };
    }
  }

  /**
   * Helper: Get Chat Service URL
   */
  private getChatServiceUrl(): string {
    return process.env.CHAT_SERVICE_URL || 'http://localhost:3002';
  }
}

