// Module-level cache shared between the events list and the detail page.
// When events load on /events, their basic data is written here so that
// navigating to /events/[id] can show content immediately — no spinner.

import type { BackendEvent } from "@/lib/api";
import type { EventDetail } from "@/app/events/[id]/_components/types";

export const sharedEventCache = new Map<string, EventDetail>();

export function cacheEventFromList(event: BackendEvent): void {
  if (sharedEventCache.has(event.id)) return;
  sharedEventCache.set(event.id, {
    id: event.id,
    title: event.title,
    description: event.description ?? null,
    imageUrl: event.imageUrl ?? null,
    location: event.location ?? null,
    event_date: event.startTime,
    end_date: event.endTime ?? null,
    event_type: event.type,
    max_attendees: event.capacity ?? null,
    tags: event.tags?.map((t) => t.tag) ?? null,
    is_private: event.type === "PRIVATE",
    organizer_id: event.organizer?.id ?? null,
    organizer_name: event.organizer
      ? `${event.organizer.firstName} ${event.organizer.lastName}`.trim()
      : null,
    organizer_username: event.organizer?.username ?? null,
    status: event.status ?? "PUBLISHED",
  });
}
