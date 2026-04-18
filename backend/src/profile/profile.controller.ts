import {
  Controller,
  Get,
  Patch,
  Post,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Body,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { ProfileService } from './profile.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UpdateProfileDto } from '../users/dto/update-profile.dto';

@ApiTags('Profile')
@Controller('profile')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  /**
   * GET /profile - Get current user's private profile
   * This is the main private profile endpoint
   */
  @Get()
  @ApiOperation({ summary: 'Get current user private profile with all details' })
  async getProfile(@CurrentUser() user: any) {
    return this.profileService.getUserProfile(user.id);
  }

  /**
   * PATCH /profile - Update current user's profile information
   * (name, username, etc. - without file upload)
   */
  @Patch()
  @ApiOperation({ summary: 'Update current user profile information' })
  async updateProfile(
    @CurrentUser() user: any,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.profileService.updateProfile(user.id, dto);
  }

  /**
   * POST /profile/avatar - Upload and set user profile avatar
   * This endpoint handles file upload and updates the user's avatar
   */
  @Post('avatar')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Profile image (JPEG, PNG, WebP, GIF - max 5MB)',
        },
      },
    },
  })
  @ApiOperation({
    summary: 'Upload and set user profile avatar image',
    description: 'Upload a new profile picture. Old profile picture will be automatically deleted.',
  })
  async uploadAvatar(
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    return this.profileService.updateUserAvatar(user.id, file.filename);
  }

  /**
   * DELETE /profile/avatar - Remove user profile avatar
   */
  @Patch('avatar/remove')
  @ApiOperation({ summary: 'Remove user profile avatar' })
  async removeAvatar(@CurrentUser() user: any) {
    return this.profileService.removeUserAvatar(user.id);
  }
}
