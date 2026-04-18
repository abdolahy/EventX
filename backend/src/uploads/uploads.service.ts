import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UploadsService {
  private readonly uploadDir = './public/uploads';

  constructor(private readonly prisma: PrismaService) {}

  getFileUrl(filename: string): string {
    return `/uploads/${filename}`;
  }

  async deleteFile(filename: string): Promise<void> {
    try {
      const filePath = join(this.uploadDir, filename);
      await unlink(filePath);
    } catch (error) {
      // File might not exist, ignore error
    }
  }

  extractFilenameFromUrl(url: string): string | null {
    if (!url) return null;
    const match = url.match(/\/uploads\/(.+)$/);
    return match ? match[1] : null;
  }

  validateFile(file: Express.Multer.File): void {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedMimes.includes(file.mimetype)) {
      throw new BadRequestException('Invalid file type');
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      throw new BadRequestException('File too large. Maximum size is 5MB');
    }
  }

  /**
   * Update user's profile image and store in database
   * Automatically deletes old profile image if one exists
   * @param userId - The user ID
   * @param filename - The uploaded filename
   * @returns Updated user object
   */
  async updateUserProfileImage(
    userId: string,
    filename: string,
  ) {
    // Get current user to check if they have an existing avatar
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Delete old avatar file if it exists
    if (user.avatarUrl) {
      const oldFilename = this.extractFilenameFromUrl(user.avatarUrl);
      if (oldFilename) {
        await this.deleteFile(oldFilename);
      }
    }

    // Generate URL for new avatar
    const avatarUrl = this.getFileUrl(filename);

    // Update user with new avatar URL
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        avatarUrl: true,
        role: true,
        isOrganizer: true,
        onboardingCompleted: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  }
}
