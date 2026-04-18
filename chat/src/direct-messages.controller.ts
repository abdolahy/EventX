import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ChatService } from './chat.service';

interface DirectMessagePayload {
  conversationId: string;
  senderId: string;
  receiverId: string;
  content: string;
}

@Controller('conversations')
export class DirectMessagesController {
  constructor(private chatService: ChatService) {}

  /**
   * POST /conversations/get-or-create
   * Get or create a conversation between two users
   */
  @Post('get-or-create')
  async getOrCreateConversation(
    @Body() body: { userId1: string; userId2: string },
  ) {
    try {
      const { userId1, userId2 } = body;

      if (!userId1 || !userId2) {
        throw new BadRequestException('userId1 and userId2 are required');
      }

      const conversation = await this.chatService.createOrGetConversation(
        userId1,
        userId2,
      );

      return conversation;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create/get conversation');
    }
  }

  /**
   * GET /conversations/:conversationId/messages
   * Get message history for a conversation
   */
  @Get(':conversationId/messages')
  async getMessages(
    @Param('conversationId') conversationId: string,
    @Query('limit') limit: string = '20',
    @Query('cursor') cursor?: string,
  ) {
    try {
      const parsedLimit = Math.min(parseInt(limit) || 20, 100);

      const messages = await this.chatService.getDirectMessageHistory(
        conversationId,
        parsedLimit,
        cursor,
      );

      return { conversationId, messages };
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch messages');
    }
  }

  /**
   * GET /conversations/:conversationId
   * Get conversation details
   */
  @Get(':conversationId')
  async getConversation(@Param('conversationId') conversationId: string) {
    try {
      const conversation = await this.chatService.getConversationById(
        conversationId,
      );

      if (!conversation) {
        throw new NotFoundException('Conversation not found');
      }

      return conversation;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to fetch conversation',
      );
    }
  }

  /**
   * PUT /conversations/:conversationId/read
   * Mark all messages in conversation as read
   */
  @Put(':conversationId/read')
  async markConversationAsRead(
    @Param('conversationId') conversationId: string,
    @Body() body: { userId: string },
  ) {
    try {
      const { userId } = body;

      if (!userId) {
        throw new BadRequestException('userId is required');
      }

      await this.chatService.markConversationAsRead(conversationId, userId);

      return { success: true };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to mark conversation as read',
      );
    }
  }

  /**
   * GET /conversations/user/:userId
   * Get all conversations for a user
   */
  @Get('user/:userId')
  async getConversationsForUser(
    @Param('userId') userId: string,
    @Query('limit') limit: string = '50',
  ) {
    try {
      const parsedLimit = Math.min(parseInt(limit) || 50, 100);

      const conversations = await this.chatService.getConversationsForUser(
        userId,
        parsedLimit,
      );

      return { conversations };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to fetch conversations',
      );
    }
  }
}

@Controller('messages')
export class DirectMessageController {
  constructor(private chatService: ChatService) {}

  /**
   * POST /messages
   * Save a direct message
   */
  @Post()
  async sendMessage(@Body() payload: DirectMessagePayload) {
    try {
      const { conversationId, senderId, receiverId, content } = payload;

      if (!conversationId || !senderId || !receiverId || !content) {
        throw new BadRequestException(
          'conversationId, senderId, receiverId, and content are required',
        );
      }

      const message = await this.chatService.saveDirectMessage(
        conversationId,
        senderId,
        receiverId,
        content,
      );

      return message;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to save message');
    }
  }

  /**
   * GET /messages/:messageId
   * Get a specific message
   */
  @Get(':messageId')
  async getMessage(@Param('messageId') messageId: string) {
    try {
      const message = await this.chatService.getMessageById(messageId);

      if (!message) {
        throw new NotFoundException('Message not found');
      }

      return message;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to fetch message');
    }
  }

  /**
   * PUT /messages/:messageId/read
   * Mark a message as read
   */
  @Put(':messageId/read')
  async markMessageAsRead(
    @Param('messageId') messageId: string,
    @Body() body: { userId: string },
  ) {
    try {
      const { userId } = body;

      if (!userId) {
        throw new BadRequestException('userId is required');
      }

      const message = await this.chatService.markDirectMessageAsRead(
        messageId,
        userId,
      );

      return message;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to mark message as read');
    }
  }

  /**
   * DELETE /messages/:messageId
   * Delete a message (soft delete)
   */
  @Delete(':messageId')
  async deleteMessage(
    @Param('messageId') messageId: string,
    @Body() body: { userId: string },
  ) {
    try {
      const { userId } = body;

      if (!userId) {
        throw new BadRequestException('userId is required');
      }

      const message = await this.chatService.deleteDirectMessage(
        messageId,
        userId,
      );

      return message;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to delete message');
    }
  }

  /**
   * GET /messages/unread/count/:userId
   * Get unread message count for a user
   */
  @Get('unread/count/:userId')
  async getUnreadCount(@Param('userId') userId: string) {
    try {
      const unreadCount = await this.chatService.getUnreadCount(userId);

      return { unreadCount };
    } catch (error) {
      throw new InternalServerErrorException('Failed to get unread count');
    }
  }

  /**
   * GET /messages/unread/per-conversation/:userId
   * Get unread count per conversation for a user
   */
  @Get('unread/per-conversation/:userId')
  async getUnreadPerConversation(@Param('userId') userId: string) {
    try {
      const data = await this.chatService.getUnreadCountPerConversation(userId);

      return { conversations: data };
    } catch (error) {
      throw new InternalServerErrorException(
        'Failed to get unread count per conversation',
      );
    }
  }
}
