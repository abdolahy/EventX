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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { Guard42 } from './guards/42-auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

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
  @UseGuards(Guard42)
  @ApiOperation({ summary: 'Initiate 42 Network OAuth login' })
  async login42() {
    // Passport handles the redirect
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
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const redirectUrl = `${frontendUrl}/auth/42/callback?accessToken=${encodeURIComponent(tokenResponse.accessToken)}&refreshToken=${encodeURIComponent(tokenResponse.refreshToken)}`;
    
    return { url: redirectUrl };
  }
}
