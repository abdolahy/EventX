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

  // ── 42 Network OAuth ────────────────────────────────────

  @Get('42')
  @ApiOperation({ summary: 'Initiate 42 Network OAuth login' })
  async login42(@Res() res: Response) {
    // Check if OAuth is properly configured
    const clientID = this.configService.get<string>('OAUTH_42_CLIENT_ID');
    const clientSecret = this.configService.get<string>('OAUTH_42_CLIENT_SECRET');
    
    const isConfigured = clientID && clientSecret &&
                         clientID !== 'your_42_client_id' &&
                         clientSecret !== 'your_42_client_secret' &&
                         clientID !== 'your-42-client-id' &&
                         clientSecret !== 'your-42-client-secret';
    
    if (!isConfigured) {
      const frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'https://localhost:8443';
      const errorMessage = encodeURIComponent('42 OAuth is not configured. Please set OAUTH_42_CLIENT_ID and OAUTH_42_CLIENT_SECRET in the backend environment.');
      return res.redirect(`${frontendUrl}/auth/42/callback?error=${errorMessage}`);
    }
    
    // If configured, continue with passport authentication
    // This will be handled by the Guard42
    return res.redirect('/api/v1/auth/42/authenticate');
  }

  @Get('42/authenticate')
  @UseGuards(Guard42)
  @ApiOperation({ summary: '42 Network OAuth authentication handler' })
  async login42Authenticate() {
    // Passport handles the redirect to 42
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
    
    // Redirect to frontend callback page with tokens as query params
    const frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'https://localhost:8443';
    const redirectUrl = `${frontendUrl}/auth/42/callback?accessToken=${encodeURIComponent(tokenResponse.accessToken)}&refreshToken=${encodeURIComponent(tokenResponse.refreshToken)}`;
    
    return { url: redirectUrl };
  }
}
