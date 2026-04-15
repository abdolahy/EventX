import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const DEFAULT_TIMEOUT_MS = 5000;

@Injectable()
export class RecommendationsService {
  private readonly logger = new Logger(RecommendationsService.name);
  private readonly serviceUrl: string | undefined;
  private readonly timeoutMs: number;

  constructor(private readonly configService: ConfigService) {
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

  /** Record an event action (view, like, dislike, attend). */
  async eventAction(
    eventId: string,
    action: string,
    userId?: string,
    sessionCookie?: string,
    duration?: number,
  ) {
    return this.proxy(`/api/events/${eventId}/action`, {
      method: 'POST',
      body: { action, duration: duration ?? 0 },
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
    return this.proxy('/api/user/preferences', {
      method: 'POST',
      body: { segments },
      cookie: sessionCookie,
      internalUserId: userId,
    });
  }
}
