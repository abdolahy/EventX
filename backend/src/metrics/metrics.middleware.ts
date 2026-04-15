import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as client from 'prom-client';

// ── Collect default Node.js metrics (GC, event loop, memory, etc.) ──
client.collectDefaultMetrics({ prefix: 'evento_backend_' });

// ── Custom metrics ──────────────────────────────────────────────────

export const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status'] as const,
});

export const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status'] as const,
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
});

export const httpActiveRequests = new client.Gauge({
  name: 'http_active_requests',
  help: 'Number of in-flight HTTP requests',
});

// ── Middleware to track every request ───────────────────────────────

@Injectable()
export class MetricsMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Skip metrics endpoint itself
    if (req.path === '/metrics') {
      return next();
    }

    httpActiveRequests.inc();
    const end = httpRequestDuration.startTimer();

    res.on('finish', () => {
      const route = this.normalizeRoute(req.route?.path || req.path);
      const labels = {
        method: req.method,
        route,
        status: String(res.statusCode),
      };

      httpRequestsTotal.inc(labels);
      end(labels);
      httpActiveRequests.dec();
    });

    next();
  }

  private normalizeRoute(path: string): string {
    // Collapse UUIDs into :id for cleaner metric labels
    return path.replace(
      /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
      ':id',
    );
  }
}
