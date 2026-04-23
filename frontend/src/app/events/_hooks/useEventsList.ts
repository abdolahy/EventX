"use client";

// Events browse page data layer.
//
// Owns: search query, selected category, paginated events, infinite-scroll
// trigger, loading/error state. URL is kept in sync (debounced) so the
// view is shareable. "For You" hits a separate recommendations endpoint
// and disables pagination.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { eventsApi, type BackendEvent } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export const EVENTS_PAGE_SIZE = 12;
export const EVENT_CATEGORIES = ["All", "For You", "PUBLIC", "PRIVATE"] as const;
export const EVENT_TAGS = ["Technology", "Music", "Sports", "Art", "Gaming", "Business", "Food", "Travel", "Science", "Health"] as const;

export type EventsError = null | "login_required" | "recommendation_unavailable" | string;

function normalizeFilterValue(value: string) {
  return value.trim().toLowerCase();
}

function eventMatchesTag(event: BackendEvent, selectedTag: string) {
  if (!selectedTag) return true;

  const normalizedSelectedTag = normalizeFilterValue(selectedTag);
  const eventTags = (event.tags ?? [])
    .map((entry) => normalizeFilterValue(entry.tag))
    .filter(Boolean);

  return eventTags.some(
    (tag) =>
      tag === normalizedSelectedTag ||
      tag.includes(normalizedSelectedTag) ||
      normalizedSelectedTag.includes(tag),
  );
}

export function useEventsList() {
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();

  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "All");
  const [selectedTag, setSelectedTag] = useState(searchParams.get("tag") || "");

  const [events, setEvents] = useState<BackendEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<EventsError>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // Debounced URL sync (avoid a replaceState on every keystroke).
  useEffect(() => {
    const tid = setTimeout(() => {
      const params = new URLSearchParams();
      if (selectedCategory !== "All") params.set("category", selectedCategory);
      if (searchQuery) params.set("q", searchQuery);
      if (selectedTag) params.set("tag", selectedTag);
      const qs = params.toString();
      window.history.replaceState(window.history.state, "", qs ? `/events?${qs}` : "/events");
    }, 100);
    return () => clearTimeout(tid);
  }, [selectedCategory, searchQuery, selectedTag]);

  const getListType = useCallback((): "PUBLIC" | "PRIVATE" | undefined => {
    if (selectedCategory === "PUBLIC" || selectedCategory === "PRIVATE") return selectedCategory;
    return undefined;
  }, [selectedCategory]);

  const appendUnique = useCallback((incoming: BackendEvent[]) => {
    setEvents((current) => {
      const seen = new Set(current.map((e) => e.id));
      const merged = [...current];
      for (const e of incoming) {
        if (seen.has(e.id)) continue;
        seen.add(e.id);
        merged.push(e);
      }
      return merged;
    });
  }, []);

  // Initial load / category switch.
  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;

    const run = async () => {
      try {
        setLoading(true);
        setLoadingMore(false);
        setError(null);
        setPage(1);

        if (selectedCategory === "For You") {
          if (!user) {
            setError("login_required");
            setEvents([]);
            setHasMore(false);
            return;
          }
          try {
            const data = await eventsApi.getRecommendations();
            if (cancelled) return;
            setEvents(data || []);
            setHasMore(false);
          } catch {
            if (cancelled) return;
            setError("recommendation_unavailable");
            setEvents([]);
            setHasMore(false);
          }
          return;
        }

        const response = await eventsApi.list({
          page: 1,
          limit: EVENTS_PAGE_SIZE,
          type: getListType(),
          tag: selectedTag ? normalizeFilterValue(selectedTag) : undefined,
        });
        if (cancelled) return;

        const initial = response.data || [];
        setEvents(initial);
        setHasMore(response.meta ? response.meta.page < response.meta.totalPages : initial.length >= EVENTS_PAGE_SIZE);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to fetch events");
        setEvents([]);
        setHasMore(false);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [selectedCategory, selectedTag, user, authLoading, getListType]);

  const loadMore = useCallback(async () => {
    if (selectedCategory === "For You" || authLoading || loading || loadingMore || !hasMore) return;

    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const response = await eventsApi.list({
        page: nextPage,
        limit: EVENTS_PAGE_SIZE,
        type: getListType(),
        tag: selectedTag ? normalizeFilterValue(selectedTag) : undefined,
      });
      appendUnique(response.data || []);
      setPage(nextPage);
      setHasMore(
        response.meta ? nextPage < response.meta.totalPages : (response.data || []).length >= EVENTS_PAGE_SIZE,
      );
    } catch {
      setHasMore(false);
    } finally {
      setLoadingMore(false);
    }
  }, [selectedCategory, selectedTag, authLoading, loading, loadingMore, hasMore, page, getListType, appendUnique]);

  // IntersectionObserver drives infinite scroll.
  useEffect(() => {
    if (selectedCategory === "For You") return;
    const marker = loadMoreRef.current;
    if (!marker) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) void loadMore();
      },
      { rootMargin: "220px 0px" },
    );
    observer.observe(marker);
    return () => observer.disconnect();
  }, [selectedCategory, loadMore]);

  const filteredEvents = useMemo(() => {
    const normalizedSearchQuery = normalizeFilterValue(searchQuery);

    return events.filter((event) => {
      const matchesTag = eventMatchesTag(event, selectedTag);
      const matchesCategory =
        selectedCategory === "All" ||
        selectedCategory === "For You" ||
        event.type === selectedCategory;
      const matchesSearch =
        !normalizedSearchQuery ||
        event.title.toLowerCase().includes(normalizedSearchQuery) ||
        (event.description && event.description.toLowerCase().includes(normalizedSearchQuery)) ||
        (event.location && event.location.toLowerCase().includes(normalizedSearchQuery));

      return matchesTag && matchesCategory && matchesSearch;
    });
  }, [events, searchQuery, selectedCategory, selectedTag]);

  const clearFilters = useCallback(() => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedTag("");
  }, []);

  const hasActiveFilters = Boolean(searchQuery) || selectedCategory !== "All" || Boolean(selectedTag);

  return {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedTag,
    setSelectedTag,
    events: filteredEvents,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMoreRef,
    clearFilters,
    hasActiveFilters,
  };
}
