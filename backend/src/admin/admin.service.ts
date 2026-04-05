import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface AdminCredentials {
  username: string;
  password: string;
}

@Injectable()
export class AdminService {
  private admins: AdminCredentials[] = [];

  constructor(private configService: ConfigService) {
    this.loadAdmins();
  }

  private loadAdmins() {
    const adminsEnv = this.configService.get<string>('SUPER_ADMINS', '');
    
    if (!adminsEnv) {
      console.warn('No SUPER_ADMINS configured in environment');
      return;
    }

    this.admins = adminsEnv.split(',').map((entry) => {
      const [username, password] = entry.trim().split(':');
      return { username, password };
    }).filter((admin) => admin.username && admin.password);

    console.log(`Loaded ${this.admins.length} super admin(s)`);
  }

  getAdminUsernames(): string[] {
    return this.admins.map((admin) => admin.username);
  }

  isAdmin(username: string): boolean {
    return this.admins.some((admin) => admin.username === username);
  }

  validateAdminCredentials(username: string, password: string): boolean {
    return this.admins.some(
      (admin) => admin.username === username && admin.password === password,
    );
  }

  getAdminByUsername(username: string): AdminCredentials | undefined {
    return this.admins.find((admin) => admin.username === username);
  }
}
