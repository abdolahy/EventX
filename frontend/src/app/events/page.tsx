"use client";

// Public "/events" browse page.
//
// Features: keyword search, category tabs (All / For You / PUBLIC /
// PRIVATE), infinite scroll, shareable URL. Data logic lives in
// `useEventsList`; this file just switches between loading / error /
// empty / content states.

import { Suspense, useState } from "react";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Navbar, Footer } from "@/components/landing";
import { EventsHeader } from "./_components/EventsHeader";
import { EventsGrid } from "./_components/EventsGrid";
import {
  EmptyState,
  GenericErrorState,
  LoadingState,
  LoginRequiredState,
  RecommendationUnavailableState,
} from "./_components/EventsStates";
import { useEventsList } from "./_hooks/useEventsList";

function EventsPageContent() {
  const {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedTag,
    setSelectedTag,
    events,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMoreRef,
    clearFilters,
    hasActiveFilters,
  } = useEventsList();

  const [showMobileFilters, setShowMobileFilters] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <div
        aria-hidden
        className="fixed inset-0 pointer-events-none bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/events-bg.webp')" }}
      />
      <div
        aria-hidden
        className="fixed inset-0 pointer-events-none bg-[var(--color-bg)]/80 backdrop-blur-sm"
      />
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[8%] right-[5%] h-[400px] w-[400px] rounded-full bg-[var(--color-accent)]/4 blur-[140px]" />
        <div className="absolute bottom-[15%] left-[8%] h-[350px] w-[350px] rounded-full bg-[var(--color-accent-strong)]/3 blur-[120px]" />
      </div>

      <Navbar />

      <main className="pt-20 pb-16 relative z-10">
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

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <p className="text-[var(--color-text-muted)]" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
              Showing <span className="text-[var(--color-text)] font-semibold">{events.length}</span> events
            </p>
          </div>

          <div className="lg:hidden mb-4">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] text-sm font-semibold hover:bg-[var(--color-surface-soft)] transition-all cursor-pointer"
            >
              <iconRegistry.sliders className="h-4 w-4" />
              {showMobileFilters ? "Hide Filters" : "Show Filters"}
            </button>
          </div>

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

export default function EventsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--color-bg)]" />}>
      <EventsPageContent />
    </Suspense>
  );
}
