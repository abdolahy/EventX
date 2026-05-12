import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  UseGuards,
  Param,
  ParseUUIDPipe,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { OrganizationsService } from './organizations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OrganizerGuard } from '../auth/guards/organizer.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ReviewOrganizationDto } from './dto/review-organization.dto';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@ApiTags('Organizations')
@Controller('organizations')
export class OrganizationsController {
  constructor(
    private readonly organizationsService: OrganizationsService,
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List approved organizations' })
  listApproved() {
    return this.organizationsService.listApproved();
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current organizer organization profile' })
  async getMine(@CurrentUser() user: any) {
    const org = await this.organizationsService.findMine(user.id);
    if (!org) {
      return null;
    }
    if (org.userId !== user.id && user.role !== 'SUPER_ADMIN') {
      return null;
    }
    return org;
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard, OrganizerGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update current organizer organization profile' })
  updateMine(@CurrentUser() user: any, @Body() dto: UpdateOrganizationDto) {
    return this.organizationsService.updateMine(user.id, dto);
  }

  @Get('pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] List pending organization profiles' })
  listPending() {
    return this.organizationsService.listPending();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get organization by ID' })
  getById(@Param('id', ParseUUIDPipe) id: string) {
    return this.organizationsService.findById(id);
  }

  @Get(':id/members')
  @ApiOperation({ summary: 'Get organization members' })
  async getMembers(@Param('id', ParseUUIDPipe) id: string) {
    const members = await this.prisma.organizationMembership.findMany({
      where: { organizationId: id, status: 'APPROVED' },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return members.map((m) => ({
      id: m.id,
      role: m.role,
      joinedAt: m.createdAt,
      user: m.user,
    }));
  }

  @Post(':id/join')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Request to join an organization' })
  async requestJoin(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: any,
  ) {
    const org = await this.prisma.organizationProfile.findUnique({
      where: { id, approvalStatus: 'APPROVED' },
    });

    if (!org) {
      throw new NotFoundException('Organization not found');
    }

    if (org.userId === user.id) {
      throw new ConflictException('You are the owner of this organization');
    }

    const existing = await this.prisma.organizationMembership.findUnique({
      where: { organizationId_userId: { organizationId: id, userId: user.id } },
    });

    if (existing) {
      if (existing.status === 'APPROVED') {
        throw new ConflictException('You are already a member');
      }
      if (existing.status === 'PENDING') {
        await this.prisma.organizationMembership.update({ where: { id: existing.id }, data: { status: 'APPROVED' } });
        return { id: existing.id, status: 'APPROVED', message: 'Now following' };
      }
    }

    const membership = await this.prisma.organizationMembership.create({
      data: {
        organizationId: id,
        userId: user.id,
        status: 'APPROVED',
        role: 'MEMBER',
      },
    });

    return { id: membership.id, status: membership.status, message: 'Now following' };
  }

  @Post(':id/leave')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Leave an organization' })
  async leave(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: any,
  ) {
    const membership = await this.prisma.organizationMembership.findUnique({
      where: { organizationId_userId: { organizationId: id, userId: user.id } },
    });

    if (!membership || membership.status !== 'APPROVED') {
      throw new NotFoundException('You are not a member');
    }

    await this.prisma.organizationMembership.delete({
      where: { id: membership.id },
    });

    return { message: 'You have left the organization' };
  }

  @Get('my/memberships')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my organization memberships' })
  async getMyMemberships(@CurrentUser() user: any) {
    const memberships = await this.prisma.organizationMembership.findMany({
      where: { userId: user.id },
      include: {
        organization: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                username: true,
                avatarUrl: true,
              },
            },
            _count: {
              select: { members: { where: { status: 'APPROVED' } } },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return memberships.map((m) => ({
      id: m.id,
      organizationId: m.organizationId,
      userId: m.userId,
      status: m.status,
      role: m.role,
      createdAt: m.createdAt,
      joinedAt: m.createdAt,
      memberCount: m.organization._count.members,
      organization: {
        ...m.organization,
        memberCount: m.organization._count.members,
      },
    }));
  }

  @Get('my/organization/requests')
  @UseGuards(JwtAuthGuard, OrganizerGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get pending join requests for my organization' })
  async getOrgRequests(@CurrentUser() user: any) {
    const org = await this.prisma.organizationProfile.findUnique({
      where: { userId: user.id },
    });

    if (!org) {
      return [];
    }

    const requests = await this.prisma.organizationMembership.findMany({
      where: { organizationId: org.id, status: 'PENDING' },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return requests.map((r) => ({
      id: r.id,
      user: r.user,
      requestedAt: r.createdAt,
    }));
  }

  @Patch('memberships/:id/approve')
  @UseGuards(JwtAuthGuard, OrganizerGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Approve a join request' })
  async approveRequest(
    @Param('id', ParseUUIDPipe) membershipId: string,
    @CurrentUser() user: any,
  ) {
    const membership = await this.prisma.organizationMembership.findUnique({
      where: { id: membershipId },
      include: { organization: true },
    });

    if (!membership) {
      throw new NotFoundException('Request not found');
    }

    if (membership.organization.userId !== user.id) {
      throw new NotFoundException('Request not found');
    }

    const updated = await this.prisma.organizationMembership.update({
      where: { id: membershipId },
      data: { status: 'APPROVED' },
    });

    await this.notificationsService.create({
      userId: membership.userId,
      type: 'MEMBERSHIP_APPROVED',
      title: 'Organization Membership Approved',
      message: `Your request to join "${membership.organization.name}" has been approved!`,
      metadata: {
        kind: 'MEMBERSHIP_APPROVED',
        organizationId: membership.organization.id,
        organizationName: membership.organization.name,
        membershipId: updated.id,
        approvedAt: new Date().toISOString(),
      },
    });

    return { id: updated.id, status: updated.status, message: 'Request approved' };
  }

  @Patch('memberships/:id/reject')
  @UseGuards(JwtAuthGuard, OrganizerGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Reject a join request' })
  async rejectRequest(
    @Param('id', ParseUUIDPipe) membershipId: string,
    @CurrentUser() user: any,
  ) {
    const membership = await this.prisma.organizationMembership.findUnique({
      where: { id: membershipId },
      include: { organization: true },
    });

    if (!membership) {
      throw new NotFoundException('Request not found');
    }

    if (membership.organization.userId !== user.id) {
      throw new NotFoundException('Request not found');
    }

    await this.prisma.organizationMembership.delete({
      where: { id: membershipId },
    });

    return { message: 'Request rejected' };
  }

  @Delete('memberships/:id')
  @UseGuards(JwtAuthGuard, OrganizerGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove a member from organization' })
  async removeMember(
    @Param('id', ParseUUIDPipe) membershipId: string,
    @CurrentUser() user: any,
  ) {
    const membership = await this.prisma.organizationMembership.findUnique({
      where: { id: membershipId },
      include: { organization: true },
    });

    if (!membership) {
      throw new NotFoundException('Member not found');
    }

    if (membership.organization.userId !== user.id) {
      throw new NotFoundException('Member not found');
    }

    if (membership.status !== 'APPROVED') {
      throw new ConflictException('Cannot remove pending member - use reject instead');
    }

    await this.prisma.organizationMembership.delete({
      where: { id: membershipId },
    });

    return { message: 'Member removed successfully' };
  }

  @Patch(':id/review')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] Approve or reject an organization profile' })
  review(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReviewOrganizationDto,
    @CurrentUser() user: any,
  ) {
    const reviewer = user.username || user.email || user.id;
    return this.organizationsService.review(id, dto.status, reviewer);
  }

  // ═══════════════════════════════════════════════════════════
  // ORGANIZATION CHAT / MESSAGES THANDLAT HNA ---->
  // ═══════════════════════════════════════════════════════════

  @Get(':id/messages')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get organization chat messages (members only)' })
  async getMessages(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: any,
  ) {
    const membership = await this.prisma.organizationMembership.findUnique({
      where: {
        organizationId_userId: { organizationId: id, userId: user.id },
      },
    });

    const org = await this.prisma.organizationProfile.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!org) {
      throw new NotFoundException('Organization not found');
    }

    const isSuperAdmin = user.role === 'SUPER_ADMIN';
    if (!isSuperAdmin && org.userId !== user.id && (!membership || membership.status !== 'APPROVED')) {
      throw new NotFoundException('You are not a member of this organization');
    }

    return this.prisma.organizationMessage.findMany({
      where: { organizationId: id },
      orderBy: { createdAt: 'asc' },
      take: 100,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
            avatarUrl: true,
            role: true,
          },
        },
      },
    });
  }

  @Post(':id/messages')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Send a message to organization chat (members only)' })
  async sendMessage(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: any,
    @Body() body: { content: string },
  ) {
    if (!body.content || body.content.trim().length === 0) {
      throw new ConflictException('Message content is required');
    }
    if (body.content.length > 2000) {
      throw new ConflictException('Message too long (max 2000 characters)');
    }

    const membership = await this.prisma.organizationMembership.findUnique({
      where: {
        organizationId_userId: { organizationId: id, userId: user.id },
      },
    });

    const org = await this.prisma.organizationProfile.findUnique({
      where: { id },
      select: { userId: true, name: true },
    });

    if (!org) {
      throw new NotFoundException('Organization not found');
    }

    const isSuperAdmin = user.role === 'SUPER_ADMIN';
    if (!isSuperAdmin && org.userId !== user.id && (!membership || membership.status !== 'APPROVED')) {
      throw new NotFoundException('You are not a member of this organization');
    }

    const username = user.username || `${user.firstName} ${user.lastName}`.trim() || user.email;

    const message = await this.prisma.organizationMessage.create({
      data: {
        organizationId: id,
        userId: user.id,
        username,
        content: body.content.trim(),
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
            avatarUrl: true,
            role: true,
          },
        },
      },
    });

    return message;
  }

  @Get('my/chat-rooms')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get organizations where user can access chat' })
  async getMyChatRooms(@CurrentUser() user: any) {
    if (user.role === 'SUPER_ADMIN') {
      const allOrgs = await this.prisma.organizationProfile.findMany({
        where: { approvalStatus: 'APPROVED' },
        select: {
          id: true,
          name: true,
          description: true,
          userId: true,
          _count: {
            select: { members: { where: { status: 'APPROVED' } } },
          },
        },
      });
      return allOrgs.map(o => ({ ...o, memberCount: o._count.members, isOwner: false }));
    }

    const ownedOrg = await this.prisma.organizationProfile.findUnique({
      where: { userId: user.id },
      select: {
        id: true,
        name: true,
        description: true,
        _count: {
          select: { members: { where: { status: 'APPROVED' } } },
        },
      },
    });

    const memberships = await this.prisma.organizationMembership.findMany({
      where: {
        userId: user.id,
        status: 'APPROVED',
      },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            description: true,
            _count: {
              select: { members: { where: { status: 'APPROVED' } } },
            },
          },
        },
      },
    });

    const chatRooms = [
      ...(ownedOrg ? [{ ...ownedOrg, memberCount: ownedOrg._count.members, isOwner: true }] : []),
      ...memberships.map(m => ({ ...m.organization, memberCount: m.organization._count.members, isOwner: false, membershipId: m.id })),
    ];

    const chatRoomsWithLastMessage = await Promise.all(
      chatRooms.map(async (room) => {
        const lastMessage = await this.prisma.organizationMessage.findFirst({
          where: { organizationId: room.id },
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                username: true,
                avatarUrl: true,
                role: true,
              },
            },
          },
        });
        return {
          ...room,
          lastMessage: lastMessage
            ? {
                id: lastMessage.id,
                content: lastMessage.content,
                createdAt: lastMessage.createdAt,
                sender: lastMessage.user,
              }
            : null,
        };
      }),
    );

    return chatRoomsWithLastMessage;
  }
}
