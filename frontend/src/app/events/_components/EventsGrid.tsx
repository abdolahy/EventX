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
      
      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {events.map((event) => (
          <EventCard key={event.id} {...event} />
        ))}
      </div>

      {/* Infinite scroll sentinel / end state */}
      {selectedCategory !== "For You" && (
        <div ref={loadMoreRef} className="py-16 flex justify-center">
          {loadingMore && (
            <div className="text-center" style={{ color: '#8a8fa8' }}>
              <p className="text-sm">Loading more events...</p>
            </div>
          )}
          {!loadingMore && !hasMore && events.length > 0 && (
            <div className="text-center" style={{ color: '#8a8fa8' }}>
              <p className="text-sm">You've reached the end of the list.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
