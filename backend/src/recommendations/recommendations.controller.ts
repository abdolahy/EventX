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
  private static readonly MIN_RECOMMENDATION_SCORE = 1;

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

      // Keep recommendation profile segments in sync with onboarding interests.
      if (userSegments.length > 0) {
        try {
          await this.prisma.userRecommendationProfile.upsert({
            where: { userId },
            create: {
              userId,
              preferredSegments: userSegments,
            },
            update: {
              preferredSegments: userSegments,
            },
          });
        } catch {
          // Non-critical — recommendation service can still run.
        }
      }
    }

    // Step 2 — call recommendation service.
    const recommendationResult = await this.recommendationsService.getRecommendations(
      userId,
      userSegments,
    );

    if (recommendationResult.status >= 400) {
      return res.status(503).json({
        data: [],
        error: 'Recommendation service is temporarily unavailable.',
      });
    }

    const payload = recommendationResult.data as Record<string, unknown> | undefined;

    // The Python recommendation service already returns properly scored &
    // filtered events from PostgreSQL. If it gave us events, trust them.
    const directEvents = Array.isArray(payload?.data) ? payload.data : [];
    if (directEvents.length > 0) {
      return res.status(200).json({ data: directEvents });
    }

    // The service returned no events — check if we at least have segments
    // to attempt a tag-based fallback query ourselves.
    const recommendationIds = this.extractRecommendationIds(payload);
    const preferenceSegments = [
      ...new Set([...recommendationResult.preferredSegments, ...userSegments]),
    ];

    if (preferenceSegments.length === 0 && recommendationIds.length === 0) {
      return res.status(200).json({ data: [] });
    }

    const ranked = await this.fetchEventsByTags(
      preferenceSegments,
      userId,
      recommendationIds,
    );

    return res.status(200).json({ data: ranked });
  }

  private extractRecommendationIds(
    payload: Record<string, unknown> | undefined,
  ): string[] {
    if (!payload) {
      return [];
    }

    const unique = new Set<string>();

    const collectFromEventsArray = (value: unknown) => {
      if (!Array.isArray(value)) return;
      for (const item of value) {
        if (!item || typeof item !== 'object') continue;
        const id = (item as Record<string, unknown>).id;
        if (typeof id === 'string' && id.trim().length > 0) {
          unique.add(id.trim());
        }
      }
    };

    collectFromEventsArray(payload.events);
    collectFromEventsArray(payload.data);

    const user = payload.user;
    if (user && typeof user === 'object') {
      const recommended = (user as Record<string, unknown>).recommendedEventIds;
      if (Array.isArray(recommended)) {
        for (const id of recommended) {
          if (typeof id === 'string' && id.trim().length > 0) {
            unique.add(id.trim());
          }
        }
      }
    }

    return Array.from(unique);
  }

  private normalizeRecommendationToken(value: string): string {
    return value
      .toLowerCase()
      .replace(/[^a-z0-9\s&]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private expandSegmentAliases(segment: string): string[] {
    const aliases: Record<string, string[]> = {
      technology: ['tech', 'coding', 'developer', 'software', 'ai', 'data'],
      sports: ['sport', 'football', 'basketball', 'running', 'fitness'],
      music: ['pop', 'rock', 'jazz', 'concert', 'electronic'],
      art: ['arts', 'design', 'theater', 'photography', 'painting'],
      business: ['startup', 'finance', 'marketing', 'entrepreneurship'],
      health: ['wellness', 'nutrition', 'mental health', 'meditation'],
      education: ['learning', 'workshop', 'seminar', 'lecture'],
    };

    return aliases[segment] ?? [];
  }

  private buildSegmentTokens(segment: string): string[] {
    const normalized = this.normalizeRecommendationToken(segment);
    if (!normalized) {
      return [];
    }

    const tokens = normalized
      .split(' ')
      .map((token) => token.trim())
      .filter((token) => token.length >= 3);

    return Array.from(
      new Set([normalized, ...tokens, ...this.expandSegmentAliases(normalized)]),
    );
  }

  private segmentTokenMatchesTag(segment: string, tag: string): boolean {
    const normalizedTag = this.normalizeRecommendationToken(tag);
    if (!normalizedTag) {
      return false;
    }

    const segmentTokens = this.buildSegmentTokens(segment);
    if (segmentTokens.length === 0) {
      return false;
    }

    const tagTokens = normalizedTag
      .split(' ')
      .map((token) => token.trim())
      .filter((token) => token.length >= 3);

    return segmentTokens.some((token) => {
      if (normalizedTag.includes(token) || token.includes(normalizedTag)) {
        return true;
      }

      return tagTokens.some(
        (tagToken) =>
          tagToken.includes(token) ||
          token.includes(tagToken) ||
          tagToken === token,
      );
    });
  }

  /** Fetch published PostgreSQL events whose tags overlap with the given segments. */
  private async fetchEventsByTags(
    segments: string[],
    userId?: string,
    recommendationIds: string[] = [],
  ) {
    const normalizedSegments = [
      ...new Set(
        segments
          .map((segment) => this.normalizeRecommendationToken(segment))
          .filter((segment) => segment.length > 0),
      ),
    ];
    const priorityById = new Map(
      recommendationIds.map((id, index) => [id, recommendationIds.length - index]),
    );

    const events = await this.prisma.event.findMany({
      where: {
        status: 'PUBLISHED',
      },
      take: 120,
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
        userInteractions: userId
          ? {
              where: { userId },
              take: 1,
            }
          : false,
        bookings: userId
          ? {
              where: { userId, status: 'CONFIRMED' },
              select: { id: true },
              take: 1,
            }
          : false,
      },
    });

    const scored = events
      .map((event) => {
        const tagMatches = event.tags.filter((tag) =>
          normalizedSegments.some((segment) =>
            this.segmentTokenMatchesTag(segment, tag.tag),
          ),
        ).length;
        const interaction = event.userInteractions?.[0];
        const attended = (event.bookings?.length ?? 0) > 0;

        const score =
          tagMatches * 12 +
          (priorityById.get(event.id) ?? 0) * 4 +
          (interaction?.isLiked ? 30 : 0) +
          (interaction?.isSaved ? 12 : 0) +
          (interaction?.isDisliked ? -25 : 0) +
          (interaction?.isDismissed ? -15 : 0) +
          Math.min(10, Math.floor((interaction?.viewDurationSeconds ?? 0) / 60)) +
          (attended ? 25 : 0);

        return { event, score };
      })
      .filter(
        (item) => item.score >= RecommendationsController.MIN_RECOMMENDATION_SCORE,
      )
      .sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }
        return (
          new Date(a.event.startTime).getTime() -
          new Date(b.event.startTime).getTime()
        );
      })
      .map((item) => item.event);

    // Filter private events — only show to members of that organisation.
    if (userId) {
      const memberships = await this.prisma.organizationMembership.findMany({
        where: { userId, status: 'APPROVED' },
        select: { organizationId: true },
      });
      const memberOrgIds = new Set(memberships.map((m) => m.organizationId));

      return scored.filter((event) => {
        if (event.type === 'PUBLIC') return true;
        const orgId = event.organizer.organizationProfile?.id;
        return orgId ? memberOrgIds.has(orgId) : false;
      }).slice(0, 20);
    }

    return scored.filter((e) => e.type === 'PUBLIC').slice(0, 20);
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
