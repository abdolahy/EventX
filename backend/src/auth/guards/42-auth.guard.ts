import { Injectable, UnauthorizedException, ServiceUnavailableException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class Guard42 extends AuthGuard('42') {
  handleRequest(err: any, user: any, info: any, context: any) {
    // Check for specific OAuth errors
    if (info?.message?.includes('invalid_client') || 
        info?.message?.includes('client_id') ||
        err?.message?.includes('OAuth')) {
      throw new ServiceUnavailableException(
        '42 OAuth authentication is not properly configured. Please contact an administrator.'
      );
    }

    if (err || !user) {
      throw err || new UnauthorizedException('42 authentication failed');
    }

    return user;
  }

  async canActivate(context: any): Promise<boolean> {
    const result = (await super.canActivate(context)) as boolean;
    return result;
  }
}
