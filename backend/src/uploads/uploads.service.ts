import { Injectable, NotFoundException } from '@nestjs/common';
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
    } catch {
      // File might not exist, ignore
    }
  }

  extractFilenameFromUrl(url: string): string | null {
    if (!url) return null;
    const match = url.match(/\/uploads\/(.+)$/);
    return match ? match[1] : null;
  }

  async updateUserProfileImage(userId: string, filename: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.avatarUrl) {
      const oldFilename = this.extractFilenameFromUrl(user.avatarUrl);
      if (oldFilename) {
        await this.deleteFile(oldFilename);
      }
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: this.getFileUrl(filename) },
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
  }
}
