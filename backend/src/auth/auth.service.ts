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

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  isOrganizer: boolean;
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

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<TokenResponse> {
    // Check if user already exists
    const existingUser = await this.usersService.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const normalizedUsername = dto.username?.trim();
    if (normalizedUsername) {
      const existingByUsername = await this.usersService.findByUsername(
        normalizedUsername,
      );
      if (existingByUsername) {
        throw new ConflictException('Username already taken');
      }
    }

    if (dto.isOrganizer && !dto.organizationName?.trim()) {
      throw new BadRequestException(
        'Organization name is required for organizer signup',
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(dto.password, 12);

    // Create user
    const createPayload: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      isOrganizer: boolean;
      username?: string;
      organizationName?: string;
      organizationDescription?: string;
    } = {
      email: dto.email,
      password: hashedPassword,
      firstName: dto.firstName,
      lastName: dto.lastName,
      isOrganizer: dto.isOrganizer ?? false,
    };

    if (normalizedUsername) {
      createPayload.username = normalizedUsername;
    }

    if (dto.isOrganizer) {
      createPayload.organizationName = dto.organizationName?.trim();
      createPayload.organizationDescription = dto.organizationDescription?.trim();
    }

    const user = await this.usersService.create({
      ...createPayload,
    });

    // Generate tokens
    return this.generateTokens(user, user.isBanned);
  }

  async login(dto: LoginDto): Promise<TokenResponse> {
    // Try to find user by email first, then by username
    let user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      user = await this.usersService.findByUsername(dto.email);
    }
    
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if user has a password (OAuth users may not)
    if (!user.password) {
      throw new UnauthorizedException('Please login with OAuth provider');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Allow banned users to login but flag them
    return this.generateTokens(user, user.isBanned);
  }

  async refreshTokens(refreshToken: string): Promise<TokenResponse> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      });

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
    // Try to find user by OAuth provider ID
    let user = await this.usersService.findByOAuthProvider(
      oauthProfile.provider,
      oauthProfile.providerId,
    );

    // If user doesn't exist via OAuth, try to find by email (for linking)
    if (!user && oauthProfile.email) {
      user = await this.usersService.findByEmail(oauthProfile.email);
      
      // If found by email, link the OAuth account
      if (user) {
        user = await this.usersService.linkOAuthAccount(
          user.id,
          oauthProfile.provider,
          oauthProfile.providerId,
        );
      }
    }

    // Create new user if doesn't exist
    if (!user) {
      user = await this.usersService.create({
        email: oauthProfile.email,
        firstName: oauthProfile.firstName,
        lastName: oauthProfile.lastName,
        oauthProvider: oauthProfile.provider,
        oauthProviderId: oauthProfile.providerId,
        password: null, // OAuth users don't have passwords
        isOrganizer: oauthProfile.isOrganizer || false, // Default to false (non-organizer)
      });
    }

    return user;
  }

  generateTokens(user: any, isBanned: boolean = false): TokenResponse {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      isOrganizer: user.isOrganizer,
    };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: this.config.get<string>('JWT_REFRESH_EXPIRY', '7d'),
    });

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
}
