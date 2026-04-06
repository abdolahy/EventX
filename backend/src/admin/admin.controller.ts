import { Controller, Get, Post, Patch, Body, Param, Headers, ParseUUIDPipe, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { OrganizationsService } from '../organizations/organizations.service';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly organizationsService: OrganizationsService,
  ) {}

  private requireAdmin(adminUsername: string | undefined): string {
    const username = adminUsername?.trim() ?? '';
    if (!username || !this.adminService.isAdmin(username)) {
      throw new UnauthorizedException('Admin access required');
    }
    return username;
  }

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Admin login with username and password' })
  async adminLogin(@Body() body: { username: string; password: string }) {
    const username = body.username?.trim() ?? '';
    const password = body.password;
    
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
    const username = body.username?.trim() ?? '';
    return {
      isAdmin: this.adminService.isAdmin(username),
      username,
    };
  }

  @Public()
  @Get('organizations')
  @ApiOperation({ summary: '[Admin] List all organizations' })
  listAllOrganizations(@Headers('x-admin-username') adminUsername: string) {
    this.requireAdmin(adminUsername);
    return this.organizationsService.listAll();
  }

  @Public()
  @Patch('organizations/:id/ban')
  @ApiOperation({ summary: '[Admin] Ban an organization and its user' })
  banOrganization(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-admin-username') adminUsername: string,
  ) {
    const reviewer = this.requireAdmin(adminUsername);
    return this.organizationsService.ban(id, reviewer);
  }

  @Public()
  @Patch('organizations/:id/review')
  @ApiOperation({ summary: '[Admin] Approve or reject an organization' })
  reviewOrganization(
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('x-admin-username') adminUsername: string,
    @Body() body: { status: 'APPROVED' | 'REJECTED' },
  ) {
    const reviewer = this.requireAdmin(adminUsername);
    if (!body.status || !['APPROVED', 'REJECTED'].includes(body.status)) {
      throw new BadRequestException('status must be APPROVED or REJECTED');
    }
    return this.organizationsService.review(id, body.status, reviewer);
  }
}
