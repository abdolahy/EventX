import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { OrganizationsService } from './organizations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OrganizerGuard } from '../auth/guards/organizer.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ReviewOrganizationDto } from './dto/review-organization.dto';

@ApiTags('Organizations')
@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get()
  @ApiOperation({ summary: 'List approved organizations' })
  listApproved() {
    return this.organizationsService.listApproved();
  }

  @Get('me')
  @UseGuards(JwtAuthGuard, OrganizerGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current organizer organization profile' })
  getMine(@CurrentUser() user: any) {
    return this.organizationsService.findMine(user.id);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard, OrganizerGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update current organizer organization profile' })
  updateMine(@CurrentUser() user: any, @Body() dto: UpdateOrganizationDto) {
    return this.organizationsService.updateMine(user.id, dto);
  }

  @Get('pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] List pending organization profiles' })
  listPending() {
    return this.organizationsService.listPending();
  }

  @Patch(':id/review')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] Approve or reject an organization profile' })
  review(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReviewOrganizationDto,
    @CurrentUser() user: any,
  ) {
    const reviewer = user.username || user.email || user.id;
    return this.organizationsService.review(id, dto.status, reviewer);
  }
}
