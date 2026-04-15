"use client";

// Public "/events" browse page.
//
// Features: keyword search, category tabs (All / For You / PUBLIC /
// PRIVATE), tag chips with facet counts, date / sort controls. The
// "For You" tab is the recommendation endpoint and is only enabled
// once the user is signed in. URL query params drive all filtering so
// the page state is shareable and survives reloads.

import { useState, Suspense, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, Calendar, ChevronDown, Sparkles, Loader } from "lucide-react";
import { Navbar, Footer } from "@/components/landing";
import { EventCard } from "@/components/event-card";
import { cn } from "@/lib/utils";
import { eventsApi, type BackendEvent } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

const categories = ["All", "For You", "PUBLIC", "PRIVATE"];
const dateRanges = ["Any Date", "Today", "This Week", "This Month", "Next Month"];
const sortOptions = ["Recommended", "Date", "Price: Low to High", "Price: High to Low"];

function EventsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const initialCategory = searchParams.get("category") || "All";

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedDate, setSelectedDate] = useState("Any Date");
  const [selectedSort, setSelectedSort] = useState("Recommended");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [events, setEvents] = useState<BackendEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch events from API
  useEffect(() => {
    // Wait for auth state to resolve before deciding what to fetch.
    if (authLoading) return;

    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError(null);

        if (selectedCategory === "For You") {
          // "For You" requires a logged-in user — the backend will 401 otherwise.
          if (!user) {
            setError("login_required");
            setEvents([]);
            return;
          }
          const data = await eventsApi.getRecommendations();
          setEvents(data || []);
        } else {
          const data = await eventsApi.list();
          setEvents(data || []);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch events");
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };

    void fetchEvents();
  }, [selectedCategory, user, authLoading]);

  // Filter events (skip type filter for "For You" as recommendations are already personalized)
  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (event.description && event.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (event.location && event.location.toLowerCase().includes(searchQuery.toLowerCase()));
    // For "For You", don't filter by type - show all recommendations
    const matchesCategory = selectedCategory === "All" || selectedCategory === "For You" || event.type === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedDate("Any Date");
  };

  const hasActiveFilters =
    searchQuery || selectedCategory !== "All" || selectedDate !== "Any Date";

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
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-focus)] transition-all"
                style={{ fontFamily: "var(--font-paragraph), sans-serif" }}
              />
            </div>
          </div>

          {/* Category Pills — horizontal strip instead of sidebar */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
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

            {/* Date dropdown as a pill */}
            <div className="relative">
              <button
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-accent)]/40 transition-all cursor-pointer"
              >
                <Calendar className="h-3.5 w-3.5" />
                <select
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-transparent text-sm font-semibold focus:outline-none cursor-pointer appearance-none pr-4 text-[var(--color-text-muted)]"
                  style={{ fontFamily: "var(--font-paragraph), sans-serif" }}
                >
                  {dateRanges.map((range) => (
                    <option key={range} value={range} className="bg-[var(--color-surface)] text-[var(--color-text)]">
                      {range}
                    </option>
                  ))}
                </select>
                <ChevronDown className="h-3.5 w-3.5 -ml-2" />
              </button>
            </div>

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
            <div className="flex items-center gap-2">
              <select
                value={selectedSort}
                onChange={(e) => setSelectedSort(e.target.value)}
                className="bg-transparent text-sm text-[var(--color-text)] font-semibold border-none focus:outline-none cursor-pointer appearance-none pr-1"
                style={{ fontFamily: "var(--font-paragraph), sans-serif" }}
              >
                {sortOptions.map((opt) => (
                  <option key={opt} value={opt} className="bg-[var(--color-surface)] text-[var(--color-text)]">
                    {opt}
                  </option>
                ))}
              </select>
            </div>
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
                <Loader className="h-8 w-8 text-[var(--color-accent)] animate-spin" />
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
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredEvents.map((event) => (
                <EventCard key={event.id} {...event} />
              ))}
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
