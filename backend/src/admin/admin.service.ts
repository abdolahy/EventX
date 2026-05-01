import { Injectable, Logger } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { ConfigService } from '@nestjs/config';

export interface AdminCredentials {
  username: string;
  password: string;
}

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);
  private admins: AdminCredentials[] = [];

  constructor(private configService: ConfigService, private usersService: UsersService) {
    this.loadAdmins();
  }

  private stripWrappingQuotes(value: string): string {
    const trimmed = value.trim();
    if (
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'"))
    ) {
      return trimmed.slice(1, -1);
    }
    return trimmed;
  }

  private loadAdmins() {
    const adminsEnv = this.configService.get<string>('SUPER_ADMINS', '');
    
    if (!adminsEnv) {
      this.logger.warn('No SUPER_ADMINS configured in environment');
      return;
    }

    const normalizedEnv = this.stripWrappingQuotes(adminsEnv);

    this.admins = normalizedEnv
      .split(',')
      .map((entry) => entry.trim())
      .filter((entry) => entry.length > 0)
      .map((entry) => {
        const separator = entry.indexOf(':');
        if (separator <= 0) {
          return null;
        }

        const username = this.stripWrappingQuotes(entry.slice(0, separator));
        const password = this.stripWrappingQuotes(entry.slice(separator + 1));

        if (!username || !password) {
          return null;
        }

        return { username, password };
      })
      .filter((admin): admin is AdminCredentials => Boolean(admin));

    this.logger.log(`Loaded ${this.admins.length} super admin(s)`);
  }

  getAdminUsernames(): string[] {
    return this.admins.map((admin) => admin.username);
  }

  isAdmin(username: string): boolean {
    return this.admins.some((admin) => admin.username === username.trim());
  }

  validateAdminCredentials(username: string, password: string): boolean {
    const normalizedUsername = username.trim();
    return this.admins.some(
      (admin) => admin.username === normalizedUsername && admin.password === password,
    );
  }

  async validateAdminCredentialsAsync(username: string, password: string): Promise<boolean> {
    if (this.validateAdminCredentials(username, password)) return true;
    // Fallback: bcrypt hash stored on the SUPER_ADMIN user row in the DB
    // (this is what /auth/change-password updates).
    const user = await this.usersService.findByUsername(username.trim());
    if (!user || user.role !== 'SUPER_ADMIN' || !user.password) return false;
    return bcrypt.compare(password, user.password);
  }

  getAdminByUsername(username: string): AdminCredentials | undefined {
    return this.admins.find((admin) => admin.username === username.trim());
  }
}
