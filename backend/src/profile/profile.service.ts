import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from '../users/dto/update-profile.dto';
import { UploadsService } from '../uploads/uploads.service';

@Injectable()
export class ProfileService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly uploadsService: UploadsService,
  ) {}

  /**
   * Get the current user's full profile with all details
   */
  async getUserProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        interests: {
          include: {
            interest: true,
          },
        },
        organizationProfile: true,
        _count: {
          select: {
            events: true,
            bookings: true,
            comments: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      ...user,
      stats: {
        eventsCreated: user._count.events,
        bookingsTotal: user._count.bookings,
        commentsTotal: user._count.comments,
      },
      _count: undefined, // Remove the raw _count object and use formatted stats
    };
  }

  /**
   * Update user profile information (name, username, etc.)
   */
  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updateData: any = {};

    if (dto.firstName) {
      updateData.firstName = dto.firstName;
    }

    if (dto.lastName) {
      updateData.lastName = dto.lastName;
    }

    if (dto.username) {
      updateData.username = dto.username;
    }

    if (dto.isPrivate !== undefined) {
      updateData.isPrivate = dto.isPrivate;
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: updateData,
      include: {
        interests: {
          include: {
            interest: true,
          },
        },
        organizationProfile: true,
        _count: {
          select: {
            events: true,
            bookings: true,
            comments: true,
          },
        },
      },
    });

    return {
      ...updatedUser,
      stats: {
        eventsCreated: updatedUser._count.events,
        bookingsTotal: updatedUser._count.bookings,
        commentsTotal: updatedUser._count.comments,
      },
      _count: undefined,
    };
  }

  /**
   * Update user's profile avatar image
   */
  async updateUserAvatar(userId: string, filename: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Delete old avatar file if it exists
    if (user.avatarUrl) {
      const oldFilename = this.uploadsService.extractFilenameFromUrl(
        user.avatarUrl,
      );
      if (oldFilename) {
        await this.uploadsService.deleteFile(oldFilename);
      }
    }

    // Generate URL for new avatar
    const avatarUrl = this.uploadsService.getFileUrl(filename);

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl },
      include: {
        interests: {
          include: {
            interest: true,
          },
        },
        organizationProfile: true,
        _count: {
          select: {
            events: true,
            bookings: true,
            comments: true,
          },
        },
      },
    });

    return {
      message: 'Profile avatar updated successfully',
      avatarUrl: updatedUser.avatarUrl,
      user: {
        ...updatedUser,
        stats: {
          eventsCreated: updatedUser._count.events,
          bookingsTotal: updatedUser._count.bookings,
          commentsTotal: updatedUser._count.comments,
        },
        _count: undefined,
      },
    };
  }

  /**
   * Remove user's profile avatar
   */
  async removeUserAvatar(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Delete avatar file if it exists
    if (user.avatarUrl) {
      const filename = this.uploadsService.extractFilenameFromUrl(
        user.avatarUrl,
      );
      if (filename) {
        await this.uploadsService.deleteFile(filename);
      }
    }

    // Clear avatar URL from database
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: null },
      include: {
        interests: {
          include: {
            interest: true,
          },
        },
        organizationProfile: true,
        _count: {
          select: {
            events: true,
            bookings: true,
            comments: true,
          },
        },
      },
    });

    return {
      message: 'Profile avatar removed successfully',
      user: {
        ...updatedUser,
        stats: {
          eventsCreated: updatedUser._count.events,
          bookingsTotal: updatedUser._count.bookings,
          commentsTotal: updatedUser._count.comments,
        },
        _count: undefined,
      },
    };
  }
}
