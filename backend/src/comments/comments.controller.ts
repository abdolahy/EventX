import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { DeleteCommentQueryDto } from './dto/delete-comment-query.dto';

@ApiTags('Comments')
@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post('comments')
  @ApiOperation({ summary: 'Create a comment for an event' })
  create(@Body() dto: CreateCommentDto) {
    return this.commentsService.create(dto);
  }

  @Get('events/:eventId/comments')
  @ApiOperation({ summary: 'List comments for an event' })
  findByEvent(@Param('eventId', ParseUUIDPipe) eventId: string) {
    return this.commentsService.findByEvent(eventId);
  }

  @Delete('comments/:id')
  @ApiOperation({ summary: 'Delete a comment' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: DeleteCommentQueryDto,
  ) {
    return this.commentsService.remove(id, query.userId);
  }
}
