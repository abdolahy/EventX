import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { UpdateOrganizationDto } from './dto/update-organization.dto';

@Injectable()
export class OrganizationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async listAll() {
    return this.prisma.organizationProfile.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            isBanned: true,
            createdAt: true,
          },
        },
      },
    });
  }

  async ban(profileId: string, reviewer: string) {
    const profile = await this.prisma.organizationProfile.findUnique({
      where: { id: profileId },
      select: { id: true, userId: true },
    });

    if (!profile) {
      throw new NotFoundException('Organization profile not found');
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedProfile = await tx.organizationProfile.update({
        where: { id: profileId },
        data: {
          approvalStatus: 'REJECTED',
          reviewedBy: reviewer,
          reviewedAt: new Date(),
        },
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
        },
      });

      await tx.user.update({
        where: { id: profile.userId },
        data: {
          isOrganizer: false,
          isBanned: true,
        },
      });

      return updatedProfile;
    });
  }

  async unban(profileId: string, reviewer: string) {
    const profile = await this.prisma.organizationProfile.findUnique({
      where: { id: profileId },
      select: { id: true, userId: true },
    });

    if (!profile) {
      throw new NotFoundException('Organization profile not found');
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedProfile = await tx.organizationProfile.update({
        where: { id: profileId },
        data: {
          approvalStatus: 'APPROVED',
          reviewedBy: reviewer,
          reviewedAt: new Date(),
        },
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
        },
      });

      await tx.user.update({
        where: { id: profile.userId },
        data: {
          isOrganizer: true,
          isBanned: false,
        },
      });

      return updatedProfile;
    });
  }

  async listApproved() {
    return this.prisma.organizationProfile.findMany({
      where: { approvalStatus: 'APPROVED' },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
        _count: {
          select: { members: { where: { status: 'APPROVED' } } },
        },
      },
    });
  }

  async findById(id: string) {
    const profile = await this.prisma.organizationProfile.findUnique({
      where: { id, approvalStatus: 'APPROVED' },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
        _count: {
          select: { members: { where: { status: 'APPROVED' } } },
        },
      },
    });

    if (!profile) {
      throw new NotFoundException('Organization not found');
    }

    return {
      ...profile,
      memberCount: profile._count.members,
    };
  }

  async listPending() {
    return this.prisma.organizationProfile.findMany({
      where: { approvalStatus: 'PENDING' },
      orderBy: { createdAt: 'asc' },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            username: true,
            firstName: true,
            lastName: true,
            createdAt: true,
          },
        },
      },
    });
  }

  async findMine(userId: string) {
    const profile = await this.prisma.organizationProfile.findUnique({
      where: { userId },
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
      },
    });

    if (!profile) {
      throw new NotFoundException('Organization profile not found');
    }

    return profile;
  }

  async updateMine(userId: string, dto: UpdateOrganizationDto) {
    await this.findMine(userId);

    return this.prisma.organizationProfile.update({
      where: { userId },
      data: {
        name: dto.name,
        description: dto.description,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async review(
    profileId: string,
    status: 'APPROVED' | 'REJECTED',
    reviewer: string,
  ) {
    const profile = await this.prisma.organizationProfile.findUnique({
      where: { id: profileId },
      select: {
        id: true,
        userId: true,
      },
    });

    if (!profile) {
      throw new NotFoundException('Organization profile not found');
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedProfile = await tx.organizationProfile.update({
        where: { id: profileId },
        data: {
          approvalStatus: status,
          reviewedBy: reviewer,
          reviewedAt: new Date(),
        },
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
        },
      });

      await tx.user.update({
        where: { id: profile.userId },
        data: {
          isOrganizer: status === 'APPROVED',
        },
      });

      // Send notification if approved
      if (status === 'APPROVED') {
        await this.notificationsService.create({
          userId: profile.userId,
          type: 'GENERAL',
          title: 'Organization Approved',
          message: `Your organization "${updatedProfile.name}" was approved by ${reviewer}`,
          metadata: {
            kind: 'ORGANIZATION_APPROVAL',
            organizationId: profileId,
            organizationName: updatedProfile.name,
            approvedBy: reviewer,
            approvedAt: new Date().toISOString(),
          },
        });
      }

      return updatedProfile;
    });
  }
}
