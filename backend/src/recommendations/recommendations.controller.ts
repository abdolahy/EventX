import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Headers,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { RecommendationsService } from './recommendations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Recommendations')
@Controller('recommendations')
export class RecommendationsController {
  constructor(
    private readonly recommendationsService: RecommendationsService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * GET /recommendations
   *
   * Returns real PostgreSQL events ranked by the user's taste profile in
   * the Django recommendation service.
   *
   * Flow:
   *   1. Read the user's onboarding interests from PostgreSQL (the tags they
   *      selected during onboarding — e.g. "Music", "Sports").
   *   2. Call the Django recommendation service with the user ID + those
   *      interest segments as seed data (server-to-server — no cookie needed).
   *   3. Django computes a ranked profile and returns the user's preferred
   *      segments (updated by any past interactions).
   *   4. Query PostgreSQL for PUBLISHED events whose tags match those segments.
   *   5. Return the real event objects so the frontend can render them.
   *
   * If the user is not authenticated or the recommendation service is down,
   * we fall back to returning a set of general public events.
   */
  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get personalized event recommendations' })
  async getRecommendations(@Req() req: any, @Res() res: Response) {
    const userId: string | undefined = req.user?.id;

    // Step 1 — read the user's onboarding interests from PostgreSQL.
    let userSegments: string[] = [];
    if (userId) {
      try {
        const userWithInterests = await this.prisma.user.findUnique({
          where: { id: userId },
          include: { interests: { include: { interest: true } } },
        });
        userSegments =
          userWithInterests?.interests?.map((ui) => ui.interest.name) ?? [];
      } catch {
        // Non-critical — proceed with empty segments.
      }
    }

    // Step 2 — call FastAPI recommendation service.
    const recommendationResult = await this.recommendationsService.getRecommendations(
      userId,
      userSegments,
    );

    // If the recommendation service failed or returned nothing, fall back.
    if (recommendationResult.status >= 500 || !recommendationResult.data) {
      return this.fallbackEvents(res, userId);
    }

    const body = recommendationResult.data as Record<string, any>;
    const events = body.data;

    if (!Array.isArray(events) || events.length === 0) {
      return this.fallbackEvents(res, userId);
    }

    // Step 3 — Filter private events
    if (userId) {
      const memberships = await this.prisma.organizationMembership.findMany({
        where: { userId, status: 'APPROVED' },
        select: { organizationId: true },
      });
      const memberOrgIds = new Set(memberships.map((m) => m.organizationId));

      const filtered = events.filter((event) => {
        if (event.type === 'PUBLIC') return true;
        const orgId = event.organizer?.organizationProfile?.id;
        return orgId ? memberOrgIds.has(orgId) : false;
      });
      return res.status(200).json({ data: filtered });
    }

    const filtered = events.filter((e) => e.type === 'PUBLIC');
    return res.status(200).json({ data: filtered });
  }

  /** Fetch published PostgreSQL events whose tags overlap with the given segments. */
  private async fetchEventsByTags(segments: string[], userId?: string) {
    const lowerSegments = segments.map((s) => s.toLowerCase());

    // Fetch events that have at least one matching tag (case-insensitive).
    const events = await this.prisma.event.findMany({
      where: {
        status: 'PUBLISHED',
        tags: {
          some: {
            tag: { in: segments, mode: 'insensitive' },
          },
        },
      },
      take: 20,
      orderBy: { startTime: 'asc' },
      include: {
        tags: true,
        organizer: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            organizationProfile: { select: { id: true } },
          },
        },
      },
    });

    // Filter private events — only show to members of that organisation.
    if (userId) {
      const memberships = await this.prisma.organizationMembership.findMany({
        where: { userId, status: 'APPROVED' },
        select: { organizationId: true },
      });
      const memberOrgIds = new Set(memberships.map((m) => m.organizationId));

      return events.filter((event) => {
        if (event.type === 'PUBLIC') return true;
        const orgId = event.organizer.organizationProfile?.id;
        return orgId ? memberOrgIds.has(orgId) : false;
      });
    }

    return events.filter((e) => e.type === 'PUBLIC');
  }

  /** Return a page of general public events as a safe fallback. */
  private async fallbackEvents(res: Response, userId?: string) {
    try {
      const events = await this.prisma.event.findMany({
        where: { status: 'PUBLISHED', type: 'PUBLIC' },
        take: 20,
        orderBy: { startTime: 'asc' },
        include: {
          tags: true,
          organizer: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              organizationProfile: { select: { id: true } },
            },
          },
        },
      });
      return res.status(200).json({ data: events });
    } catch {
      return res.status(200).json({ data: [] });
    }
  }

  // ── Proxied endpoints (kept for compatibility) ──────────────────────────

  @Get('events')
  @ApiOperation({ summary: 'Get all events from recommendation service' })
  async getEvents(@Res() res: Response) {
    const result = await this.recommendationsService.getEvents();
    return res.status(result.status).json(result.data);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login to recommendation service' })
  async login(
    @Body() body: { username: string; password: string },
    @Res() res: Response,
  ) {
    const result = await this.recommendationsService.login(
      body.username,
      body.password,
    );
    if (result.setCookie) {
      res.setHeader('Set-Cookie', result.setCookie);
    }
    return res.status(result.status).json(result.data);
  }

  @Post('events/:eventId/action')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Record an event action (view, like, dislike, save, dismiss, attend)' })
  async eventAction(
    @Param('eventId') eventId: string,
    @Body() body: { action: string; duration?: number },
    @Req() req: any,
    @Headers('cookie') cookie: string,
    @Res() res: Response,
  ) {
    const result = await this.recommendationsService.eventAction(
      eventId,
      body.action,
      req.user?.id,
      cookie ?? '',
      body.duration,
    );
    return res.status(result.status).json(result.data);
  }

  @Post('preferences')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user preference segments' })
  async updatePreferences(
    @Body() body: { segments: string[] },
    @Req() req: any,
    @Headers('cookie') cookie: string,
    @Res() res: Response,
  ) {
    const result = await this.recommendationsService.updatePreferences(
      body.segments,
      req.user?.id,
      cookie ?? '',
    );
    return res.status(result.status).json(result.data);
  }
}
