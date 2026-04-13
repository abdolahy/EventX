import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class Guard42 extends AuthGuard('42') {
  async canActivate(context: any): Promise<boolean> {
    const result = (await super.canActivate(context)) as boolean;
    const request = context.getRequest();
    // Passport sets user on request after successful authentication
    return result;
  }
}
