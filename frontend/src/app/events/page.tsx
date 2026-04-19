"use client";

// Public "/events" browse page.
//
// Features: keyword search, category tabs (All / For You / PUBLIC /
// PRIVATE), tag chips with facet counts, date / sort controls. The
// "For You" tab is the recommendation endpoint and is only enabled
// once the user is signed in. URL query params drive all filtering so
// the page state is shareable and survives reloads.

import { useState, Suspense, useEffect, useCallback, useRef, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, Sparkles, AlertTriangle } from "lucide-react";
import { OriginalLoader } from "@/UI/components/feedback/OriginalLoader";
import { Navbar, Footer } from "@/components/landing";
import { EventCard } from "@/components/event-card";
import { cn } from "@/lib/utils";
import { eventsApi, type BackendEvent } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

const categories = ["All", "For You", "PUBLIC", "PRIVATE"];
const PAGE_SIZE = 12;

function EventsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const initialCategory = searchParams.get("category") || "All";

  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [events, setEvents] = useState<BackendEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  // Memoize category handler to prevent re-renders
  const handleCategoryChange = useCallback((category: string) => {
    setSelectedCategory(category);
  }, []);

  // Keep URL in sync with filters - debounced for performance
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const params = new URLSearchParams();
      if (selectedCategory !== "All") params.set("category", selectedCategory);
      if (searchQuery) params.set("q", searchQuery);
      const qs = params.toString();
      const newUrl = qs ? `/events?${qs}` : "/events";
      window.history.replaceState(window.history.state, "", newUrl);
    }, 100);
    return () => clearTimeout(timeoutId);
  }, [selectedCategory, searchQuery]);

  const getListType = useCallback(
    (): "PUBLIC" | "PRIVATE" | undefined => {
      if (selectedCategory === "PUBLIC" || selectedCategory === "PRIVATE") {
        return selectedCategory;
      }
      return undefined;
    },
    [selectedCategory],
  );

  const appendUniqueEvents = useCallback((incoming: BackendEvent[]) => {
    setEvents((current) => {
      const seen = new Set(current.map((event) => event.id));
      const merged = [...current];
      for (const event of incoming) {
        if (seen.has(event.id)) continue;
        seen.add(event.id);
        merged.push(event);
      }
      return merged;
    });
  }, []);

  // Fetch first page or recommendation batch when category/auth changes.
  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;

    const fetchEvents = async () => {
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
            // Recommendation service is down or errored — surface it clearly.
            setError("recommendation_unavailable");
            setEvents([]);
            setHasMore(false);
            return;
          }
        } else {
          const response = await eventsApi.list({
            page: 1,
            limit: PAGE_SIZE,
            type: getListType(),
          });
          if (cancelled) return;

          const initial = response.data || [];
          setEvents(initial);
          if (response.meta) {
            setHasMore(response.meta.page < response.meta.totalPages);
          } else {
            setHasMore(initial.length >= PAGE_SIZE);
          }
        }
      } catch (err2) {
        if (cancelled) return;
        setError(err2 instanceof Error ? err2.message : "Failed to fetch events");
        setEvents([]);
        setHasMore(false);
      } finally {
        if (cancelled) return;
        setLoading(false);
      }
    };

    void fetchEvents();

    return () => {
      cancelled = true;
    };
  }, [selectedCategory, user, authLoading, getListType]);

  const loadMoreEvents = useCallback(async () => {
    if (
      selectedCategory === "For You" ||
      authLoading ||
      loading ||
      loadingMore ||
      !hasMore
    ) {
      return;
    }

    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const response = await eventsApi.list({
        page: nextPage,
        limit: PAGE_SIZE,
        type: getListType(),
      });

      appendUniqueEvents(response.data || []);
      setPage(nextPage);

      if (response.meta) {
        setHasMore(nextPage < response.meta.totalPages);
      } else {
        setHasMore((response.data || []).length >= PAGE_SIZE);
      }
    } catch {
      setHasMore(false);
    } finally {
      setLoadingMore(false);
    }
  }, [
    selectedCategory,
    authLoading,
    loading,
    loadingMore,
    hasMore,
    page,
    getListType,
    appendUniqueEvents,
  ]);

  useEffect(() => {
    if (selectedCategory === "For You") return;
    const marker = loadMoreRef.current;
    if (!marker) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void loadMoreEvents();
        }
      },
      { rootMargin: "220px 0px" },
    );

    observer.observe(marker);
    return () => observer.disconnect();
  }, [selectedCategory, loadMoreEvents]);

  // Filter events - memoized for performance
  const filteredEvents = useMemo(() => {
    // Skip filtering if no search query and "All" category
    if (!searchQuery && selectedCategory === "All") return events;
    if (!searchQuery && selectedCategory === "For You") return events;

    return events.filter((event) => {
      const matchesSearch = !searchQuery ||
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (event.description && event.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (event.location && event.location.toLowerCase().includes(searchQuery.toLowerCase()));
      // For "For You", don't filter by type - show all recommendations
      const matchesCategory = selectedCategory === "All" || selectedCategory === "For You" || event.type === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [events, searchQuery, selectedCategory]);

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
  };

  const hasActiveFilters =
    searchQuery || selectedCategory !== "All";

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      {/* Background accents */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[8%] right-[5%] h-[400px] w-[400px] rounded-full bg-[var(--color-accent)]/4 blur-[140px]" />
        <div className="absolute bottom-[15%] left-[8%] h-[350px] w-[350px] rounded-full bg-[var(--color-accent-strong)]/3 blur-[120px]" />
      </div>

      <Navbar />
      
      <main className="pt-20 pb-16 relative z-10">
        {/* Header Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <span className="inline-flex rounded-full border border-[var(--color-border)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-[var(--color-text-muted)] mb-3">
                Browse & Discover
              </span>
              <h1
                className="text-3xl sm:text-4xl font-bold text-[var(--color-text)] tracking-tight"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                Discover{" "}
                <span className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] bg-clip-text text-transparent">
                  Events
                </span>
              </h1>
              <p className="text-[var(--color-text-muted)] mt-2" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
                Find the perfect event for you from our curated collection
              </p>
            </div>
            
            {/* Search Bar */}
            <div className="relative w-full md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--color-text-muted)]" />
              <input
                type="text"
                placeholder="Search events, venues, artists..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-focus)] transition-all will-change-transform"
                style={{ fontFamily: "var(--font-paragraph), sans-serif" }}
              />
            </div>
          </div>

          {/* Category Pills — horizontal strip instead of sidebar */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => handleCategoryChange(category)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer",
                  selectedCategory === category
                    ? "bg-[var(--color-accent)] text-[var(--color-accent-contrast)] shadow-md"
                    : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-accent)]/40"
                )}
              >
                {category === "PUBLIC" ? "Public" : category === "PRIVATE" ? "Private" : category}
              </button>
            ))}


            {/* Clear filters */}
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-4 py-2 rounded-full text-sm font-semibold text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10 transition-all cursor-pointer"
              >
                Clear all
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Results Count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-[var(--color-text-muted)]" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
              Showing <span className="text-[var(--color-text)] font-semibold">{filteredEvents.length}</span> events
            </p>
          </div>

          {/* Mobile Filter Toggle */}
          <div className="lg:hidden mb-4">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-sm font-semibold hover:bg-[var(--color-surface-soft)] transition-all cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {showMobileFilters ? "Hide Filters" : "Show Filters"}
            </button>
          </div>

          {/* Events Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4">
                <div className="h-16 w-16 text-[var(--color-accent)]">
                  <OriginalLoader />
                </div>
                <p className="text-[var(--color-text-muted)]" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
                  Loading events...
                </p>
              </div>
            </div>
          ) : error === "login_required" ? (
            // "For You" requires auth — show a friendly prompt instead of an error.
            <div className="text-center py-20">
              <div className="h-20 w-20 rounded-full bg-[var(--color-accent)]/10 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-8 w-8 text-[var(--color-accent)]" />
              </div>
              <h3
                className="text-xl font-bold text-[var(--color-text)] mb-2"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                Log in for personalised picks
              </h3>
              <p className="text-[var(--color-text-muted)] mb-6" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
                We use your interests to recommend events made for you.
              </p>
              <button
                onClick={() => router.push("/login")}
                className="h-10 px-6 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-contrast)] font-bold hover:bg-[var(--color-accent-strong)] transition-all cursor-pointer"
              >
                Log In
              </button>
            </div>
          ) : error === "recommendation_unavailable" ? (
            <div className="text-center py-20">
              <div className="h-20 w-20 rounded-full bg-[var(--color-warning,var(--color-accent))]/10 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="h-8 w-8 text-[var(--color-warning,var(--color-accent))]" />
              </div>
              <h3
                className="text-xl font-bold text-[var(--color-text)] mb-2"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                Something went wrong
              </h3>
              <p className="text-[var(--color-text-muted)] mb-6" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
                We couldn&apos;t load your personalised recommendations right now. Please try again later.
              </p>
              <button
                onClick={() => setSelectedCategory("All")}
                className="h-10 px-6 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-contrast)] font-bold hover:bg-[var(--color-accent-strong)] transition-all cursor-pointer"
              >
                Browse All Events
              </button>
            </div>
          ) : error ? (
            <div className="text-center py-20">
              <div className="h-20 w-20 rounded-full bg-[var(--color-danger)]/10 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-8 w-8 text-[var(--color-danger)]" />
              </div>
              <h3
                className="text-xl font-bold text-[var(--color-text)] mb-2"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                Error loading events
              </h3>
              <p className="text-[var(--color-text-muted)] mb-6" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
                {error}
              </p>
            </div>
          ) : filteredEvents.length > 0 ? (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredEvents.map((event) => (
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
                      <span style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
                        Loading more events...
                      </span>
                    </div>
                  ) : !hasMore ? (
                    <p
                      className="text-sm text-[var(--color-text-muted)]"
                      style={{ fontFamily: "var(--font-paragraph), sans-serif" }}
                    >
                      You&apos;ve reached the end of the list.
                    </p>
                  ) : null}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="h-20 w-20 rounded-full bg-[var(--color-surface-soft)] flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-8 w-8 text-[var(--color-text-muted)]/40" />
              </div>
              <h3
                className="text-xl font-bold text-[var(--color-text)] mb-2"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                No events found
              </h3>
              <p className="text-[var(--color-text-muted)] mb-6" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
                Try adjusting your filters or search query
              </p>
              <button
                onClick={clearFilters}
                className="h-10 px-6 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-contrast)] font-bold hover:bg-[var(--color-accent-strong)] transition-all cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

// Wrap in Suspense for useSearchParams
export default function EventsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--color-bg)]" />}>
      <EventsPageContent />
    </Suspense>
  );
}
