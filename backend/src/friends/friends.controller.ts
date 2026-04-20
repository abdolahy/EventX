import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  UseGuards,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FriendsService } from './friends.service';
import { SendFriendRequestDto } from './dto/send-friend-request.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { OnlinePresenceService } from './online-presence.service';

@ApiTags('Friends')
@Controller('friends')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FriendsController {
  constructor(
    private readonly friendsService: FriendsService,
    private readonly onlinePresenceService: OnlinePresenceService,
  ) {}

  @Post('presence/ping')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Heartbeat to mark current user online' })
  pingPresence(@CurrentUser() user: any) {
    this.onlinePresenceService.ping(user.id);
    return { success: true, isOnline: true };
  }

  @Post('requests')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Send a friend request to another user' })
  sendFriendRequest(
    @CurrentUser() user: any,
    @Body() dto: SendFriendRequestDto,
  ) {
    return this.friendsService.sendFriendRequest(user.id, dto);
  }

  @Post('requests/:friendshipId/accept')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Accept a pending friend request' })
  acceptFriendRequest(
    @CurrentUser() user: any,
    @Param('friendshipId', ParseUUIDPipe) friendshipId: string,
  ) {
    return this.friendsService.acceptFriendRequest(user.id, friendshipId);
  }

  @Delete('requests/:friendshipId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reject or cancel a friend request' })
  rejectFriendRequest(
    @CurrentUser() user: any,
    @Param('friendshipId', ParseUUIDPipe) friendshipId: string,
  ) {
    return this.friendsService.rejectFriendRequest(user.id, friendshipId);
  }

  @Get('requests/pending')
  @ApiOperation({ summary: 'Get all pending friend requests for current user' })
  getPendingRequests(@CurrentUser() user: any) {
    return this.friendsService.getPendingRequests(user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get list of accepted friends' })
  getFriends(@CurrentUser() user: any) {
    return this.friendsService.getFriends(user.id);
  }

  @Delete(':friendId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remove a friend' })
  removeFriend(
    @CurrentUser() user: any,
    @Param('friendId', ParseUUIDPipe) friendId: string,
  ) {
    return this.friendsService.removeFriend(user.id, friendId);
  }


  // ta hadi i9dr tnf3ak //////////////////////////////////////////
  // hadi ahssan haja bach tcheki wach l users friends wlla la
  @Get('check/:userId')
  @ApiOperation({ summary: 'Check if you are friends with a user' })
  areFriends(
    @CurrentUser() user: any,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.friendsService.areFriends(user.id, userId);
  }
}