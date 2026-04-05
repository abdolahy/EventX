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

  beforeEach(() => {
    guard = new OrganizerGuard();
  });

  it('should allow access for organizer users', () => {
    const context = createMockContext({ isOrganizer: true, role: 'USER' });
    expect(guard.canActivate(context)).toBe(true);
  });

  it('should allow access for SUPER_ADMIN even if not organizer', () => {
    const context = createMockContext({ isOrganizer: false, role: 'SUPER_ADMIN' });
    expect(guard.canActivate(context)).toBe(true);
  });

  it('should throw ForbiddenException for non-organizer regular user', () => {
    const context = createMockContext({ isOrganizer: false, role: 'USER' });
    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });

  it('should throw ForbiddenException with correct message for non-organizer', () => {
    const context = createMockContext({ isOrganizer: false, role: 'USER' });
    expect(() => guard.canActivate(context)).toThrow(
      'Only organizers can perform this action',
    );
  });

  it('should throw ForbiddenException when user is null', () => {
    const context = createMockContext(null);
    expect(() => guard.canActivate(context)).toThrow('Authentication required');
  });

  it('should throw ForbiddenException when user is undefined', () => {
    const context = createMockContext(undefined);
    expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
  });
});
