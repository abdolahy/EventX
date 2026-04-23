import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { SendFriendRequestDto } from './dto/send-friend-request.dto';
import { OnlinePresenceService } from './online-presence.service';

@Injectable()
export class FriendsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
    private readonly onlinePresenceService: OnlinePresenceService,
  ) {}

  async sendFriendRequest(currentUserId: string, dto: SendFriendRequestDto) {
    const { receiverId } = dto;

    if (currentUserId === receiverId) {
      throw new BadRequestException('Cannot send friend request to yourself');
    }

    const receiver = await this.prisma.user.findUnique({
      where: { id: receiverId },
    });

    if (!receiver) {
      throw new NotFoundException('User not found');
    }

    const existingFriendship = await this.prisma.friendship.findUnique({
      where: {
        requesterId_receiverId: {
          requesterId: currentUserId,
          receiverId,
        },
      },
    });

    if (existingFriendship) {
      if (existingFriendship.status === 'PENDING') {
        throw new BadRequestException('Friend request already sent');
      } else if (existingFriendship.status === 'ACCEPTED') {
        throw new BadRequestException('Already friends');
      }
    }

    const reverseRequest = await this.prisma.friendship.findUnique({
      where: {
        requesterId_receiverId: {
          requesterId: receiverId,
          receiverId: currentUserId,
        },
      },
    });

    if (reverseRequest && reverseRequest.status === 'ACCEPTED') {
      throw new BadRequestException('Already friends');
    }

    const friendship = await this.prisma.friendship.create({
      data: {
        requesterId: currentUserId,
        receiverId,
        status: 'PENDING',
      },
      include: {
        requester: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
      },
    });


    // hadi dyalk a ayoub ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
    // +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
    await this.notificationsService.create({
      userId: receiverId,
      type: 'GENERAL',
      title: 'New Friend Request',
      message: `${friendship.requester.firstName} ${friendship.requester.lastName} sent you a friend request`,
      metadata: {
        friendshipId: friendship.id,
        requesterId: currentUserId,
      },
    });

    // +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

    return friendship;
  }

  async acceptFriendRequest(currentUserId: string, friendshipId: string) {
    const friendship = await this.prisma.friendship.findUnique({
      where: { id: friendshipId },
      include: {
        requester: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
        receiver: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
      },
    });

    if (!friendship) {
      throw new NotFoundException('Friend request not found');
    }

    if (friendship.receiverId !== currentUserId) {
      throw new BadRequestException('You can only accept your own requests');
    }

    if (friendship.status !== 'PENDING') {
      throw new BadRequestException('This request is no longer pending');
    }

    const updated = await this.prisma.friendship.update({
      where: { id: friendshipId },
      data: { status: 'ACCEPTED' },
      include: {
        requester: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
        receiver: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
      },
    });

    await this.notificationsService.create({
      userId: friendship.requesterId,
      type: 'GENERAL',
      title: 'Friend Request Accepted',
      message: `${updated.receiver.firstName} ${updated.receiver.lastName} accepted your friend request`,
      metadata: {
        friendshipId: friendship.id,
      },
    });

    return updated;
  }

  async rejectFriendRequest(currentUserId: string, friendshipId: string) {
    const friendship = await this.prisma.friendship.findUnique({
      where: { id: friendshipId },
    });

    if (!friendship) {
      throw new NotFoundException('Friend request not found');
    }

    if (friendship.receiverId !== currentUserId && friendship.requesterId !== currentUserId) {
      throw new BadRequestException('You can only reject or cancel your own requests');
    }

    if (friendship.status !== 'PENDING') {
      throw new BadRequestException('This request is no longer pending');
    }

    await this.prisma.friendship.delete({
      where: { id: friendshipId },
    });

    return { message: 'Friend request rejected' };
  }

  async getPendingRequests(currentUserId: string) {
    return this.prisma.friendship.findMany({
      where: {
        OR: [
          { receiverId: currentUserId, status: 'PENDING' },
          { requesterId: currentUserId, status: 'PENDING' },
        ],
      },
      include: {
        requester: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            email: true,
          },
        },
        receiver: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
  


  // ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
  // imken lik takhod flags men hna bach tchof wach friends wlla la +++++++++++++
  async getFriends(userId: string) {
    const friendships = await this.prisma.friendship.findMany({
      where: {
        OR: [
          { requesterId: userId, status: 'ACCEPTED' },
          { receiverId: userId, status: 'ACCEPTED' },
        ],
      },
      include: {
        requester: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            email: true,
          },
        },
        receiver: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const friends = friendships.map((f: any) => ({
      friendshipId: f.id,
      friend:
        f.requesterId === userId ? f.receiver : f.requester,
      connectedAt: f.createdAt,
    }));

    const onlineByUserId = this.onlinePresenceService.getOnlineMap(
      friends.map((entry: any) => entry.friend.id),
    );

    return friends.map((entry: any) => ({
      ...entry,
      isOnline: onlineByUserId.get(entry.friend.id) ?? false,
    }));
  }

  async removeFriend(currentUserId: string, friendId: string) {
    const friendship = await this.prisma.friendship.findFirst({
      where: {
        status: 'ACCEPTED',
        OR: [
          { requesterId: currentUserId, receiverId: friendId },
          { requesterId: friendId, receiverId: currentUserId },
        ],
      },
    });

    if (!friendship) {
      throw new NotFoundException('Friendship not found');
    }

    await this.prisma.friendship.delete({
      where: { id: friendship.id },
    });

    return { message: 'Friend removed successfully' };
  }


  // or you can use this bach tchof wach 2 users are friends ++++++++++++++++++++++++++++++++++++
  async areFriends(userId1: string, userId2: string): Promise<boolean> {
    const friendship = await this.prisma.friendship.findFirst({
      where: {
        status: 'ACCEPTED',
        OR: [
          { requesterId: userId1, receiverId: userId2 },
          { requesterId: userId2, receiverId: userId1 },
        ],
      },
    });
    // +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

    return !!friendship;
  }
}
