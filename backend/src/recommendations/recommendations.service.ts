import { Injectable, Logger } from '@nestjs/common';
import { RecommendationActionType } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';

const DEFAULT_TIMEOUT_MS = 5000;
const DJANGO_COMPATIBLE_ACTIONS = new Set<RecommendationAction>([
  'view',
  'like',
  'dislike',
  'attend',
]);

type RecommendationAction =
  | 'view'
  | 'like'
  | 'dislike'
  | 'save'
  | 'dismiss'
  | 'attend';

@Injectable()
export class RecommendationsService {
  private readonly logger = new Logger(RecommendationsService.name);
  private readonly serviceUrl: string | undefined;
  private readonly timeoutMs: number;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    this.serviceUrl = this.configService
      .get<string>('RECOMMENDATION_SERVICE_URL')
      ?.trim();
    const candidate = Number(
      this.configService.get<string>('RECOMMENDATION_TIMEOUT_MS') ??
        String(DEFAULT_TIMEOUT_MS),
    );
    this.timeoutMs =
      Number.isFinite(candidate) && candidate > 0
        ? candidate
        : DEFAULT_TIMEOUT_MS;

    if (!this.serviceUrl) {
      this.logger.warn(
        'RECOMMENDATION_SERVICE_URL not configured — recommendation features disabled',
      );
    }
  }

  private normalizeAction(action: string): RecommendationAction | null {
    const normalized = action.trim().toLowerCase();
    switch (normalized) {
      case 'view':
      case 'like':
      case 'dislike':
      case 'save':
      case 'dismiss':
      case 'attend':
        return normalized;
      default:
        return null;
    }
  }

  private normalizeDuration(duration?: number): number {
    const parsed = Number(duration ?? 0);
    if (!Number.isFinite(parsed)) {
      return 0;
    }
    return Math.max(0, Math.floor(parsed));
  }

  private toActionEnum(action: RecommendationAction): RecommendationActionType {
    switch (action) {
      case 'view':
        return RecommendationActionType.VIEW;
      case 'like':
        return RecommendationActionType.LIKE;
      case 'dislike':
        return RecommendationActionType.DISLIKE;
      case 'save':
        return RecommendationActionType.SAVE;
      case 'dismiss':
        return RecommendationActionType.DISMISS;
      case 'attend':
        return RecommendationActionType.ATTEND;
    }
  }

  private async persistProfileSegments(userId: string, segments: string[]) {
    const normalizedSegments = [
      ...new Set(segments.map((segment) => segment.trim()).filter(Boolean)),
    ];

    await this.prisma.userRecommendationProfile.upsert({
      where: { userId },
      create: {
        userId,
        preferredSegments: normalizedSegments,
      },
      update: {
        preferredSegments: normalizedSegments,
      },
    });
  }

  private async persistEventAction(
    userId: string,
    eventId: string,
    action: RecommendationAction,
    duration?: number,
  ) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      select: { id: true },
    });

    if (!event) {
      this.logger.warn(
        `Skipping interaction persistence: event ${eventId} does not exist in PostgreSQL`,
      );
      return;
    }

    const now = new Date();
    const actionType = this.toActionEnum(action);

    if (action === 'view') {
      const durationDelta = this.normalizeDuration(duration);
      await this.prisma.userEventInteraction.upsert({
        where: { userId_eventId: { userId, eventId } },
        create: {
          userId,
          eventId,
          viewDurationSeconds: durationDelta,
          viewCount: 1,
          lastViewedAt: now,
          lastActionAt: now,
          lastActionType: actionType,
        },
        update: {
          viewDurationSeconds: { increment: durationDelta },
          viewCount: { increment: 1 },
          lastViewedAt: now,
          lastActionAt: now,
          lastActionType: actionType,
        },
      });
      return;
    }

    await this.prisma.$transaction(async (tx) => {
      const current = await tx.userEventInteraction.findUnique({
        where: { userId_eventId: { userId, eventId } },
      });

      if (!current) {
        await tx.userEventInteraction.create({
          data: {
            userId,
            eventId,
            isLiked: action === 'like',
            isDisliked: action === 'dislike',
            isSaved: action === 'save',
            isDismissed: action === 'dismiss' || action === 'dislike',
            lastActionAt: now,
            lastActionType: actionType,
          },
        });
        return;
      }

      const data: {
        isLiked?: boolean;
        isDisliked?: boolean;
        isSaved?: boolean;
        isDismissed?: boolean;
        lastActionAt: Date;
        lastActionType: RecommendationActionType;
      } = {
        lastActionAt: now,
        lastActionType: actionType,
      };

      switch (action) {
        case 'like':
          if (current.isLiked) {
            data.isLiked = false;
          } else {
            data.isLiked = true;
            data.isDisliked = false;
            data.isDismissed = false;
          }
          break;
        case 'dislike':
          if (current.isDisliked) {
            data.isDisliked = false;
            data.isDismissed = false;
          } else {
            data.isDisliked = true;
            data.isDismissed = true;
            data.isLiked = false;
          }
          break;
        case 'save':
          data.isSaved = !current.isSaved;
          break;
        case 'dismiss':
          data.isDismissed = !current.isDismissed;
          break;
        case 'attend':
          // Attendance is still derived from bookings; keep only action metadata here.
          break;
      }

      await tx.userEventInteraction.update({
        where: { id: current.id },
        data,
      });
    });
  }

  /**
   * Forward a request to the recommendation microservice.
   */
  private async proxy(
    path: string,
    options: {
      method?: string;
      body?: Record<string, unknown>;
      cookie?: string;
      // Trusted server-to-server headers — bypasses Django session auth.
      internalUserId?: string;
      internalUserSegments?: string[];
    } = {},
  ): Promise<{ status: number; data: unknown; setCookie?: string }> {
    if (!this.serviceUrl) {
      return { status: 503, data: { error: 'Recommendation service not configured' } };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (options.cookie) {
        headers['Cookie'] = options.cookie;
      }
      // Identify the user server-to-server so Django skips its own session check.
      if (options.internalUserId) {
        headers['X-Internal-User-Id'] = options.internalUserId;
      }
      if (options.internalUserSegments?.length) {
        headers['X-Internal-User-Segments'] = options.internalUserSegments.join(',');
      }

      const response = await fetch(`${this.serviceUrl}${path}`, {
        method: options.method ?? 'GET',
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timer);

      const data = await response.json();
      const setCookie = response.headers.get('set-cookie') ?? undefined;

      this.logger.log(
        `Recommendation ${options.method ?? 'GET'} ${path} → ${response.status}`,
      );

      return { status: response.status, data, setCookie };
    } catch (error) {
      clearTimeout(timer);
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Recommendation service call failed: ${message}`);
      return { status: 502, data: { error: 'Recommendation service unavailable' } };
    }
  }

  /** Get all events (bootstrap data). */
  async getEvents() {
    return this.proxy('/api/bootstrap');
  }

  /** Login to recommendation service to get a session. */
  async login(username: string, password: string) {
    return this.proxy('/api/login', {
      method: 'POST',
      body: { username, password },
    });
  }

  /**
   * Get personalized recommendations for the logged-in user.
   * When userId is provided the backend talks to Django server-to-server
   * (no browser session cookie required). userSegments seeds the user's
   * taste profile in Django on first visit.
   */
  async getRecommendations(
    userId?: string,
    userSegments?: string[],
    sessionCookie?: string,
  ): Promise<{ status: number; data: unknown; preferredSegments: string[] }> {
    const result = await this.proxy('/api/recommendations', {
      cookie: sessionCookie,
      internalUserId: userId,
      internalUserSegments: userSegments,
    });

    // Extract the user's preferred segments from Django's response so the
    // NestJS controller can use them to filter real PostgreSQL events.
    let preferredSegments: string[] = [];
    try {
      const body = result.data as Record<string, unknown>;
      const user = body?.user as Record<string, unknown> | undefined;
      const prefs = user?.preferences as Record<string, unknown> | undefined;
      const segments = prefs?.segments;
      if (Array.isArray(segments)) {
        preferredSegments = segments.filter((s) => typeof s === 'string');
      }
    } catch {
      // Non-critical — fall through with empty segments.
    }

    return { ...result, preferredSegments };
  }

  /** Record an event action (view, like, dislike, save, dismiss, attend). */
  async eventAction(
    eventId: string,
    action: string,
    userId?: string,
    sessionCookie?: string,
    duration?: number,
  ) {
    const normalizedAction = this.normalizeAction(action);
    if (!normalizedAction) {
      return { status: 400, data: { error: 'Unsupported action.' } };
    }

    if (userId) {
      try {
        await this.persistEventAction(userId, eventId, normalizedAction, duration);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.logger.warn(`Failed to persist interaction in PostgreSQL: ${message}`);
      }
    }

    const normalizedDuration = this.normalizeDuration(duration);

    if (!DJANGO_COMPATIBLE_ACTIONS.has(normalizedAction)) {
      return {
        status: 200,
        data: {
          ok: true,
          action: normalizedAction,
          mirroredToRecommendationService: false,
        },
      };
    }

    return this.proxy(`/api/events/${eventId}/action`, {
      method: 'POST',
      body: { action: normalizedAction, duration: normalizedDuration },
      cookie: sessionCookie,
      internalUserId: userId,
    });
  }

  /** Update user preference segments. */
  async updatePreferences(
    segments: string[],
    userId?: string,
    sessionCookie?: string,
  ) {
    const normalizedSegments = [
      ...new Set(segments.map((segment) => segment.trim()).filter(Boolean)),
    ];

    if (userId) {
      try {
        await this.persistProfileSegments(userId, normalizedSegments);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.logger.warn(
          `Failed to persist recommendation profile in PostgreSQL: ${message}`,
        );
      }
    }

    return this.proxy('/api/user/preferences', {
      method: 'POST',
      body: { segments: normalizedSegments },
      cookie: sessionCookie,
      internalUserId: userId,
    });
  }
}
