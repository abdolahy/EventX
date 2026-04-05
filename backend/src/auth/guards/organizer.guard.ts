import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class OrganizerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user } = context.switchToHttp().getRequest();
    
    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    if (!user.isOrganizer && user.role !== 'SUPER_ADMIN') {
      throw new ForbiddenException('Only organizers can perform this action');
    }

    return true;
  }
}
