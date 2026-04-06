import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { DeleteCommentQueryDto } from './dto/delete-comment-query.dto';
import { ListCommentsQueryDto } from './dto/list-comments-query.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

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
  findByEvent(
    @Param('eventId', ParseUUIDPipe) eventId: string,
    @Query() query: ListCommentsQueryDto,
  ) {
    return this.commentsService.findByEvent(eventId, query);
  }

  @Patch('comments/:id')
  @ApiOperation({ summary: 'Edit a comment' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCommentDto,
  ) {
    return this.commentsService.update(id, dto);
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
