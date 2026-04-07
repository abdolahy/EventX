import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class OrganizerGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const { user } = context.switchToHttp().getRequest();
    
    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    if (user.role === 'SUPER_ADMIN') {
      return true;
    }

    if (!user.isOrganizer) {
      throw new ForbiddenException('Only organizers can perform this action');
    }

    // Check if organization is approved
    const orgProfile = await this.prisma.organizationProfile.findUnique({
      where: { userId: user.id },
      select: { approvalStatus: true },
    });

    if (!orgProfile || orgProfile.approvalStatus !== 'APPROVED') {
      throw new ForbiddenException('Your organization is pending approval. Please wait for admin approval.');
    }

    return true;
  }
}
