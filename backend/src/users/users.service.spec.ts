import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';

describe('UsersService', () => {
  let service: UsersService;
  let prisma: any;

  const mockUser = {
    id: 'user-uuid-1',
    email: 'john@example.com',
    username: null,
    password: 'hashed',
    firstName: 'John',
    lastName: 'Doe',
    avatarUrl: null,
    role: 'USER',
    isOrganizer: false,
    onboardingCompleted: false,
    isBanned: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    interests: [],
  };

  beforeEach(async () => {
    prisma = {
      user: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
      },
      interest: {
        findMany: jest.fn(),
        createMany: jest.fn(),
      },
      eventTag: {
        groupBy: jest.fn(),
      },
      userInterest: {
        deleteMany: jest.fn(),
        createMany: jest.fn(),
      },
      $transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  afterEach(() => jest.clearAllMocks());

  // ─── create ─────────────────────────────────────────────────
  describe('create', () => {
    it('should create a new user', async () => {
      prisma.user.create.mockResolvedValue(mockUser);

      const result = await service.create({
        email: 'john@example.com',
        password: 'hashed',
        firstName: 'John',
        lastName: 'Doe',
      });

      expect(prisma.user.create).toHaveBeenCalledWith({
        data: {
          email: 'john@example.com',
          password: 'hashed',
          firstName: 'John',
          lastName: 'Doe',
          isOrganizer: false,
        },
        include: {
          organizationProfile: true,
        },
      });
      expect(result).toEqual(mockUser);
    });
  });

  // ─── findByEmail ────────────────────────────────────────────
  describe('findByEmail', () => {
    it('should find user by email', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findByEmail('john@example.com');

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'john@example.com' },
      });
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      const result = await service.findByEmail('notfound@example.com');

      expect(result).toBeNull();
    });
  });

  describe('findByUsername', () => {
    it('should find user by username', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findByUsername('john_doe');

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { username: 'john_doe' },
      });
      expect(result).toEqual(mockUser);
    });
  });

  // ─── findById ───────────────────────────────────────────────
  describe('findById', () => {
    it('should find user by id with interests included', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findById('user-uuid-1');

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-uuid-1' },
        include: {
          interests: { include: { interest: true } },
          organizationProfile: true,
        },
      });
      expect(result).toEqual(mockUser);
    });

    it('should return null if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      const result = await service.findById('nonexistent');

      expect(result).toBeNull();
    });
  });

  // ─── findByIdOrThrow ───────────────────────────────────────
  describe('findByIdOrThrow', () => {
    it('should return user when found', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findByIdOrThrow('user-uuid-1');

      expect(result).toEqual(mockUser);
    });

    it('should throw NotFoundException when user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.findByIdOrThrow('nonexistent')).rejects.toThrow(NotFoundException);
    });

    it('should throw with message "User not found"', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.findByIdOrThrow('x')).rejects.toThrow('User not found');
    });
  });

  // ─── updateProfile ─────────────────────────────────────────
  describe('updateProfile', () => {
    it('should update user profile', async () => {
      const updated = { ...mockUser, firstName: 'Jane' };
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.user.update.mockResolvedValue(updated);

      const result = await service.updateProfile('user-uuid-1', {
        firstName: 'Jane',
      });

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-uuid-1' },
        data: {
          username: undefined,
          firstName: 'Jane',
          lastName: undefined,
          avatarUrl: undefined,
        },
        select: expect.objectContaining({
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
        }),
      });
      expect(result.firstName).toBe('Jane');
    });

    it('should throw NotFoundException if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.updateProfile('nonexistent', { firstName: 'Jane' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should update avatar URL', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.user.update.mockResolvedValue({ ...mockUser, avatarUrl: 'https://img.com/a.jpg' });

      const result = await service.updateProfile('user-uuid-1', {
        avatarUrl: 'https://img.com/a.jpg',
      });

      expect(result.avatarUrl).toBe('https://img.com/a.jpg');
    });
  });

  // ─── updateInterests ───────────────────────────────────────
  describe('updateInterests', () => {
    it('should delete old interests and create new ones', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.userInterest.deleteMany.mockResolvedValue({ count: 0 });
      prisma.userInterest.createMany.mockResolvedValue({ count: 2 });
      prisma.user.update.mockResolvedValue({ ...mockUser, onboardingCompleted: true });

      await service.updateInterests('user-uuid-1', {
        interestIds: ['int-1', 'int-2'],
      });

      expect(prisma.userInterest.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-uuid-1' },
      });
      expect(prisma.userInterest.createMany).toHaveBeenCalledWith({
        data: [
          { userId: 'user-uuid-1', interestId: 'int-1' },
          { userId: 'user-uuid-1', interestId: 'int-2' },
        ],
      });
    });

    it('should mark onboarding as completed', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.userInterest.deleteMany.mockResolvedValue({ count: 0 });
      prisma.user.update.mockResolvedValue({ ...mockUser, onboardingCompleted: true });

      await service.updateInterests('user-uuid-1', { interestIds: [] });

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-uuid-1' },
        data: { onboardingCompleted: true },
      });
    });

    it('should skip createMany when interestIds is empty', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.userInterest.deleteMany.mockResolvedValue({ count: 0 });
      prisma.user.update.mockResolvedValue(mockUser);

      await service.updateInterests('user-uuid-1', { interestIds: [] });

      expect(prisma.userInterest.createMany).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.updateInterests('nonexistent', { interestIds: ['int-1'] }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ─── getAllInterests ────────────────────────────────────────
  describe('getAllInterests', () => {
    it('should return all interests sorted by name when there are no event tags', async () => {
      const interests = [
        { id: '1', name: 'art', createdAt: new Date() },
        { id: '2', name: 'tech', createdAt: new Date() },
      ];
      jest
        .spyOn(service as any, 'loadRecommendationTagsFromFile')
        .mockResolvedValue([]);
      prisma.eventTag.groupBy.mockResolvedValue([]);
      prisma.interest.findMany.mockResolvedValue(interests);

      const result = await service.getAllInterests();

      expect(prisma.eventTag.groupBy).toHaveBeenCalledWith({
        by: ['tag'],
      });
      expect(prisma.interest.findMany).toHaveBeenCalledWith({
        orderBy: { name: 'asc' },
      });
      expect(prisma.interest.createMany).not.toHaveBeenCalled();
      expect(result).toEqual(interests);
    });

    it('should sync missing event tags into interests before returning', async () => {
      const syncedInterests = [
        { id: '1', name: 'networking', createdAt: new Date() },
        { id: '2', name: 'tech', createdAt: new Date() },
      ];

      jest
        .spyOn(service as any, 'loadRecommendationTagsFromFile')
        .mockResolvedValue([]);
      prisma.eventTag.groupBy.mockResolvedValue([
        { tag: 'tech' },
        { tag: 'networking' },
      ]);
      prisma.interest.findMany
        .mockResolvedValueOnce([{ name: 'tech' }])
        .mockResolvedValueOnce(syncedInterests);

      const result = await service.getAllInterests();

      expect(prisma.interest.findMany).toHaveBeenNthCalledWith(1, {
        where: {
          name: {
            in: ['tech', 'networking'],
          },
        },
        select: {
          name: true,
        },
      });
      expect(prisma.interest.createMany).toHaveBeenCalledWith({
        data: [{ name: 'networking' }],
        skipDuplicates: true,
      });
      expect(prisma.interest.findMany).toHaveBeenNthCalledWith(2, {
        where: {
          name: {
            in: ['tech', 'networking'],
          },
        },
        orderBy: { name: 'asc' },
      });
      expect(result).toEqual(syncedInterests);
    });

    it('should include recommendation tags from file when syncing interests', async () => {
      const syncedInterests = [
        { id: '1', name: 'AI & Machine Learning', createdAt: new Date() },
        { id: '2', name: 'Web Development', createdAt: new Date() },
      ];

      jest
        .spyOn(service as any, 'loadRecommendationTagsFromFile')
        .mockResolvedValue(['AI & Machine Learning', 'Web Development']);
      prisma.eventTag.groupBy.mockResolvedValue([]);
      prisma.interest.findMany
        .mockResolvedValueOnce([{ name: 'AI & Machine Learning' }])
        .mockResolvedValueOnce(syncedInterests);

      const result = await service.getAllInterests();

      expect(prisma.interest.findMany).toHaveBeenNthCalledWith(1, {
        where: {
          name: {
            in: ['AI & Machine Learning', 'Web Development'],
          },
        },
        select: {
          name: true,
        },
      });
      expect(prisma.interest.createMany).toHaveBeenCalledWith({
        data: [{ name: 'Web Development' }],
        skipDuplicates: true,
      });
      expect(prisma.interest.findMany).toHaveBeenNthCalledWith(2, {
        where: {
          name: {
            in: ['AI & Machine Learning', 'Web Development'],
          },
        },
        orderBy: { name: 'asc' },
      });
      expect(result).toEqual(syncedInterests);
    });
  });

  // ─── getPublicProfile ──────────────────────────────────────
  describe('getPublicProfile', () => {
    it('should return public profile fields', async () => {
      const publicProfile = {
        id: 'user-uuid-1',
        firstName: 'John',
        lastName: 'Doe',
        avatarUrl: null,
        isOrganizer: false,
        createdAt: new Date(),
        interests: [],
      };
      prisma.user.findUnique.mockResolvedValue(publicProfile);

      const result = await service.getPublicProfile('user-uuid-1');

      expect(result).toEqual(publicProfile);
    });

    it('should throw NotFoundException if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.getPublicProfile('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  // ─── banUser / unbanUser ───────────────────────────────────
  describe('banUser', () => {
    it('should set isBanned to true', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.user.update.mockResolvedValue({ ...mockUser, isBanned: true });

      const result = await service.banUser('user-uuid-1');

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-uuid-1' },
        data: { isBanned: true },
      });
      expect(result.isBanned).toBe(true);
    });

    it('should throw NotFoundException if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.banUser('nonexistent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('unbanUser', () => {
    it('should set isBanned to false', async () => {
      const bannedUser = { ...mockUser, isBanned: true };
      prisma.user.findUnique.mockResolvedValue(bannedUser);
      prisma.user.update.mockResolvedValue({ ...bannedUser, isBanned: false });

      const result = await service.unbanUser('user-uuid-1');

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-uuid-1' },
        data: { isBanned: false },
      });
      expect(result.isBanned).toBe(false);
    });
  });

  // ─── makeOrganizer / removeOrganizer ───────────────────────
  describe('makeOrganizer', () => {
    it('should set isOrganizer to true', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);
      prisma.user.update.mockResolvedValue({ ...mockUser, isOrganizer: true });

      const result = await service.makeOrganizer('user-uuid-1');

      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-uuid-1' },
        data: { isOrganizer: true },
      });
      expect(result.isOrganizer).toBe(true);
    });
  });

  describe('removeOrganizer', () => {
    it('should set isOrganizer to false', async () => {
      const organizer = { ...mockUser, isOrganizer: true };
      prisma.user.findUnique.mockResolvedValue(organizer);
      prisma.user.update.mockResolvedValue({ ...organizer, isOrganizer: false });

      const result = await service.removeOrganizer('user-uuid-1');

      expect(result.isOrganizer).toBe(false);
    });
  });

  // ─── findAll (admin) ───────────────────────────────────────
  describe('findAll', () => {
    it('should return paginated users', async () => {
      const users = [mockUser];
      prisma.$transaction.mockResolvedValue([users, 1]);

      const result = await service.findAll({ page: 1, limit: 20 });

      expect(result).toEqual({
        data: users,
        meta: { total: 1, page: 1, limit: 20, totalPages: 1 },
      });
    });

    it('should default to page 1 and limit 20', async () => {
      prisma.$transaction.mockResolvedValue([[], 0]);

      const result = await service.findAll({});

      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(20);
    });

    it('should filter by search term', async () => {
      prisma.$transaction.mockResolvedValue([[], 0]);

      await service.findAll({ search: 'john' });

      // Verify $transaction was called (the where clause is built inside)
      expect(prisma.$transaction).toHaveBeenCalled();
    });

    it('should calculate totalPages correctly', async () => {
      prisma.$transaction.mockResolvedValue([[], 45]);

      const result = await service.findAll({ page: 1, limit: 20 });

      expect(result.meta.totalPages).toBe(3); // Math.ceil(45/20)
    });

    it('should return empty data when no users', async () => {
      prisma.$transaction.mockResolvedValue([[], 0]);

      const result = await service.findAll({});

      expect(result.data).toEqual([]);
      expect(result.meta.total).toBe(0);
    });
  });
});
