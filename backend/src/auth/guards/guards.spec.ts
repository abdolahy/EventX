import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { OrganizerGuard } from './organizer.guard';

// ─── Helper to create mock ExecutionContext ──────────────────
function createMockContext(user: any): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ user }),
      getResponse: () => ({}),
      getNext: () => jest.fn(),
    }),
    getHandler: () => jest.fn(),
    getClass: () => jest.fn() as any,
    getArgs: () => [],
    getArgByIndex: () => null,
    switchToRpc: () => ({} as any),
    switchToWs: () => ({} as any),
    getType: () => 'http' as any,
  } as unknown as ExecutionContext;
}

// ═══════════════════════════════════════════════════════════════
// RolesGuard
// ═══════════════════════════════════════════════════════════════
describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new RolesGuard(reflector);
  });

  it('should allow access when no roles are required', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);

    const context = createMockContext({ role: 'USER' });
    expect(guard.canActivate(context)).toBe(true);
  });

  it('should allow access when user has required role', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['SUPER_ADMIN']);

    const context = createMockContext({ role: 'SUPER_ADMIN' });
    expect(guard.canActivate(context)).toBe(true);
  });

  it('should deny access when user does not have required role', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['SUPER_ADMIN']);

    const context = createMockContext({ role: 'USER' });
    expect(guard.canActivate(context)).toBe(false);
  });

  it('should allow access when user has one of multiple required roles', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['SUPER_ADMIN', 'MODERATOR']);

    const context = createMockContext({ role: 'SUPER_ADMIN' });
    expect(guard.canActivate(context)).toBe(true);
  });

  it('should deny access when user role matches none of required roles', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['SUPER_ADMIN', 'MODERATOR']);

    const context = createMockContext({ role: 'USER' });
    expect(guard.canActivate(context)).toBe(false);
  });
});

// ═══════════════════════════════════════════════════════════════
// OrganizerGuard
// ═══════════════════════════════════════════════════════════════
describe('OrganizerGuard', () => {
  let guard: OrganizerGuard;
  let prisma: { organizationProfile: { findUnique: jest.Mock } };

  beforeEach(() => {
    prisma = {
      organizationProfile: {
        findUnique: jest.fn(),
      },
    };
    guard = new OrganizerGuard(prisma as any);
  });

  it('should allow access for approved organizer users', async () => {
    prisma.organizationProfile.findUnique.mockResolvedValue({ approvalStatus: 'APPROVED' });
    const context = createMockContext({ isOrganizer: true, role: 'USER', id: 'user-1' });
    expect(await guard.canActivate(context)).toBe(true);
  });

  it('should allow access for SUPER_ADMIN even if not organizer', async () => {
    const context = createMockContext({ isOrganizer: false, role: 'SUPER_ADMIN' });
    expect(await guard.canActivate(context)).toBe(true);
  });

  it('should throw ForbiddenException for non-organizer regular user', async () => {
    const context = createMockContext({ isOrganizer: false, role: 'USER' });
    await expect(guard.canActivate(context)).rejects.toThrow(ForbiddenException);
  });

  it('should throw ForbiddenException with correct message for non-organizer', async () => {
    const context = createMockContext({ isOrganizer: false, role: 'USER' });
    await expect(guard.canActivate(context)).rejects.toThrow(
      'Only organizers can perform this action',
    );
  });

  it('should throw ForbiddenException when organization is pending approval', async () => {
    prisma.organizationProfile.findUnique.mockResolvedValue({ approvalStatus: 'PENDING' });
    const context = createMockContext({ isOrganizer: true, role: 'USER', id: 'user-1' });
    await expect(guard.canActivate(context)).rejects.toThrow(
      'Your organization is pending approval. Please wait for admin approval.',
    );
  });

  it('should throw ForbiddenException when organization is rejected', async () => {
    prisma.organizationProfile.findUnique.mockResolvedValue({ approvalStatus: 'REJECTED' });
    const context = createMockContext({ isOrganizer: true, role: 'USER', id: 'user-1' });
    await expect(guard.canActivate(context)).rejects.toThrow(
      'Your organization is pending approval. Please wait for admin approval.',
    );
  });

  it('should throw ForbiddenException when user is null', async () => {
    const context = createMockContext(null);
    await expect(guard.canActivate(context)).rejects.toThrow('Authentication required');
  });

  it('should throw ForbiddenException when user is undefined', async () => {
    const context = createMockContext(undefined);
    await expect(guard.canActivate(context)).rejects.toThrow(ForbiddenException);
  });
});
