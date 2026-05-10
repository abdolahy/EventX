"use client";

import { useEffect } from "react";
import type { RefObject } from "react";
import { EventCard } from "@/components/events/event-card";
import type { BackendEvent } from "@/lib/api";
import { cacheEventFromList } from "@/lib/sharedEventCache";
import { iconRegistry } from "@/design-system/icons/iconRegistry";

type Props = {
  events: BackendEvent[];
  selectedCategory: string;
  loadingMore: boolean;
  hasMore: boolean;
  loadMoreRef: RefObject<HTMLDivElement | null>;
};

export function EventsGrid({ events, selectedCategory, loadingMore, hasMore, loadMoreRef }: Props) {
  useEffect(() => {
    events.forEach(cacheEventFromList);
  }, [events]);

  return (
    <div>
      {/* Event count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-[var(--color-text-muted)] text-xs">
          <span className="font-bold text-[var(--color-text)]">{events.length}</span>{" "}
          {events.length === 1 ? "event" : "events"} found
        </p>
        <div className="h-px flex-1 mx-6 bg-gradient-to-r from-transparent via-[var(--color-border)] to-transparent" />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {events.map((event) => (
          <EventCard key={event.id} {...event} />
        ))}
      </div>

      {/* Infinite scroll sentinel / end state */}
      {selectedCategory !== "For You" && (
        <div ref={loadMoreRef} className="py-16 flex flex-col items-center gap-3">
          {loadingMore ? (
            <>
              <div className="w-6 h-6 border border-[var(--color-border)] border-t-[var(--color-accent)] rounded-full animate-spin" />
              <span className="text-[9px] uppercase tracking-widest text-[var(--color-text-muted)]">
                Loading more
              </span>
            </>
          ) : !hasMore && events.length > 0 ? (
            <div className="flex items-center gap-4 w-full max-w-xs">
              <div className="flex-1 h-px bg-[var(--color-border)]" />
              <span className="text-[9px] uppercase tracking-widest text-[var(--color-text-muted)]/50 shrink-0">
                End of results
              </span>
              <div className="flex-1 h-px bg-[var(--color-border)]" />
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
