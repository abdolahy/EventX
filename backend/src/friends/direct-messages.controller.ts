import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  Query,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { DirectMessagesService } from './direct-messages.service';
import { User } from '@prisma/client';

@Controller('friends')
@UseGuards(JwtAuthGuard)
export class DirectMessagesController {
  constructor(private directMessagesService: DirectMessagesService) {}

  /**
   * GET /friends/:friendId/chat
   * Get or create conversation with a friend
   */
  @Get(':friendId/chat')
  async getOrCreateConversation(
    @CurrentUser() user: User,
    @Param('friendId') friendId: string,
  ) {
    return this.directMessagesService.getOrCreateConversationWithValidation(
      user.id,
      friendId,
    );
  }

  /**
   * GET /friends/:friendId/messages
   * Get message history with a friend
   */
  @Get(':friendId/messages')
  async getMessages(
    @CurrentUser() user: User,
    @Param('friendId') friendId: string,
    @Query('limit') limit: string = '20',
    @Query('cursor') cursor?: string,
  ) {
    const parsedLimit = Math.min(parseInt(limit) || 20, 100); // Max 100

    return this.directMessagesService.getDirectMessageHistoryWithValidation(
      user.id,
      friendId,
      parsedLimit,
      cursor,
    );
  }

  /**
   * POST /friends/:friendId/messages
   * Send a direct message (REST fallback if WebSocket unavailable)
   */
  @Post(':friendId/messages')
  async sendMessage(
    @CurrentUser() user: User,
    @Param('friendId') friendId: string,
    @Body() body: { content: string },
  ) {
    if (!body.content || body.content.trim().length === 0) {
      throw new BadRequestException('Message content cannot be empty');
    }

    return this.directMessagesService.sendDirectMessageWithValidation(
      user.id,
      friendId,
      body.content,
    );
  }

  /**
   * PUT /friends/messages/:messageId/read
   * Mark a message as read
   */
  @Put('messages/:messageId/read')
  async markMessageAsRead(
    @CurrentUser() user: User,
    @Param('messageId') messageId: string,
  ) {
    return this.directMessagesService.markMessageAsReadWithValidation(
      messageId,
      user.id,
    );
  }

  /**
   * PUT /friends/messages/conversation/:conversationId/read
   * Mark all messages in a conversation as read
   */
  @Put('messages/conversation/:conversationId/read')
  async markConversationAsRead(
    @CurrentUser() user: User,
    @Param('conversationId') conversationId: string,
  ) {
    return this.directMessagesService.markConversationAsReadWithValidation(
      conversationId,
      user.id,
    );
  }

  /**
   * GET /friends/messages/unread/count
   * Get total unread message count
   */
  @Get('messages/unread/count')
  async getUnreadCount(@CurrentUser() user: User) {
    const count = await this.directMessagesService.getUnreadCount(user.id);
    return { unreadCount: count };
  }

  /**
   * GET /friends/messages/unread/per-conversation
   * Get unread count per conversation
   */
  @Get('messages/unread/per-conversation')
  async getUnreadPerConversation(@CurrentUser() user: User) {
    const data =
      await this.directMessagesService.getUnreadCountPerConversation(user.id);
    return { conversations: data };
  }

  /**
   * DELETE /friends/messages/:messageId
   * Delete a message (soft delete)
   */
  @Delete('messages/:messageId')
  async deleteMessage(
    @CurrentUser() user: User,
    @Param('messageId') messageId: string,
  ) {
    return this.directMessagesService.deleteDirectMessageWithValidation(
      messageId,
      user.id,
    );
  }

  /**
   * GET /friends/conversations
   * List all conversations for current user
   */
  @Get('conversations')
  async getConversations(
    @CurrentUser() user: User,
    @Query('limit') limit: string = '50',
  ) {
    const parsedLimit = Math.min(parseInt(limit) || 50, 100);
    return this.directMessagesService.getConversationsForUser(
      user.id,
      parsedLimit,
    );
  }
}
