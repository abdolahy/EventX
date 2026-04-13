import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

// Use require to avoid TypeScript type checking for passport-42
// eslint-disable-next-line @typescript-eslint/no-var-requires
const Strategy = require('passport-42').Strategy;

@Injectable()
export class Strategy42 extends PassportStrategy(Strategy, '42') {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      clientID: configService.get<string>('OAUTH_42_CLIENT_ID'),
      clientSecret: configService.get<string>('OAUTH_42_CLIENT_SECRET'),
      callbackURL: configService.get<string>('OAUTH_42_REDIRECT_URI'),
    });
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
      avatarUrl: profile.photos?.[0]?.value,
      isOrganizer: false, // Default new OAuth users to regular users
    });
    return user;
  }
}
