import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateInterestsDto } from './dto/update-interests.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    isOrganizer?: boolean;
    username?: string;
    organizationName?: string;
    organizationDescription?: string;
  }) {
    const userData: any = {
      email: data.email,
      password: data.password,
      firstName: data.firstName,
      lastName: data.lastName,
      isOrganizer: data.isOrganizer ?? false,
    };

    if (data.username) {
      userData.username = data.username;
    }

    if (data.isOrganizer) {
      userData.organizationProfile = {
        create: {
          name:
            data.organizationName ??
            `${data.firstName} ${data.lastName}`.trim(),
          description: data.organizationDescription,
          approvalStatus: 'PENDING',
        },
      };
    }

    return this.prisma.user.create({
      data: userData,
      include: {
        organizationProfile: true,
      },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findByUsername(username: string) {
    return this.prisma.user.findUnique({
      where: { username },
    });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        interests: {
          include: {
            interest: true,
          },
        },
        organizationProfile: true,
      },
    });
  }

  async findByIdOrThrow(id: string) {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    await this.findByIdOrThrow(userId);

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        avatarUrl: dto.avatarUrl,
        username: dto.username,
      },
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
      },
    });
  }

  async updateInterests(userId: string, dto: UpdateInterestsDto) {
    await this.findByIdOrThrow(userId);

    // Delete existing interests
    await this.prisma.userInterest.deleteMany({
      where: { userId },
    });

    // Add new interests
    if (dto.interestIds && dto.interestIds.length > 0) {
      await this.prisma.userInterest.createMany({
        data: dto.interestIds.map((interestId) => ({
          userId,
          interestId,
        })),
      });
    }

    // Mark onboarding as completed
    await this.prisma.user.update({
      where: { id: userId },
      data: { onboardingCompleted: true },
    });

    return this.findById(userId);
  }

  async getAllInterests() {
    return this.prisma.interest.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async getPublicProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        avatarUrl: true,
        isOrganizer: true,
        createdAt: true,
        interests: {
          include: {
            interest: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async banUser(userId: string) {
    await this.findByIdOrThrow(userId);
    return this.prisma.user.update({
      where: { id: userId },
      data: { isBanned: true },
    });
  }

  async unbanUser(userId: string) {
    await this.findByIdOrThrow(userId);
    return this.prisma.user.update({
      where: { id: userId },
      data: { isBanned: false },
    });
  }

  async makeOrganizer(userId: string) {
    await this.findByIdOrThrow(userId);
    return this.prisma.user.update({
      where: { id: userId },
      data: { isOrganizer: true },
    });
  }

  async removeOrganizer(userId: string) {
    await this.findByIdOrThrow(userId);
    return this.prisma.user.update({
      where: { id: userId },
      data: { isOrganizer: false },
    });
  }

  async findAll(query: { page?: number; limit?: number; search?: string }) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.search) {
      where.OR = [
        { username: { contains: query.search, mode: 'insensitive' } },
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
          avatarUrl: true,
          role: true,
          isOrganizer: true,
          isBanned: true,
          createdAt: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data: users,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }
}
