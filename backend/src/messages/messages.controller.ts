import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateDirectMessageDto } from './dto/create-direct-message.dto';
import { ListConversationQueryDto } from './dto/list-conversation-query.dto';
import { MessagesService } from './messages.service';

@ApiTags('Messages')
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  @ApiOperation({ summary: 'Send a direct message to another user' })
  create(@Body() dto: CreateDirectMessageDto) {
    return this.messagesService.create(dto);
  }

  @Get('conversation')
  @ApiOperation({ summary: 'Get direct messages between two users' })
  listConversation(@Query() query: ListConversationQueryDto) {
    return this.messagesService.listConversation(query);
  }

  @Get('inbox/:userId')
  @ApiOperation({ summary: 'List latest message per conversation peer' })
  listInbox(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.messagesService.listInbox(userId);
  }
}
