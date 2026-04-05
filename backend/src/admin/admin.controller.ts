import { Controller, Get, Post, Body, UseGuards, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Admin login with username and password' })
  async adminLogin(@Body() body: { username: string; password: string }) {
    const { username, password } = body;
    
    if (!username || !password) {
      throw new UnauthorizedException('Username and password are required');
    }

    const isValid = this.adminService.validateAdminCredentials(username, password);
    
    if (!isValid) {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    return {
      success: true,
      username,
      message: `Welcome, ${username}!`,
    };
  }

  @Public()
  @Get('list')
  @ApiOperation({ summary: 'Get list of admin usernames' })
  getAdminUsernames() {
    return {
      admins: this.adminService.getAdminUsernames(),
    };
  }

  @Public()
  @Post('verify')
  @ApiOperation({ summary: 'Check if a username is an admin' })
  verifyAdmin(@Body() body: { username: string }) {
    const { username } = body;
    return {
      isAdmin: this.adminService.isAdmin(username),
      username,
    };
  }
}
