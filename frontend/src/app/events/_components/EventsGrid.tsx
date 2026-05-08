"use client";

import { useEffect } from "react";
import type { RefObject } from "react";
import { EventCard } from "@/components/events/event-card";
import { OriginalLoader } from "@/design-system/feedback/OriginalLoader";
import type { BackendEvent } from "@/lib/api";
import { cacheEventFromList } from "@/lib/sharedEventCache";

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
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {events.map((event) => (
          <EventCard key={event.id} {...event} />
        ))}
      </div>

      {selectedCategory !== "For You" && (
        <div ref={loadMoreRef} className="py-10 flex items-center justify-center">
          {loadingMore ? (
            <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
              <div className="h-4 w-4 text-[var(--color-text-muted)]">
                <OriginalLoader />
              </div>
              <span style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>Loading more events...</span>
            </div>
          ) : !hasMore ? (
            <p className="text-sm text-[var(--color-text-muted)]" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
              You&apos;ve reached the end of the list.
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
