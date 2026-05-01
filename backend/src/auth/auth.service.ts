import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  isOrganizer: boolean;
  tokenType?: 'access' | 'refresh';
}

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    username: string | null;
    role: string;
    isOrganizer: boolean;
    onboardingCompleted: boolean;
    isBanned?: boolean;
  };
}

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,30}$/;

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<TokenResponse> {
    const normalizedUsername = dto.username?.trim();
    if (!normalizedUsername) {
      throw new BadRequestException('Username is required');
    }
    if (!USERNAME_PATTERN.test(normalizedUsername)) {
      throw new BadRequestException(
        'Username must be 3-30 characters and use only letters, numbers, and underscores',
      );
    }

    const existingUser = await this.usersService.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const existingByUsername = await this.usersService.findByUsername(
      normalizedUsername,
    );
    if (existingByUsername) {
      throw new ConflictException('Username already taken');
    }

    if (dto.isOrganizer && !dto.organizationName?.trim()) {
      throw new BadRequestException(
        'Organization name is required for organizer signup',
      );
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);

    const createPayload: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      isOrganizer: boolean;
      username: string;
      organizationName?: string;
      organizationDescription?: string;
    } = {
      email: dto.email,
      password: hashedPassword,
      firstName: dto.firstName,
      lastName: dto.lastName,
      isOrganizer: dto.isOrganizer ?? false,
      username: normalizedUsername,
    };

    if (dto.isOrganizer) {
      createPayload.organizationName = dto.organizationName?.trim();
      createPayload.organizationDescription = dto.organizationDescription?.trim();
    }

    const user = await this.usersService.create({
      ...createPayload,
    });

    return this.generateTokens(user, user.isBanned);
  }

  async login(dto: LoginDto): Promise<TokenResponse> {
    let user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      user = await this.usersService.findByUsername(dto.email);
    }
    
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.password) {
      throw new UnauthorizedException('Please login with OAuth provider');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.generateTokens(user, user.isBanned);
  }

  async refreshTokens(refreshToken: string): Promise<TokenResponse> {
    try {
      const payload = this.jwtService.verify<JwtPayload>(refreshToken, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      });

      if (payload.tokenType !== 'refresh') {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const user = await this.usersService.findById(payload.sub);
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      return this.generateTokens(user, user.isBanned);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async validateUser(payload: JwtPayload) {
    const user = await this.usersService.findById(payload.sub);
    if (!user || user.isBanned) {
      throw new UnauthorizedException();
    }
    return user;
  }

  async validateOrCreateOAuthUser(oauthProfile: {
    provider: string;
    providerId: string;
    email: string;
    firstName: string;
    lastName: string;
    isOrganizer?: boolean;
  }): Promise<any> {
    let user = await this.usersService.findByOAuthProvider(
      oauthProfile.provider,
      oauthProfile.providerId,
    );

    if (!user && oauthProfile.email) {
      user = await this.usersService.findByEmail(oauthProfile.email);
      
      if (user) {
        user = await this.usersService.linkOAuthAccount(
          user.id,
          oauthProfile.provider,
          oauthProfile.providerId,
        );
      }
    }

    if (!user) {
      const generatedUsername = await this.usersService.generateUniqueUsername(
        oauthProfile.email.split('@')[0] ||
          `${oauthProfile.firstName}${oauthProfile.lastName}`,
      );
      user = await this.usersService.create({
        email: oauthProfile.email,
        firstName: oauthProfile.firstName,
        lastName: oauthProfile.lastName,
        username: generatedUsername,
        oauthProvider: oauthProfile.provider,
        oauthProviderId: oauthProfile.providerId,
        password: null,
        isOrganizer: oauthProfile.isOrganizer || false,
      });
    } else if (!user.username) {
      user = await this.usersService.linkOAuthAccount(
        user.id,
        oauthProfile.provider,
        oauthProfile.providerId,
      );
    }

    return user;
  }

  generateTokens(user: any, isBanned: boolean = false): TokenResponse {
    const payload: Omit<JwtPayload, 'tokenType'> = {
      sub: user.id,
      email: user.email,
      role: user.role,
      isOrganizer: user.isOrganizer,
    };

    const accessToken = this.jwtService.sign({
      ...payload,
      tokenType: 'access',
    });

    const refreshToken = this.jwtService.sign(
      {
        ...payload,
        tokenType: 'refresh',
      },
      {
      secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: this.config.get<string>('JWT_REFRESH_EXPIRY', '7d'),
      },
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        role: user.role,
        isOrganizer: user.isOrganizer,
        onboardingCompleted: user.onboardingCompleted,
        isBanned,
      },
    };
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException('New password must be different');
    }
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    let ok = false;
    if (user.password) {
      ok = await bcrypt.compare(dto.currentPassword, user.password);
    }
    // SUPER_ADMINs may be using their SUPER_ADMINS env credential as
    // their "current" password (since /admin/login validates against
    // that env, not against the bcrypt hash). Accept it as a fallback so
    // they can change their password without first knowing the seeded
    // bcrypt password.
    if (!ok && user.role === 'SUPER_ADMIN' && user.username) {
      const env = this.configService.get<string>('SUPER_ADMINS', '');
      const stripQ = (v: string) => {
        const t = v.trim();
        return (t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))
          ? t.slice(1, -1)
          : t;
      };
      const cleaned = stripQ(env);
      for (const entry of cleaned.split(',')) {
        const sep = entry.indexOf(':');
        if (sep <= 0) continue;
        const u = stripQ(entry.slice(0, sep));
        const pw = stripQ(entry.slice(sep + 1));
        if (u === user.username && pw === dto.currentPassword) { ok = true; break; }
      }
    }
    if (!ok) throw new UnauthorizedException('Current password is incorrect');
    const hashed = await bcrypt.hash(dto.newPassword, 12);
    await this.usersService.updatePassword(userId, hashed);
    return { success: true };
  }
}
