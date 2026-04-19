import { Injectable } from '@nestjs/common';

@Injectable()
export class OnlinePresenceService {
  private readonly lastSeenByUser = new Map<string, number>();

  private readonly onlineThresholdMs = 45_000;

  ping(userId: string): void {
    this.lastSeenByUser.set(userId, Date.now());
    this.cleanupStale();
  }

  isOnline(userId: string): boolean {
    const lastSeen = this.lastSeenByUser.get(userId);
    if (!lastSeen) {
      return false;
    }

    return Date.now() - lastSeen <= this.onlineThresholdMs;
  }

  getOnlineMap(userIds: string[]): Map<string, boolean> {
    return new Map(userIds.map((userId) => [userId, this.isOnline(userId)]));
  }

  private cleanupStale(): void {
    const now = Date.now();
    const staleAfter = this.onlineThresholdMs * 4;

    for (const [userId, timestamp] of this.lastSeenByUser.entries()) {
      if (now - timestamp > staleAfter) {
        this.lastSeenByUser.delete(userId);
      }
    }
  }
}
