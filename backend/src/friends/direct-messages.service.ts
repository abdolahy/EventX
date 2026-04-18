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
      throw new HttpException(
        'Failed to create conversation with chat service',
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
      return (response as AxiosResponse).data;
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
      return (response as AxiosResponse).data;
    } catch (error) {
      throw new HttpException(
        'Failed to send message',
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
      return (response as AxiosResponse).data;
    } catch (error) {
      throw new HttpException(
        'Failed to get conversations',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Helper: Get Chat Service URL
   */
  private getChatServiceUrl(): string {
    return process.env.CHAT_SERVICE_URL || 'http://localhost:3002';
  }
}

