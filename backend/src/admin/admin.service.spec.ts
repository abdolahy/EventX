import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { AdminService } from './admin.service';

describe('AdminService', () => {
  let service: AdminService;

  // ─── With admins configured ────────────────────────────────
  describe('with SUPER_ADMINS configured', () => {
    beforeEach(async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockReturnValue('admin1:pass1,admin2:pass2'),
            },
          },
        ],
      }).compile();

      service = module.get<AdminService>(AdminService);
    });

    describe('getAdminUsernames', () => {
      it('should return list of admin usernames', () => {
        const usernames = service.getAdminUsernames();
        expect(usernames).toEqual(['admin1', 'admin2']);
      });

      it('should not include passwords', () => {
        const usernames = service.getAdminUsernames();
        expect(usernames).not.toContain('pass1');
        expect(usernames).not.toContain('pass2');
      });
    });

    describe('isAdmin', () => {
      it('should return true for valid admin username', () => {
        expect(service.isAdmin('admin1')).toBe(true);
      });

      it('should return false for non-admin username', () => {
        expect(service.isAdmin('hacker')).toBe(false);
      });

      it('should return false for empty string', () => {
        expect(service.isAdmin('')).toBe(false);
      });
    });

    describe('validateAdminCredentials', () => {
      it('should return true for valid credentials', () => {
        expect(service.validateAdminCredentials('admin1', 'pass1')).toBe(true);
      });

      it('should allow leading/trailing spaces around username', () => {
        expect(service.validateAdminCredentials('  admin1  ', 'pass1')).toBe(true);
      });

      it('should return false for wrong password', () => {
        expect(service.validateAdminCredentials('admin1', 'wrongpass')).toBe(false);
      });

      it('should return false for wrong username', () => {
        expect(service.validateAdminCredentials('wronguser', 'pass1')).toBe(false);
      });

      it('should return false for empty credentials', () => {
        expect(service.validateAdminCredentials('', '')).toBe(false);
      });

      it('should validate second admin correctly', () => {
        expect(service.validateAdminCredentials('admin2', 'pass2')).toBe(true);
      });
    });

    describe('getAdminByUsername', () => {
      it('should return admin object for valid username', () => {
        const admin = service.getAdminByUsername('admin1');
        expect(admin).toEqual({ username: 'admin1', password: 'pass1' });
      });

      it('should return undefined for non-admin', () => {
        const admin = service.getAdminByUsername('nobody');
        expect(admin).toBeUndefined();
      });
    });
  });

  // ─── Without admins configured ─────────────────────────────
  describe('with no SUPER_ADMINS configured', () => {
    beforeEach(async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockReturnValue(''),
            },
          },
        ],
      }).compile();

      service = module.get<AdminService>(AdminService);
    });

    it('should return empty admin list', () => {
      expect(service.getAdminUsernames()).toEqual([]);
    });

    it('should not validate any credentials', () => {
      expect(service.validateAdminCredentials('admin', 'pass')).toBe(false);
    });

    it('should return false for isAdmin', () => {
      expect(service.isAdmin('admin')).toBe(false);
    });
  });

  // ─── Malformed env ─────────────────────────────────────────
  describe('with malformed SUPER_ADMINS env', () => {
    it('should handle entries without passwords', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockReturnValue('admin1:pass1,badentry,admin2:pass2'),
            },
          },
        ],
      }).compile();

      service = module.get<AdminService>(AdminService);

      // badentry has no password, should be filtered out
      const usernames = service.getAdminUsernames();
      expect(usernames).toEqual(['admin1', 'admin2']);
    });
  });

  // ─── Quoted env values ───────────────────────────────────
  describe('with quoted SUPER_ADMINS env', () => {
    beforeEach(async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminService,
          {
            provide: ConfigService,
            useValue: {
              get: jest
                .fn()
                .mockReturnValue('"Mr. Bit:Ub00k@Adm1n 2024!,prizmo:Pr1zm0@Ub00k#2024!"'),
            },
          },
        ],
      }).compile();

      service = module.get<AdminService>(AdminService);
    });

    it('should parse quoted SUPER_ADMINS and validate credentials', () => {
      expect(service.getAdminUsernames()).toEqual(['Mr. Bit', 'prizmo']);
      expect(service.validateAdminCredentials('Mr. Bit', 'Ub00k@Adm1n 2024!')).toBe(true);
      expect(service.validateAdminCredentials('prizmo', 'Pr1zm0@Ub00k#2024!')).toBe(true);
    });
  });
});
