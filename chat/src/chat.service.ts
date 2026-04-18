import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async saveMessage(data: {
    eventId: string;
    userId: string;
    username: string;
    content: string;
  }) {
    return this.prisma.eventChatMessage.create({
      data,
    });
  }

  async getHistory(eventId: string, cursor?: string) {
    return this.prisma.eventChatMessage.findMany({
      where: { eventId },
      orderBy: { createdAt: 'desc' },
      take: 20,
      ...(cursor && {
        skip: 1,
        cursor: { id: cursor },
      }),
    });
  }

  // ========== DIRECT MESSAGE METHODS ==========

  /**
   * Create or get existing conversation between two users
   * Always stores users in alphabetical order to prevent duplicates
   */
  async createOrGetConversation(userId1: string, userId2: string) {
    // Ensure consistent ordering
    const [user1, user2] =
      userId1 < userId2 ? [userId1, userId2] : [userId2, userId1];

    let conversation = await this.prisma.conversation.findUnique({
      where: {
        user1Id_user2Id: {
          user1Id: user1,
          user2Id: user2,
        },
      },
    });

    if (conversation) {
      return conversation;
    }

    // Create new conversation if doesn't exist
    conversation = await this.prisma.conversation.create({
      data: {
        user1Id: user1,
        user2Id: user2,
      },
    });

    return conversation;
  }

  /**
   * Save direct message to database
   */
  async saveDirectMessage(
    conversationId: string,
    senderId: string,
    receiverId: string,
    content: string,
  ) {
    const message = await this.prisma.directMessage.create({
      data: {
        conversationId,
        senderId,
        receiverId,
        content,
      },
    });

    // Update conversation lastMessageAt
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date() },
    });

    return message;
  }

  /**
   * Fetch direct message history with cursor pagination
   */
  async getDirectMessageHistory(
    conversationId: string,
    limit: number = 20,
    cursor?: string,
  ) {
    const messages = await this.prisma.directMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      ...(cursor && {
        skip: 1,
        cursor: {
          id: cursor,
        },
      }),
    });

    return messages.reverse(); // Return in chronological order
  }

  /**
   * Mark direct message as read
   */
  async markDirectMessageAsRead(messageId: string, userId: string) {
    const message = await this.prisma.directMessage.findUnique({
      where: { id: messageId },
    });

    if (!message || message.receiverId !== userId) {
      throw new Error('Message not found or unauthorized');
    }

    return this.prisma.directMessage.update({
      where: { id: messageId },
      data: { isRead: true },
    });
  }

  /**
   * Mark all messages in conversation as read for a user
   */
  async markConversationAsRead(conversationId: string, userId: string) {
    return this.prisma.directMessage.updateMany({
      where: {
        conversationId,
        receiverId: userId,
        isRead: false,
      },
      data: { isRead: true },
    });
  }

  /**
   * Get unread message count for a user
   */
  async getUnreadCount(userId: string) {
    const count = await this.prisma.directMessage.count({
      where: {
        receiverId: userId,
        isRead: false,
      },
    });
    return count;
  }

  /**
   * Get unread count per conversation
   */
  async getUnreadCountPerConversation(userId: string) {
    const result = await this.prisma.directMessage.groupBy({
      by: ['conversationId'],
      where: {
        receiverId: userId,
        isRead: false,
      },
      _count: {
        id: true,
      },
    });

    return result.map((item) => ({
      conversationId: item.conversationId,
      unreadCount: item._count.id,
    }));
  }

  /**
   * Delete direct message (soft delete - just clear content)
   */
  async deleteDirectMessage(messageId: string, userId: string) {
    const message = await this.prisma.directMessage.findUnique({
      where: { id: messageId },
    });

    if (!message || message.senderId !== userId) {
      throw new Error('Message not found or unauthorized');
    }

    return this.prisma.directMessage.update({
      where: { id: messageId },
      data: { content: '[Message deleted]' },
    });
  }

  /**
   * Get all conversations for a user with last message
   */
  async getConversationsForUser(userId: string, limit: number = 50) {
    const conversations = await this.prisma.conversation.findMany({
      where: {
        OR: [{ user1Id: userId }, { user2Id: userId }],
      },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { lastMessageAt: 'desc' },
      take: limit,
    });

    return conversations;
  }

  /**
   * Get conversation by ID
   */
  async getConversationById(conversationId: string) {
    return this.prisma.conversation.findUnique({
      where: { id: conversationId },
    });
  }

  /**
   * Get message by ID
   */
  async getMessageById(messageId: string) {
    return this.prisma.directMessage.findUnique({
      where: { id: messageId },
    });
  }
}
