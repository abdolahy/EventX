import { Controller, Get, Post, Patch, Delete, Body, Param, Headers, ParseUUIDPipe, UnauthorizedException, BadRequestException, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { OrganizationsService } from '../organizations/organizations.service';
import { UsersService } from '../users/users.service';
import { EventsService } from '../events/events.service';
import { CommentsService } from '../comments/comments.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly organizationsService: OrganizationsService,
    private readonly usersService: UsersService,
    private readonly eventsService: EventsService,
    private readonly commentsService: CommentsService,
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  private requireAdmin(adminUsername: string | undefined): string {
    const username = adminUsername?.trim() ?? '';
    if (!username || !this.adminService.isAdmin(username)) {
      throw new UnauthorizedException('Admin access required');
    }
    return username;
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Admin login with username and password' })
  async adminLogin(@Body() body: { username: string; password: string }) {
    const username = body.username?.trim() ?? '';
    const password = body.password;
    
    if (!username || !password) {
      throw new UnauthorizedException('Username and password are required');
    }

    const isValid = this.adminService.validateAdminCredentials(username, password);
    
    if (!isValid) {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    return {
      success: true,
      username,
      message: `Welcome, ${username}!`,
    };
  }

  @Public()
  @Get('list')
  @ApiOperation({ summary: 'Get list of admin usernames' })
  getAdminUsernames() {
    return {
      admins: this.adminService.getAdminUsernames(),
    };
  }

  @Public()
  @Post('verify')
  @ApiOperation({ summary: 'Check if a username is an admin' })
  verifyAdmin(@Body() body: { username: string }) {
    const username = body.username?.trim() ?? '';
    return {
      isAdmin: this.adminService.isAdmin(username),
      username,
    };
  }

  @Public()
  @Get('stats')
  @ApiOperation({ summary: '[Admin] Get site statistics' })
  async getSiteStats(@Headers('x-admin-username') adminUsername: string) {
    this.requireAdmin(adminUsername);
    
    const [
      totalUsers,
      totalOrgs,
      totalEvents,
      totalComments,
      totalBookings,
      pendingOrgs,
      bannedUsers,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.organizationProfile.count(),
      this.prisma.event.count(),
      this.prisma.eventComment.count(),
      this.prisma.booking.count(),
      this.prisma.organizationProfile.count({ where: { approvalStatus: 'PENDING' } }),
      this.prisma.user.count({ where: { isBanned: true } }),
    ]);

    return {
      users: { total: totalUsers, banned: bannedUsers },
      organizations: { total: totalOrgs, pending: pendingOrgs },
      events: { total: totalEvents },
      comments: { total: totalComments },
      bookings: { total: totalBookings },
    };
  }

  @Public()
  @Get('users')
  @ApiOperation({ summary: '[Admin] List all users' })
  async listAllUsers(@Headers('x-admin-username') adminUsername: string) {
    this.requireAdmin(adminUsername);
    return this.usersService.findAll({});
  }

  @Public()
  @Get('users/deleted-comments')
  @ApiOperation({ summary: '[Admin] List deleted comments for moderation review' })
  async listDeletedComments(
    @Headers('x-admin-username') adminUsername: string,
    @Query('status') status?: string,
  ) {
    this.requireAdmin(adminUsername);
    return this.commentsService.listDeletedCommentsForAdmin(status);
  }

  @Public()
  @Patch('users/deleted-comments/:commentId')
  @ApiOperation({ summary: '[Admin] Approve or revert a deleted comment moderation decision' })
  async reviewDeletedComment(
    @Param('commentId', ParseUUIDPipe) commentId: string,
    @Headers('x-admin-username') adminUsername: string,
    @Body() body: { action: 'APPROVE' | 'REVERT' },
  ) {
    const reviewer = this.requireAdmin(adminUsername);
    if (!body.action || !['APPROVE', 'REVERT'].includes(body.action)) {
      throw new BadRequestException('action must be APPROVE or REVERT');
    }

    return this.commentsService.reviewDeletedComment(
      commentId,
      body.action,
      reviewer,
    );
  }

  @Public()
  @Get('users/:id')
  @ApiOperation({ summary: '[Admin] Get user details with events and comments' })
  async getUserDetails(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-admin-username') adminUsername: string,
  ) {
    this.requireAdmin(adminUsername);
    
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        organizationProfile: true,
        events: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        comments: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: {
            event: { select: { id: true, title: true } },
          },
        },
        bookings: {
          include: {
            event: { select: { id: true, title: true, startTime: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        _count: {
          select: {
            events: true,
            comments: true,
            bookings: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  @Public()
  @Get('organizations/approved')
  @ApiOperation({ summary: '[Admin] List all approved organizations' })
  listApprovedOrganizations(@Headers('x-admin-username') adminUsername: string) {
    this.requireAdmin(adminUsername);
    return this.organizationsService.listApproved();
  }

  @Public()
  @Get('organizations/:id')
  @ApiOperation({ summary: '[Admin] Get organization details with events and comments' })
  async getOrgDetails(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-admin-username') adminUsername: string,
  ) {
    this.requireAdmin(adminUsername);
    
    const org = await this.prisma.organizationProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            username: true,
            isBanned: true,
          },
          include: {
            events: {
              orderBy: { createdAt: 'desc' },
              include: {
                _count: {
                  select: {
                    comments: true,
                    bookings: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!org) {
      throw new UnauthorizedException('Organization not found');
    }

    // Get all comments from this org's user events
    const eventIds = org.user.events.map(e => e.id);
    const comments = await this.prisma.eventComment.findMany({
      where: { eventId: { in: eventIds } },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, username: true } },
        event: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return { ...org, comments };
  }

  @Public()
  @Get('organizations')
  @ApiOperation({ summary: '[Admin] List all organizations' })
  listAllOrganizations(@Headers('x-admin-username') adminUsername: string) {
    this.requireAdmin(adminUsername);
    return this.organizationsService.listAll();
  }

  @Public()
  @Patch('organizations/:id/ban')
  @ApiOperation({ summary: '[Admin] Ban an organization and its user' })
  banOrganization(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-admin-username') adminUsername: string,
  ) {
    const reviewer = this.requireAdmin(adminUsername);
    return this.organizationsService.ban(id, reviewer);
  }

  @Public()
  @Patch('organizations/:id/review')
  @ApiOperation({ summary: '[Admin] Approve or reject an organization' })
  reviewOrganization(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-admin-username') adminUsername: string,
    @Body() body: { status: 'APPROVED' | 'REJECTED' },
  ) {
    const reviewer = this.requireAdmin(adminUsername);
    if (!body.status || !['APPROVED', 'REJECTED'].includes(body.status)) {
      throw new BadRequestException('status must be APPROVED or REJECTED');
    }
    return this.organizationsService.review(id, body.status, reviewer);
  }

  @Public()
  @Patch('organizations/:id/unban')
  @ApiOperation({ summary: '[Admin] Unban an organization and its user' })
  unbanOrganization(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-admin-username') adminUsername: string,
  ) {
    const reviewer = this.requireAdmin(adminUsername);
    return this.organizationsService.unban(id, reviewer);
  }

  @Public()
  @Patch('users/:id/unban')
  @ApiOperation({ summary: '[Admin] Unban a user' })
  async unbanUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-admin-username') adminUsername: string,
  ) {
    this.requireAdmin(adminUsername);
    const user = await this.usersService.unbanUser(id);
    return { success: true, user, message: 'User has been unbanned' };
  }

  @Public()
  @Delete('comments/:id')
  @ApiOperation({ summary: '[Admin] Delete a comment' })
  async deleteComment(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-admin-username') adminUsername: string,
  ) {
    this.requireAdmin(adminUsername);
    
    const comment = await this.prisma.eventComment.findUnique({
      where: { id },
      include: { event: { select: { id: true, title: true } } },
    });

    if (!comment) {
      throw new UnauthorizedException('Comment not found');
    }

    const commentUserId = comment.userId;
    const commentContent = comment.content.slice(0, 100);
    const eventTitle = comment.event?.title || 'Unknown Event';

    await this.prisma.eventComment.delete({ where: { id } });

    // Notify the user whose comment was deleted
    if (commentUserId) {
      await this.notificationsService.create({
        userId: commentUserId,
        type: 'COMMENT_DELETED',
        title: 'Comment Deleted by Admin',
        message: `Your comment on "${eventTitle}" has been removed by an administrator.`,
        metadata: {
          kind: 'COMMENT_DELETED',
          commentId: id,
          eventId: comment.event?.id,
          eventTitle,
          deletedBy: 'admin',
          deletedAt: new Date().toISOString(),
        },
      });
    }

    return { success: true, message: 'Comment deleted by admin' };
  }
}
