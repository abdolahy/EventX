import { Controller, Get, Post, Patch, Delete, Body, Param, Headers, ParseUUIDPipe, UnauthorizedException, BadRequestException, NotFoundException, Query, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { OrganizationsService } from '../organizations/organizations.service';
import { UsersService } from '../users/users.service';
import { EventsService } from '../events/events.service';
import { CommentsService } from '../comments/comments.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { MessagesService } from '../messages/messages.service';
import { Public } from '../auth/decorators/public.decorator';

const MODERATION_TIMEOUT_MS_DEFAULT = 5000;
const LEGACY_DELETED_COMMENT_PLACEHOLDER = 'Delete comment';

@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  private readonly logger = new Logger(AdminController.name);

  constructor(
    private readonly adminService: AdminService,
    private readonly organizationsService: OrganizationsService,
    private readonly usersService: UsersService,
    private readonly eventsService: EventsService,
    private readonly commentsService: CommentsService,
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
    private readonly messagesService: MessagesService,
    private readonly configService: ConfigService,
  ) {}

  private requireAdmin(adminUsername: string | undefined): string {
    const username = adminUsername?.trim() ?? '';
    if (!username || !this.adminService.isAdmin(username)) {
      throw new UnauthorizedException('Admin access required');
    }
    return username;
  }

  private parsePositiveInt(
    value: string | undefined,
    fallback: number,
    max: number,
  ) {
    const parsed = Number.parseInt(value ?? '', 10);
    if (!Number.isFinite(parsed) || parsed < 1) {
      return fallback;
    }

    return Math.min(parsed, max);
  }

  private getJsonObject(value: unknown): Record<string, unknown> | null {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return null;
    }

    return value as Record<string, unknown>;
  }

  private isStrictTrue(value: unknown): boolean {
    return value === true;
  }

  private async submitModerationFeedback(
    text: string,
    originalResult: 'ok' | 'ko',
  ): Promise<void> {
    const serviceUrl = this.configService
      .get<string>('MODERATION_SERVICE_URL')
      ?.trim();

    if (!serviceUrl) {
      this.logger.warn(
        'MODERATION_SERVICE_URL not configured — skipping moderation feedback',
      );
      return;
    }

    const timeoutCandidate = Number(
      this.configService.get<string>('MODERATION_TIMEOUT_MS') ??
        String(MODERATION_TIMEOUT_MS_DEFAULT),
    );
    const timeoutMs =
      Number.isFinite(timeoutCandidate) && timeoutCandidate > 0
        ? timeoutCandidate
        : MODERATION_TIMEOUT_MS_DEFAULT;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(`${serviceUrl}/api/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          original_result: originalResult,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        this.logger.warn(
          `Moderation feedback endpoint returned HTTP ${response.status}`,
        );
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Moderation feedback call failed: ${message}`);
    } finally {
      clearTimeout(timer);
    }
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
  @Patch('users/:id/ban')
  @ApiOperation({ summary: '[Admin] Ban a user' })
  async banUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-admin-username') adminUsername: string,
  ) {
    this.requireAdmin(adminUsername);

    const target = await this.usersService.findByIdOrThrow(id);
    if (target.role === 'SUPER_ADMIN') {
      throw new BadRequestException('Cannot ban a super admin user');
    }

    const user = await this.usersService.banUser(id);
    return { success: true, user, message: 'User has been banned' };
  }

  @Public()
  @Patch('users/:id/unban')
  @ApiOperation({ summary: '[Admin] Unban a user' })
  async unbanUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-admin-username') adminUsername: string,
  ) {
    this.requireAdmin(adminUsername);

    const target = await this.usersService.findByIdOrThrow(id);
    if (target.role === 'SUPER_ADMIN') {
      throw new BadRequestException('Cannot unban a super admin user');
    }

    const user = await this.usersService.unbanUser(id);
    
    // Notify the user
    await this.notificationsService.create({
      userId: id,
      type: 'GENERAL',
      title: 'Account Unbanned',
      message: 'Your account has been unbanned by an administrator.',
      metadata: {
        kind: 'ADMIN_UNBAN',
        unbannedBy: adminUsername,
        unbannedAt: new Date().toISOString(),
      },
    });
    
    return { success: true, user, message: 'User has been unbanned' };
  }

  @Public()
  @Post('users/:id/warn')
  @ApiOperation({ summary: '[Admin] Issue a warning to a user' })
  async warnUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-admin-username') adminUsername: string,
    @Body() body: { reason: string },
  ) {
    this.requireAdmin(adminUsername);

    const target = await this.usersService.findByIdOrThrow(id);
    if (target.role === 'SUPER_ADMIN') {
      throw new BadRequestException('Cannot warn a super admin user');
    }

    const reason = body.reason?.trim() || 'Violation of community guidelines';

    // Increment offense count
    await this.prisma.user.update({
      where: { id },
      data: {
        moderationOffenseCount: { increment: 1 },
      },
    });

    // Notify the user
    await this.notificationsService.create({
      userId: id,
      type: 'GENERAL',
      title: 'Warning from Administrator',
      message: `You have received a warning: ${reason}`,
      metadata: {
        kind: 'ADMIN_WARNING',
        reason,
        warnedBy: adminUsername,
        warnedAt: new Date().toISOString(),
      },
    });

    return { success: true, message: 'Warning issued to user' };
  }

  @Public()
  @Get('users/:id/activity')
  @ApiOperation({ summary: '[Admin] Get user activity (events, comments, bookings)' })
  async getUserActivity(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-admin-username') adminUsername: string,
  ) {
    this.requireAdmin(adminUsername);

    const user = await this.usersService.findByIdOrThrow(id);

    // Get user's events
    const events = await this.prisma.event.findMany({
      where: { organizerId: id },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: {
        id: true,
        title: true,
        status: true,
        startTime: true,
        createdAt: true,
        _count: {
          select: { comments: true, bookings: true },
        },
      },
    });

    // Get user's comments
    const comments = await this.prisma.eventComment.findMany({
      where: { userId: id },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        event: { select: { id: true, title: true } },
      },
    });

    // Get user's bookings
    const bookings = await this.prisma.booking.findMany({
      where: { userId: id },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        event: { select: { id: true, title: true, startTime: true } },
      },
    });

    // Get deleted comments
    const deletedComments = await this.prisma.deletedComment.findMany({
      where: { userId: id },
      orderBy: { deletedAt: 'desc' },
      take: 20,
      include: {
        comment: {
          include: {
            event: { select: { id: true, title: true } },
          },
        },
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isBanned: user.isBanned,
        isOrganizer: user.isOrganizer,
        moderationScore: user.moderationScore,
        moderationOffenseCount: user.moderationOffenseCount,
        commentTimeoutUntil: user.commentTimeoutUntil,
        commentBanUntil: user.commentBanUntil,
        createdAt: user.createdAt,
      },
      events,
      comments,
      bookings,
      deletedComments,
      stats: {
        totalEvents: events.length,
        totalComments: comments.length,
        totalBookings: bookings.length,
        deletedCommentCount: deletedComments.length,
      },
    };
  }

  @Public()
  @Get('moderation/users')
  @ApiOperation({ summary: '[Admin] List users for moderation actions' })
  async listModerationUsers(
    @Headers('x-admin-username') adminUsername: string,
    @Query('search') search?: string,
  ) {
    this.requireAdmin(adminUsername);

    const normalizedSearch = search?.trim();

    return this.prisma.user.findMany({
      where: normalizedSearch
        ? {
            OR: [
              { username: { contains: normalizedSearch, mode: 'insensitive' } },
              { firstName: { contains: normalizedSearch, mode: 'insensitive' } },
              { lastName: { contains: normalizedSearch, mode: 'insensitive' } },
              { email: { contains: normalizedSearch, mode: 'insensitive' } },
            ],
          }
        : undefined,
      orderBy: [{ isBanned: 'desc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        role: true,
        isOrganizer: true,
        onboardingCompleted: true,
        isBanned: true,
        moderationScore: true,
        moderationOffenseCount: true,
        commentTimeoutUntil: true,
        commentBanUntil: true,
        createdAt: true,
      },
    });
  }

  @Public()
  @Get('moderation/deleted-comments')
  @ApiOperation({ summary: '[Admin] List deleted comments for moderation review' })
  async listDeletedComments(
    @Headers('x-admin-username') adminUsername: string,
    @Query('page') pageQuery?: string,
    @Query('limit') limitQuery?: string,
  ) {
    this.requireAdmin(adminUsername);

    const page = this.parsePositiveInt(pageQuery, 1, 10_000);
    const limit = this.parsePositiveInt(limitQuery, 20, 100);
    const skip = (page - 1) * limit;

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.deletedComment.findMany({
        skip,
        take: limit,
        orderBy: { deletedAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              username: true,
              firstName: true,
              lastName: true,
            },
          },
          comment: {
            include: {
              event: {
                select: {
                  id: true,
                  title: true,
                },
              },
              user: {
                select: {
                  id: true,
                  username: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      }),
      this.prisma.deletedComment.count(),
    ]);

    return {
      data: rows,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  @Public()
  @Get('moderation/flagged-comments')
  @ApiOperation({ summary: '[Admin] List comments flagged by moderation system' })
  async listFlaggedComments(
    @Headers('x-admin-username') adminUsername: string,
    @Query('limit') limitQuery?: string,
  ) {
    this.requireAdmin(adminUsername);

    const limit = this.parsePositiveInt(limitQuery, 50, 200);

    const notifications = await this.prisma.notification.findMany({
      where: {
        type: 'GENERAL',
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 1000,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    const moderationNotifications = notifications
      .map((notification) => {
        const metadata = this.getJsonObject(notification.metadata);
        if (!metadata) {
          return null;
        }

        if (metadata.kind !== 'COMMENT_MODERATION') {
          return null;
        }

        const commentId = metadata.commentId;
        if (typeof commentId !== 'string' || !commentId) {
          return null;
        }

        return {
          id: notification.id,
          createdAt: notification.createdAt,
          user: notification.user,
          commentId,
          action: typeof metadata.action === 'string' ? metadata.action : null,
          reason: typeof metadata.reason === 'string' ? metadata.reason : null,
          offenseCount:
            typeof metadata.offenseCount === 'number'
              ? metadata.offenseCount
              : null,
          timeoutUntil:
            typeof metadata.timeoutUntil === 'string'
              ? metadata.timeoutUntil
              : null,
          commentBanUntil:
            typeof metadata.commentBanUntil === 'string'
              ? metadata.commentBanUntil
              : null,
          eventId: typeof metadata.eventId === 'string' ? metadata.eventId : null,
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    if (!moderationNotifications.length) {
      return { data: [] };
    }

    const commentIds = Array.from(
      new Set(moderationNotifications.map((entry) => entry.commentId)),
    );

    const comments = await this.prisma.eventComment.findMany({
      where: {
        id: {
          in: commentIds,
        },
      },
      include: {
        event: {
          select: {
            id: true,
            title: true,
          },
        },
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        deletedComment: true,
      },
    });

    const commentById = new Map(comments.map((comment) => [comment.id, comment]));

    const data = moderationNotifications
      .map((entry) => ({
        id: entry.id,
        createdAt: entry.createdAt,
        action: entry.action,
        reason: entry.reason,
        offenseCount: entry.offenseCount,
        timeoutUntil: entry.timeoutUntil,
        commentBanUntil: entry.commentBanUntil,
        metadataEventId: entry.eventId,
        user: entry.user,
        comment: commentById.get(entry.commentId) ?? null,
      }))
      .slice(0, limit);

    return { data };
  }

  @Public()
  @Get('moderation/reports')
  @ApiOperation({ summary: '[Admin] List user reports with target details' })
  async listReports(
    @Headers('x-admin-username') adminUsername: string,
    @Query('page') pageQuery?: string,
    @Query('limit') limitQuery?: string,
    @Query('status') statusQuery?: string,
    @Query('targetType') targetTypeQuery?: string,
  ) {
    this.requireAdmin(adminUsername);

    const allowedStatuses = ['OPEN', 'REVIEWED', 'RESOLVED'] as const;
    const allowedTargetTypes = ['COMMENT', 'MESSAGE', 'USER'] as const;

    const normalizedStatus = statusQuery?.toUpperCase();
    if (normalizedStatus && !allowedStatuses.includes(normalizedStatus as any)) {
      throw new BadRequestException('Invalid report status filter');
    }

    const normalizedTargetType = targetTypeQuery?.toUpperCase();
    if (
      normalizedTargetType &&
      !allowedTargetTypes.includes(normalizedTargetType as any)
    ) {
      throw new BadRequestException('Invalid report target type filter');
    }

    const page = this.parsePositiveInt(pageQuery, 1, 10_000);
    const limit = this.parsePositiveInt(limitQuery, 20, 100);
    const skip = (page - 1) * limit;

    const where: any = {};
    if (normalizedStatus) {
      where.status = normalizedStatus;
    }
    if (normalizedTargetType) {
      where.targetType = normalizedTargetType;
    }

    const [reports, total] = await this.prisma.$transaction([
      this.prisma.report.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          reporter: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      }),
      this.prisma.report.count({ where }),
    ]);

    const commentTargetIds = Array.from(
      new Set(
        reports
          .filter((report) => report.targetType === 'COMMENT')
          .map((report) => report.targetId),
      ),
    );
    const messageTargetIds = Array.from(
      new Set(
        reports
          .filter((report) => report.targetType === 'MESSAGE')
          .map((report) => report.targetId),
      ),
    );
    const userTargetIds = Array.from(
      new Set(
        reports
          .filter((report) => report.targetType === 'USER')
          .map((report) => report.targetId),
      ),
    );

    const [commentTargets, messageTargets, userTargets] = await Promise.all([
      commentTargetIds.length
        ? this.prisma.eventComment.findMany({
            where: { id: { in: commentTargetIds } },
            include: {
              event: { select: { id: true, title: true } },
              user: {
                select: {
                  id: true,
                  username: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          })
        : Promise.resolve([]),
      this.messagesService.findByIdsForAdmin(messageTargetIds),
      userTargetIds.length
        ? this.prisma.user.findMany({
            where: { id: { in: userTargetIds } },
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
              email: true,
              isBanned: true,
              moderationScore: true,
            },
          })
        : Promise.resolve([]),
    ]);

    const commentById = new Map(commentTargets.map((target) => [target.id, target]));
    const messageById = new Map(messageTargets.map((target) => [target.id, target]));
    const userById = new Map(userTargets.map((target) => [target.id, target]));

    const data = reports.map((report) => {
      if (report.targetType === 'COMMENT') {
        return {
          ...report,
          target: commentById.get(report.targetId) ?? null,
        };
      }

      if (report.targetType === 'MESSAGE') {
        return {
          ...report,
          target: messageById.get(report.targetId) ?? null,
        };
      }

      return {
        ...report,
        target: userById.get(report.targetId) ?? null,
      };
    });

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  @Public()
  @Patch('moderation/reports/:id/status')
  @ApiOperation({ summary: '[Admin] Update report review status' })
  async updateReportStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-admin-username') adminUsername: string,
    @Body() body: { status: 'OPEN' | 'REVIEWED' | 'RESOLVED' },
  ) {
    this.requireAdmin(adminUsername);

    if (!body.status || !['OPEN', 'REVIEWED', 'RESOLVED'].includes(body.status)) {
      throw new BadRequestException('status must be OPEN, REVIEWED, or RESOLVED');
    }

    const existing = await this.prisma.report.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      throw new NotFoundException('Report not found');
    }

    return this.prisma.report.update({
      where: { id },
      data: { status: body.status },
    });
  }

  @Public()
  @Patch('moderation/users/:id/revert')
  @ApiOperation({ summary: '[Admin] Revert moderation actions for a user' })
  async revertUserModeration(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-admin-username') adminUsername: string,
    @Body() body: { resetHistory?: boolean },
  ) {
    const reviewer = this.requireAdmin(adminUsername);

    const target = await this.usersService.findByIdOrThrow(id);
    if (target.role === 'SUPER_ADMIN') {
      throw new BadRequestException('Cannot modify moderation state for a super admin user');
    }

    const resetHistory = this.isStrictTrue(body?.resetHistory);

    const user = await this.prisma.user.update({
      where: { id },
      data: {
        isBanned: false,
        commentTimeoutUntil: null,
        commentBanUntil: null,
        ...(resetHistory
          ? {
              moderationOffenseCount: 0,
              moderationScore: 100,
            }
          : {}),
      },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        role: true,
        isOrganizer: true,
        onboardingCompleted: true,
        isBanned: true,
        moderationScore: true,
        moderationOffenseCount: true,
        commentTimeoutUntil: true,
        commentBanUntil: true,
        createdAt: true,
      },
    });

    await this.notificationsService.create({
      userId: id,
      type: 'GENERAL',
      title: 'Moderation status updated',
      message: resetHistory
        ? 'An administrator restored your account and reset your moderation history.'
        : 'An administrator restored your account moderation restrictions.',
      metadata: {
        kind: 'ADMIN_MODERATION_REVERT',
        revertedBy: reviewer,
        resetHistory,
      },
    });

    return {
      success: true,
      user,
      message: resetHistory
        ? 'User moderation restrictions were reverted and history was reset'
        : 'User moderation restrictions were reverted',
    };
  }

  @Public()
  @Patch('moderation/comments/:id/restore')
  @ApiOperation({ summary: '[Admin] Restore a deleted comment' })
  async restoreDeletedComment(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-admin-username') adminUsername: string,
  ) {
    const reviewer = this.requireAdmin(adminUsername);

    const comment = await this.prisma.eventComment.findUnique({
      where: { id },
      include: {
        event: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (!comment.isDeleted) {
      return {
        success: true,
        message: 'Comment is already active',
      };
    }

    const hadLegacyPlaceholder =
      comment.content === LEGACY_DELETED_COMMENT_PLACEHOLDER;
    const trimmedContent = comment.content.trim();

    const moderationNotification = await this.prisma.notification.findFirst({
      where: {
        type: 'GENERAL',
        AND: [
          {
            metadata: {
              path: ['kind'],
              equals: 'COMMENT_MODERATION',
            },
          },
          {
            metadata: {
              path: ['commentId'],
              equals: id,
            },
          },
        ],
      },
      select: {
        id: true,
      },
    });

    await this.prisma.$transaction(async (tx) => {
      await tx.eventComment.update({
        where: { id },
        data: {
          isDeleted: false,
        },
      });

      await tx.deletedComment.deleteMany({
        where: { commentId: id },
      });
    });

    if (comment.userId) {
      await this.notificationsService.create({
        userId: comment.userId,
        type: 'GENERAL',
        title: 'Comment restored by admin',
        message: `Your comment on "${comment.event?.title ?? 'an event'}" was restored by an administrator.`,
        metadata: {
          kind: 'ADMIN_COMMENT_RESTORE',
          commentId: id,
          eventId: comment.eventId,
          restoredBy: reviewer,
          restoredAt: new Date().toISOString(),
        },
      });
    }

    if (
      moderationNotification &&
      !hadLegacyPlaceholder &&
      trimmedContent.length > 0
    ) {
      // The model flagged this text as offensive; restoration means this is a false positive.
      await this.submitModerationFeedback(trimmedContent, 'ko');
    }

    return {
      success: true,
      message: hadLegacyPlaceholder
        ? 'Comment restored, but original text could not be recovered from older data'
        : 'Comment restored',
    };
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

    if (comment.isDeleted) {
      return { success: true, message: 'Comment already deleted' };
    }

    const commentUserId = comment.userId;
    const eventTitle = comment.event?.title || 'Unknown Event';

    await this.prisma.$transaction(async (tx) => {
      await tx.eventComment.update({
        where: { id },
        data: {
          isDeleted: true,
        },
      });

      if (commentUserId) {
        await tx.deletedComment.upsert({
          where: { commentId: id },
          update: {
            userId: commentUserId,
            deletedAt: new Date(),
          },
          create: {
            commentId: id,
            userId: commentUserId,
          },
        });
      }
    });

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
