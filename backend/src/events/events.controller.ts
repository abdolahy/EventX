import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  Query,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/guards/optional-jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { OrganizerGuard } from '../auth/guards/organizer.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Events')
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) { }

  @Post()
  @UseGuards(JwtAuthGuard, OrganizerGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new event (organizer only)' })
  create(@Body() dto: CreateEventDto) {
    return this.eventsService.create(dto);
  }

  @Get('platform-stats')
  @ApiOperation({ summary: 'Get public platform statistics' })
  getPlatformStats() {
    return this.eventsService.getPlatformStats();
  }

    @Get()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'List published events (with optional filters). Private events only visible to organization members.' })
  @ApiQuery({ name: 'tag', required: false, description: 'Filter by tag' })
  @ApiQuery({ name: 'type', required: false, enum: ['PUBLIC', 'PRIVATE'] })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @Query('tag') tag?: string,
    @Query('type') type?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @CurrentUser() user?: any,
  ) {
    return this.eventsService.findAll({
      tag,
      type,
      page: page ? parseInt(page, 10) : undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      userId: user?.id,
      userRole: user?.role,
    });
  }

  @Get('tags')
  @ApiOperation({ summary: 'List all unique tags used across events' })
  findAllTags() {
    return this.eventsService.findAllTags();
  }

  @Get('all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] List ALL events regardless of status' })
  findAllDebug() {
    return this.eventsService.findAllDebug();
  }

  @Get('organizer/:organizerId')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'List published events by organizer' })
  findByOrganizer(
    @Param('organizerId', ParseUUIDPipe) organizerId: string,
    @CurrentUser() user?: any,
  ) {
    return this.eventsService.findPublishedByOrganizer(
      organizerId,
      user ? { id: user.id, role: user.role } : undefined,
    );
  }

  @Get(':id')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Get event details by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user?: any) {
    return this.eventsService.findOne(
      id,
      user ? { id: user.id, role: user.role } : undefined,
    );
  }

  @Patch(':id/publish')
  @UseGuards(JwtAuthGuard, OrganizerGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Publish an event (transitions from DRAFT to PUBLISHED)' })
  publish(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.publish(id);
  }

  @Patch(':id/cancel')
  @UseGuards(JwtAuthGuard, OrganizerGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cancel an event (transitions to CANCELLED)' })
  cancel(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.cancel(id);
  }

  @Patch(':id/admin-cancel')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPER_ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Admin] Cancel any event and notify organizer' })
  adminCancel(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user?: any,
  ) {
    return this.eventsService.adminCancel(id, user?.username);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, OrganizerGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update event details' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateEventDto,
  ) {
    return this.eventsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, OrganizerGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a draft or cancelled event' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.eventsService.remove(id);
  }
}
