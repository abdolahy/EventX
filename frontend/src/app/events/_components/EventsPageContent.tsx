"use client";

import { Navbar, Footer } from "@/components/landing";
import { EventsHeader } from "./EventsHeader";
import { EventsGrid } from "./EventsGrid";
import {
  EmptyState,
  GenericErrorState,
  LoadingState,
  LoginRequiredState,
  RecommendationUnavailableState,
} from "./EventsStates";
import { useEventsList } from "../_hooks/useEventsList";
import type { BackendEvent } from "@/lib/api";

interface EventsPageContentProps {
  initialEvents?: BackendEvent[];
  initialHasMore?: boolean;
}

export function EventsPageContent({ initialEvents, initialHasMore }: EventsPageContentProps = {}) {
  const {
    searchQuery, setSearchQuery,
    selectedCategory, setSelectedCategory,
    selectedTag, setSelectedTag,
    events, loading, loadingMore, error, hasMore, loadMoreRef,
    clearFilters, hasActiveFilters,
  } = useEventsList({ initialEvents, initialHasMore });

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      {/* Subtle ambient blobs — no heavy fixed background image */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <div
          className="absolute top-[5%] right-[8%] w-[500px] h-[500px] rounded-full opacity-[0.06]"
          style={{ background: "radial-gradient(ellipse at center, #c9993a 0%, transparent 70%)" }}
        />
        <div
          className="absolute bottom-[10%] left-[5%] w-[400px] h-[400px] rounded-full opacity-[0.04]"
          style={{ background: "radial-gradient(ellipse at center, #e07840 0%, transparent 70%)" }}
        />
      </div>

      <Navbar />

      <main className="relative z-10 pt-20 pb-20">
        {/* Header / filters */}
        <EventsHeader
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          selectedTag={selectedTag}
          setSelectedTag={setSelectedTag}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearFilters}
        />

        {/* Content */}
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          {loading ? (
            <LoadingState />
          ) : error === "login_required" ? (
            <LoginRequiredState />
          ) : error === "recommendation_unavailable" ? (
            <RecommendationUnavailableState onBrowseAll={() => setSelectedCategory("All")} />
          ) : error ? (
            <GenericErrorState message={error} />
          ) : events.length > 0 ? (
            <EventsGrid
              events={events}
              selectedCategory={selectedCategory}
              loadingMore={loadingMore}
              hasMore={hasMore}
              loadMoreRef={loadMoreRef}
            />
          ) : (
            <EmptyState onClear={clearFilters} />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
