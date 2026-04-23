import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import {
  BadRequestException,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';

jest.mock('bcrypt');

describe('AuthService', () => {
  let service: AuthService;
  let usersService: Record<string, jest.Mock>;
  let jwtService: Record<string, jest.Mock>;
  let configService: Record<string, jest.Mock>;

  const mockUser = {
    id: 'user-uuid-1',
    email: 'john@example.com',
    password: '$2b$12$hashedpassword',
    firstName: 'John',
    lastName: 'Doe',
    username: null,
    role: 'USER',
    isOrganizer: false,
    onboardingCompleted: false,
    isBanned: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    usersService = {
      findByEmail: jest.fn(),
      findByUsername: jest.fn(),
      findByOAuthProvider: jest.fn(),
      linkOAuthAccount: jest.fn(),
      generateUniqueUsername: jest.fn(),
      create: jest.fn(),
      findById: jest.fn(),
    };

    jwtService = {
      sign: jest.fn(),
      verify: jest.fn(),
    };

    configService = {
      get: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    const registerDto = {
      email: 'john@example.com',
      password: 'SecurePass123!',
      firstName: 'John',
      lastName: 'Doe',
      username: 'john_doe',
    };

    it('should register a new user and return tokens', async () => {
      usersService.findByEmail.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('$2b$12$hashedpassword');
      usersService.create.mockResolvedValue(mockUser as any);
      jwtService.sign.mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');
      configService.get.mockReturnValue('7d');

      const result = await service.register(registerDto);

      expect(usersService.findByEmail).toHaveBeenCalledWith('john@example.com');
      expect(bcrypt.hash).toHaveBeenCalledWith('SecurePass123!', 12);
      expect(usersService.create).toHaveBeenCalledWith({
        email: 'john@example.com',
        password: '$2b$12$hashedpassword',
        firstName: 'John',
        lastName: 'Doe',
        isOrganizer: false,
        username: 'john_doe',
      });
      expect(result).toEqual({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        user: {
          id: mockUser.id,
          email: mockUser.email,
          firstName: mockUser.firstName,
          lastName: mockUser.lastName,
          username: mockUser.username,
          role: mockUser.role,
          isOrganizer: mockUser.isOrganizer,
          onboardingCompleted: mockUser.onboardingCompleted,
        },
      });
    });

    it('should throw ConflictException if email already registered', async () => {
      usersService.findByEmail.mockResolvedValue(mockUser as any);

      await expect(service.register(registerDto)).rejects.toThrow(ConflictException);
      expect(usersService.create).not.toHaveBeenCalled();
    });

    it('should hash the password with salt rounds 12', async () => {
      usersService.findByEmail.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed');
      usersService.create.mockResolvedValue(mockUser as any);
      jwtService.sign.mockReturnValue('token');

      await service.register(registerDto);

      expect(bcrypt.hash).toHaveBeenCalledWith('SecurePass123!', 12);
    });

    it('should register organizer account when isOrganizer is true', async () => {
      usersService.findByEmail.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('$2b$12$hashedpassword');
      usersService.create.mockResolvedValue({ ...mockUser, isOrganizer: true } as any);
      jwtService.sign.mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');
      configService.get.mockReturnValue('7d');

      await service.register({
        ...registerDto,
        isOrganizer: true,
        organizationName: 'Chess Club',
        organizationDescription: 'Campus chess organization',
      });

      expect(usersService.create).toHaveBeenCalledWith({
        email: 'john@example.com',
        password: '$2b$12$hashedpassword',
        firstName: 'John',
        lastName: 'Doe',
        isOrganizer: true,
        username: 'john_doe',
        organizationName: 'Chess Club',
        organizationDescription: 'Campus chess organization',
      });
    });

    it('should throw ConflictException if username already exists', async () => {
      usersService.findByEmail.mockResolvedValue(null);
      usersService.findByUsername.mockResolvedValue({ ...mockUser, username: 'johnny' } as any);

      await expect(
        service.register({
          ...registerDto,
          username: 'johnny',
        }),
      ).rejects.toThrow(ConflictException);
      expect(usersService.create).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when organizer signup misses organization name', async () => {
      usersService.findByEmail.mockResolvedValue(null);

      await expect(
        service.register({
          ...registerDto,
          isOrganizer: true,
        }),
      ).rejects.toThrow(BadRequestException);
      expect(usersService.create).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when username is whitespace only', async () => {
      await expect(
        service.register({
          ...registerDto,
          username: '   ',
        }),
      ).rejects.toThrow(BadRequestException);
      expect(usersService.create).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when username contains invalid characters', async () => {
      await expect(
        service.register({
          ...registerDto,
          username: 'john-doe',
        }),
      ).rejects.toThrow(BadRequestException);
      expect(usersService.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    const loginDto = {
      email: 'john@example.com',
      password: 'SecurePass123!',
    };

    it('should login successfully with valid credentials', async () => {
      usersService.findByEmail.mockResolvedValue(mockUser as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      jwtService.sign.mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');
      configService.get.mockReturnValue('7d');

      const result = await service.login(loginDto);

      expect(result.accessToken).toBe('access-token');
      expect(result.refreshToken).toBe('refresh-token');
      expect(result.user.email).toBe('john@example.com');
    });

    it('should throw UnauthorizedException if user not found', async () => {
      usersService.findByEmail.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if password is wrong', async () => {
      usersService.findByEmail.mockResolvedValue(mockUser as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if user is banned', async () => {
      const bannedUser = { ...mockUser, isBanned: true };
      usersService.findByEmail.mockResolvedValue(bannedUser as any);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw "Your account has been banned" for banned users', async () => {
      const bannedUser = { ...mockUser, isBanned: true };
      usersService.findByEmail.mockResolvedValue(bannedUser as any);

      await expect(service.login(loginDto)).rejects.toThrow('Your account has been banned');
    });
  });

  describe('refreshTokens', () => {
    it('should refresh tokens with valid refresh token', async () => {
      const payload = {
        sub: 'user-uuid-1',
        email: 'john@example.com',
        role: 'USER',
        isOrganizer: false,
        tokenType: 'refresh',
      };
      jwtService.verify.mockReturnValue(payload);
      usersService.findById.mockResolvedValue(mockUser as any);
      jwtService.sign.mockReturnValueOnce('new-access').mockReturnValueOnce('new-refresh');
      configService.get.mockReturnValue('secret');

      const result = await service.refreshTokens('valid-refresh-token');

      expect(result.accessToken).toBe('new-access');
      expect(result.refreshToken).toBe('new-refresh');
    });

    it('should throw UnauthorizedException if refresh token is invalid', async () => {
      jwtService.verify.mockImplementation(() => {
        throw new Error('invalid token');
      });

      await expect(service.refreshTokens('bad-token')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if user not found after token verify', async () => {
      jwtService.verify.mockReturnValue({ sub: 'nonexistent', tokenType: 'refresh' });
      usersService.findById.mockResolvedValue(null);

      await expect(service.refreshTokens('valid-token')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if user is banned during refresh', async () => {
      const payload = { sub: 'user-uuid-1', tokenType: 'refresh' };
      jwtService.verify.mockReturnValue(payload);
      usersService.findById.mockResolvedValue({ ...mockUser, isBanned: true } as any);

      await expect(service.refreshTokens('valid-token')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if token type is not refresh', async () => {
      jwtService.verify.mockReturnValue({ sub: 'user-uuid-1', tokenType: 'access' });

      await expect(service.refreshTokens('access-token')).rejects.toThrow(UnauthorizedException);
      expect(usersService.findById).not.toHaveBeenCalled();
    });
  });

  describe('validateUser', () => {
    const payload = { sub: 'user-uuid-1', email: 'john@example.com', role: 'USER', isOrganizer: false };

    it('should return user for valid payload', async () => {
      usersService.findById.mockResolvedValue(mockUser as any);

      const result = await service.validateUser(payload);

      expect(result).toEqual(mockUser);
    });

    it('should throw UnauthorizedException if user not found', async () => {
      usersService.findById.mockResolvedValue(null);

      await expect(service.validateUser(payload)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if user is banned', async () => {
      usersService.findById.mockResolvedValue({ ...mockUser, isBanned: true } as any);

      await expect(service.validateUser(payload)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('generateTokens (via register/login)', () => {
    it('should include correct payload in JWT sign calls', async () => {
      usersService.findByEmail.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed');
      usersService.create.mockResolvedValue(mockUser as any);
      jwtService.sign.mockReturnValue('token');
      configService.get.mockReturnValue('secret');

      await service.register({
        email: 'john@example.com',
        password: 'Pass1234!',
        firstName: 'John',
        lastName: 'Doe',
        username: 'john_doe',
      });

      expect(jwtService.sign).toHaveBeenCalledWith({
        sub: mockUser.id,
        email: mockUser.email,
        role: mockUser.role,
        isOrganizer: mockUser.isOrganizer,
        tokenType: 'access',
      });
    });
  });

  describe('validateOrCreateOAuthUser', () => {
    const oauthProfile = {
      provider: '42',
      providerId: '42-user-1',
      email: 'oauth@example.com',
      firstName: 'OAuth',
      lastName: 'User',
    };

    it('should create a new OAuth user with a generated username', async () => {
      usersService.findByOAuthProvider.mockResolvedValue(null);
      usersService.findByEmail.mockResolvedValue(null);
      usersService.generateUniqueUsername.mockResolvedValue('oauthuser_123456');
      usersService.create.mockResolvedValue({
        ...mockUser,
        email: oauthProfile.email,
        username: 'oauthuser_123456',
      });

      const result = await service.validateOrCreateOAuthUser(oauthProfile);

      expect(usersService.generateUniqueUsername).toHaveBeenCalledWith('oauth');
      expect(usersService.create).toHaveBeenCalledWith({
        email: oauthProfile.email,
        firstName: oauthProfile.firstName,
        lastName: oauthProfile.lastName,
        username: 'oauthuser_123456',
        oauthProvider: oauthProfile.provider,
        oauthProviderId: oauthProfile.providerId,
        password: null,
        isOrganizer: false,
      });
      expect(result.username).toBe('oauthuser_123456');
    });

    it('should backfill a generated username when linking an OAuth account without one', async () => {
      usersService.findByOAuthProvider.mockResolvedValue(null);
      usersService.findByEmail.mockResolvedValue({ ...mockUser, id: 'user-1', username: null });
      usersService.linkOAuthAccount.mockResolvedValue({ ...mockUser, id: 'user-1', username: 'linked_123456' });

      const result = await service.validateOrCreateOAuthUser(oauthProfile);

      expect(usersService.linkOAuthAccount).toHaveBeenCalledWith('user-1', '42', '42-user-1');
      expect(result.username).toBe('linked_123456');
      expect(usersService.create).not.toHaveBeenCalled();
    });
  });
});
