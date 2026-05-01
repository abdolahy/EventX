import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Get,
  Req,
  Redirect,
  UnauthorizedException,
  Res,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { Guard42 } from './guards/42-auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email and password' })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token using refresh token' })
  async refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshTokens(dto.refreshToken);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current authenticated user' })
  async me(@Req() req: any) {
    const { password, ...user } = req.user;
    return user;
  }

  private resolveFrontendUrl(req: any): string {
    const configured = this.configService.get<string>('FRONTEND_URL');
    if (configured) return configured;
    const proto =
      (req?.headers?.['x-forwarded-proto'] as string | undefined) ||
      (req?.protocol as string | undefined) ||
      'http';
    const host = req?.headers?.host as string | undefined;
    return host ? `${proto}://${host}` : 'http://localhost:8080';
  }

  @Get('42')
  @ApiOperation({ summary: 'Initiate 42 Network OAuth login' })
  async login42(@Req() req: any, @Res() res: Response) {
    const clientID = this.configService.get<string>('OAUTH_42_CLIENT_ID');
    const clientSecret = this.configService.get<string>('OAUTH_42_CLIENT_SECRET');

    const isConfigured = clientID && clientSecret &&
                         clientID !== 'your_42_client_id' &&
                         clientSecret !== 'your_42_client_secret' &&
                         clientID !== 'your-42-client-id' &&
                         clientSecret !== 'your-42-client-secret';

    if (!isConfigured) {
      const frontendUrl = this.resolveFrontendUrl(req);
      const errorMessage = encodeURIComponent('42 OAuth is not configured. Please set OAUTH_42_CLIENT_ID and OAUTH_42_CLIENT_SECRET in the backend environment.');
      return res.redirect(`${frontendUrl}/auth/42/callback?error=${errorMessage}`);
    }
    
    return res.redirect('/api/v1/auth/42/authenticate');
  }

  @Get('42/authenticate')
  @UseGuards(Guard42)
  @ApiOperation({ summary: '42 Network OAuth authentication handler' })
  async login42Authenticate() {
  }

  @Get('42/callback')
  @UseGuards(Guard42)
  @ApiOperation({ summary: '42 Network OAuth callback' })
  @Redirect()
  async callback42(@Req() req: any) {
    if (!req.user) {
      throw new UnauthorizedException('Authentication failed');
    }

    const tokenResponse = await this.authService.generateTokens(req.user);

    const frontendUrl = this.resolveFrontendUrl(req);
    const redirectUrl = `${frontendUrl}/auth/42/callback?accessToken=${encodeURIComponent(tokenResponse.accessToken)}&refreshToken=${encodeURIComponent(tokenResponse.refreshToken)}`;
    
    return { url: redirectUrl };
  }

  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change the authenticated user password' })
  async changePassword(@Req() req: any, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(req.user.id, dto);
  }
}
