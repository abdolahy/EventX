import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

// Use require to avoid TypeScript type checking for passport-42
// eslint-disable-next-line @typescript-eslint/no-var-requires
const Strategy = require('passport-42').Strategy;

@Injectable()
export class Strategy42 extends PassportStrategy(Strategy, '42') {
  private readonly isConfigured: boolean;

  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    const clientID = configService.get<string>('OAUTH_42_CLIENT_ID');
    const clientSecret = configService.get<string>('OAUTH_42_CLIENT_SECRET');
    const callbackURL = configService.get<string>('OAUTH_42_REDIRECT_URI');

    // Check if OAuth is properly configured
    const isConfigured = !!(clientID && clientSecret && callbackURL &&
                         clientID !== 'your_42_client_id' &&
                         clientSecret !== 'your_42_client_secret');

    super({
      clientID: clientID || 'placeholder',
      clientSecret: clientSecret || 'placeholder',
      callbackURL: callbackURL || 'http://localhost:4000/api/v1/auth/42/callback',
    });

    this.isConfigured = isConfigured;
  }

  /**
   * Check if 42 OAuth is properly configured
   */
  isOAuthConfigured(): boolean {
    return this.isConfigured;
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
  ): Promise<any> {
    const user = await this.authService.validateOrCreateOAuthUser({
      provider: '42',
      providerId: profile.id,
      email: profile.emails?.[0]?.value,
      firstName: profile.name?.givenName || profile.displayName || 'User',
      lastName: profile.name?.familyName || '',
      isOrganizer: false, // Default new OAuth users to regular users
    });
    return user;
  }
}
