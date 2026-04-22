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
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { DeleteCommentQueryDto } from './dto/delete-comment-query.dto';
import { ListCommentsQueryDto } from './dto/list-comments-query.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { VoteCommentDto } from './dto/vote-comment.dto';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Comments')
@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post('comments')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a comment for an event' })
  create(@Body() dto: CreateCommentDto, @CurrentUser() user: any) {
    return this.commentsService.create(dto, user.id);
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
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Edit a comment' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCommentDto,
    @CurrentUser() user: any,
  ) {
    return this.commentsService.update(id, dto, user.id);
  }

  @Post('comments/:id/vote')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Upvote or downvote a comment' })
  vote(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: VoteCommentDto,
    @CurrentUser() user: any,
  ) {
    return this.commentsService.vote(id, dto, user.id);
  }

  @Delete('comments/:id')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Delete a comment (author, or any SUPER_ADMIN)' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: DeleteCommentQueryDto,
    @CurrentUser() user?: any,
  ) {
    const requesterId = user?.id ?? query.userId;
    return this.commentsService.remove(id, requesterId, user?.role);
  }
}
