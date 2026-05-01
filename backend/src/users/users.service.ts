import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
  OnModuleInit,
} from '@nestjs/common';
import { randomInt } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateInterestsDto } from './dto/update-interests.dto';
import { generateDefaultAvatarUrl } from './generate-default-avatar';

@Injectable()
export class UsersService implements OnModuleInit {
  private readonly logger = new Logger(UsersService.name);

  constructor(private readonly prisma: PrismaService) {}

  async generateUniqueUsername(seed?: string) {
    const normalizedSeed = (seed ?? 'user')
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, '')
      .slice(0, 18);
    const base = normalizedSeed.length >= 3 ? normalizedSeed : 'user';

    for (let attempt = 0; attempt < 20; attempt += 1) {
      const suffix = randomInt(100000, 999999).toString();
      const candidate = `${base}_${suffix}`.slice(0, 30);
      const existing = await this.findByUsername(candidate);
      if (!existing) {
        return candidate;
      }
    }

    throw new Error('Unable to generate a unique username');
  }

  async onModuleInit() {
    await this.backfillMissingAvatars();
    await this.ensureAdminUsersExist();
  }

  private async ensureAdminUsersExist() {
    const adminUsers = [
      { username: 'mrbit',   email: 'admin_mrbit@evento.com',   firstName: 'Mr.',    lastName: 'Bit' },
      { username: 'prizmo',  email: 'admin_prizmo@evento.com',  firstName: 'Prizmo', lastName: 'Admin' },
      { username: 'ayoub',   email: 'admin_ayoub@evento.com',   firstName: 'Ayoub',  lastName: 'Admin' },
      { username: 'ahmed',   email: 'admin_ahmed@evento.com',   firstName: 'Ahmed',  lastName: 'Admin' },
      { username: 'jotaro',  email: 'admin_jotaro@evento.com',  firstName: 'Jotaro', lastName: 'Admin' },
    ];

    for (const admin of adminUsers) {
      try {
        let user = await this.findByUsername(admin.username);

        if (!user) {
          user = await this.findByEmail(admin.email);
        }

        if (!user) {
          this.logger.log(`Creating admin user: ${admin.username}`);
          user = await this.create({
            email: admin.email,
            username: admin.username,
            firstName: admin.firstName,
            lastName: admin.lastName,
            password: null,
          });
        }

        if (user.role !== 'SUPER_ADMIN') {
          this.logger.log(`Setting SUPER_ADMIN role for: ${admin.username}`);
          await this.prisma.user.update({
            where: { id: user.id },
            data: { role: 'SUPER_ADMIN' },
          });
        }
      } catch (error) {
        this.logger.error(`Failed to ensure admin user ${admin.username}:`, error instanceof Error ? error.message : String(error));
      }
    }
  }

  private async backfillMissingAvatars(batchSize = 200) {
    let totalUpdated = 0;

    while (true) {
      const usersWithoutAvatar = await this.prisma.user.findMany({
        where: {
          OR: [{ avatarUrl: null }, { avatarUrl: '' }],
        },
        select: {
          id: true,
          username: true,
          email: true,
        },
        take: batchSize,
      });

      if (usersWithoutAvatar.length === 0) {
        break;
      }

      await this.prisma.$transaction(
        usersWithoutAvatar.map((entry) => {
          const avatarSeed = entry.username?.trim() || entry.email;
          return this.prisma.user.update({
            where: { id: entry.id },
            data: {
              avatarUrl: generateDefaultAvatarUrl(avatarSeed),
            },
          });
        }),
      );

      totalUpdated += usersWithoutAvatar.length;

      if (usersWithoutAvatar.length < batchSize) {
        break;
      }
    }

    if (totalUpdated > 0) {
      this.logger.log(`Backfilled avatars for ${totalUpdated} existing users`);
    }
  }

  async create(data: {
    email: string;
    password?: string | null;
    firstName: string;
    lastName: string;
    avatarUrl?: string | null;
    isOrganizer?: boolean;
    username?: string;
    organizationName?: string;
    organizationDescription?: string;
    oauthProvider?: string;
    oauthProviderId?: string;
  }) {
    const userData: any = {
      email: data.email,
      password: data.password || null,
      firstName: data.firstName,
      lastName: data.lastName,
      isOrganizer: data.isOrganizer ?? false,
      onboardingCompleted: false,
    };

    const normalizedAvatarUrl = data.avatarUrl?.trim();
    if (normalizedAvatarUrl) {
      userData.avatarUrl = normalizedAvatarUrl;
    } else {
      const avatarSeed = data.username?.trim() || data.email;
      userData.avatarUrl = generateDefaultAvatarUrl(avatarSeed);
    }

    if (data.oauthProvider) {
      userData.oauthProvider = data.oauthProvider;
    }

    if (data.oauthProviderId) {
      userData.oauthProviderId = data.oauthProviderId;
    }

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
          approvalStatus: 'APPROVED',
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
    return this.prisma.user.findFirst({
      where: {
        username: { equals: username, mode: 'insensitive' },
      },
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
        isPrivate: dto.isPrivate,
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
        isPrivate: true,
        createdAt: true,
      },
    });
  }

  async updateInterests(userId: string, dto: UpdateInterestsDto) {
    await this.findByIdOrThrow(userId);

    await this.prisma.userInterest.deleteMany({
      where: { userId },
    });

    if (dto.interestIds && dto.interestIds.length > 0) {
      await this.prisma.userInterest.createMany({
        data: dto.interestIds.map((interestId) => ({
          userId,
          interestId,
        })),
      });

      const selectedInterests = await this.prisma.interest.findMany({
        where: { id: { in: dto.interestIds } },
        select: { name: true },
      });

      const preferredSegments = Array.from(
        new Set(
          selectedInterests
            .map((interest) => interest.name.trim())
            .filter((name) => name.length > 0),
        ),
      );

      await this.prisma.userRecommendationProfile.upsert({
        where: { userId },
        create: {
          userId,
          preferredSegments,
        },
        update: {
          preferredSegments,
        },
      });
    } else {
      await this.prisma.userRecommendationProfile.upsert({
        where: { userId },
        create: {
          userId,
          preferredSegments: [],
        },
        update: {
          preferredSegments: [],
        },
      });
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { onboardingCompleted: true },
    });

    return this.findById(userId);
  }

  private async loadRecommendationTagsFromFile(): Promise<string[]> {
    const configuredPath = process.env.RECOMMENDATION_TAGS_FILE?.trim();
    const candidatePaths = configuredPath
      ? [configuredPath]
      : [
          resolve(process.cwd(), '../recommendation/tags.json'),
          resolve(process.cwd(), 'recommendation/tags.json'),
        ];

    for (const filePath of candidatePaths) {
      try {
        const raw = await readFile(filePath, 'utf-8');
        const parsed = JSON.parse(raw) as { sub_category?: unknown };
        if (!Array.isArray(parsed.sub_category)) {
          continue;
        }

        const normalizedTags = parsed.sub_category
          .filter((entry): entry is string => typeof entry === 'string')
          .map((entry) => entry.trim())
          .filter((entry) => entry.length > 0);

        return Array.from(new Set(normalizedTags));
      } catch {
        continue;
      }
    }

    return [];
  }

  async getAllInterests() {
    const CORE_INTERESTS = [
      'Technology',
      'Music',
      'Sports',
      'Art',
      'Gaming',
      'Business',
      'Food',
      'Travel',
      'Science',
      'Health',
    ];

    const existingInterests = await this.prisma.interest.findMany({
      where: {
        name: {
          in: CORE_INTERESTS,
        },
      },
      select: {
        name: true,
      },
    });

    const existingNames = new Set(existingInterests.map((interest) => interest.name));
    const missingNames = CORE_INTERESTS.filter((name) => !existingNames.has(name));

    if (missingNames.length > 0) {
      await this.prisma.interest.createMany({
        data: missingNames.map((name) => ({ name })),
        skipDuplicates: true,
      });
    }

    return this.prisma.interest.findMany({
      where: {
        name: {
          in: CORE_INTERESTS,
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async getPublicProfile(userId: string, requesterId?: string) {
    // Check if requester is admin to include isBanned field
    let isRequesterAdmin = false;
    if (requesterId) {
      const requester = await this.prisma.user.findUnique({
        where: { id: requesterId },
        select: { role: true },
      });
      isRequesterAdmin = requester?.role === 'SUPER_ADMIN';
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        avatarUrl: true,
        isOrganizer: true,
        isPrivate: true,
        isBanned: isRequesterAdmin, // Only fetch if requester is admin
        role: true,
        createdAt: true,
        interests: {
          include: {
            interest: true,
          },
        },
        organizationProfile: {
          select: {
            id: true,
            name: true,
            description: true,
            approvalStatus: true,
          },
        },
        _count: {
          select: {
            events: true,
            bookings: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Allow profile owner or SUPER_ADMIN to view private profiles
    if (user.isPrivate && requesterId !== userId && !isRequesterAdmin) {
      throw new ForbiddenException('This profile is private');
    }

    const events = await this.prisma.event.findMany({
      where: { organizerId: userId },
      select: {
        id: true,
        title: true,
        description: true,
        startTime: true,
        endTime: true,
        location: true,
        imageUrl: true,
        status: true,
        type: true,
        capacity: true,
        _count: { select: { bookings: true } },
      },
      orderBy: { startTime: 'desc' },
      take: 10,
    });

    const result: any = {
      ...user,
      displayName: user.username || `${user.firstName} ${user.lastName}`,
      stats: {
        eventsCreated: user._count.events,
        bookingsTotal: user._count.bookings,
      },
      events,
      _count: undefined,
    };

    // Only include isBanned for admin requesters
    if (!isRequesterAdmin) {
      delete result.isBanned;
    }

    return result;
  }

  async getPublicProfileByUsername(username: string, requesterId?: string) {
    const user = await this.prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException(`User with username "${username}" not found`);
    }

    return this.getPublicProfile(user.id, requesterId);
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

  async findByOAuthProvider(provider: string, providerId: string) {
    return this.prisma.user.findUnique({
      where: {
        oauthProvider_oauthProviderId: {
          oauthProvider: provider,
          oauthProviderId: providerId,
        },
      },
    });
  }

  async linkOAuthAccount(userId: string, provider: string, providerId: string) {
    const existingUser = await this.findByIdOrThrow(userId);
    const data: Record<string, string> = {
      oauthProvider: provider,
      oauthProviderId: providerId,
    };

    if (!existingUser.username) {
      data.username = await this.generateUniqueUsername(existingUser.email);
    }

    return this.prisma.user.update({
      where: { id: userId },
      data,
    });
  }

  async updatePassword(userId: string, hashedPassword: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
  }
}
