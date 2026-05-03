// Public "/events" browse page — server component shell so route
// transitions render server-side and `app/loading.tsx` fires during
// navigation. Interactive logic (filters, infinite scroll, search
// params) lives in the client child `EventsPageContent`.

import { Suspense } from "react";
import PageLoader from "@/components/PageLoader";
import { EventsPageContent } from "./_components/EventsPageContent";
import { eventsApi, type BackendEvent } from "@/lib/api";
import { EVENTS_PAGE_SIZE } from "./_hooks/useEventsList";

type SearchParams = Promise<{ category?: string; tag?: string; q?: string }>;

async function fetchInitialEvents(params: Awaited<SearchParams>) {
  // Only seed SSR data for the default unfiltered view; filtered views
  // and the auth-gated "For You" feed stay client-fetched so we don't
  // block the server response on user-specific work.
  const category = params.category ?? "All";
  if (category !== "All" || params.tag) return null;

  try {
    console.log("[events SSR] fetching page=1 limit=" + EVENTS_PAGE_SIZE);
    const response = await eventsApi.list({ page: 1, limit: EVENTS_PAGE_SIZE });
    const events: BackendEvent[] = response.data || [];
    const hasMore = response.meta
      ? response.meta.page < response.meta.totalPages
      : events.length >= EVENTS_PAGE_SIZE;
    return { events, hasMore };
  } catch (err) {
    console.error("[events SSR] initial fetch failed:", err);
    return null;
  }
}

export default async function EventsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const initial = await fetchInitialEvents(params);

  return (
    <Suspense fallback={<PageLoader />}>
      <EventsPageContent
        initialEvents={initial?.events}
        initialHasMore={initial?.hasMore}
      />
    </Suspense>
  );
}
