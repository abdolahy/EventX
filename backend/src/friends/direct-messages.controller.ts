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

  @Get(':friendId/messages')
  async getMessages(
    @CurrentUser() user: User,
    @Param('friendId') friendId: string,
    @Query('limit') limit: string = '20',
    @Query('cursor') cursor?: string,
  ) {
    const parsedLimit = Math.min(parseInt(limit) || 20, 100);

    return this.directMessagesService.getDirectMessageHistoryWithValidation(
      user.id,
      friendId,
      parsedLimit,
      cursor,
    );
  }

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

  @Get('messages/unread/count')
  async getUnreadCount(@CurrentUser() user: User) {
    const count = await this.directMessagesService.getUnreadCount(user.id);
    return { unreadCount: count };
  }

  @Get('messages/unread/per-conversation')
  async getUnreadPerConversation(@CurrentUser() user: User) {
    const data =
      await this.directMessagesService.getUnreadCountPerConversation(user.id);
    return { conversations: data };
  }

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
