"use client";

import { useState, Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, Calendar, MapPin, ChevronDown, Sparkles, Loader } from "lucide-react";
import { Navbar, Footer } from "@/components/landing";
import { EventCard } from "@/components/event-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { eventsApi, type BackendEvent } from "@/lib/api";

const categories = ["All", "For You", "PUBLIC", "PRIVATE"];
const dateRanges = ["Any Date", "Today", "This Week", "This Month", "Next Month"];

function EventsPageContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedDate, setSelectedDate] = useState("Any Date");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [events, setEvents] = useState<BackendEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch events from API
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // If "For You" is selected, fetch recommendations
        if (selectedCategory === "For You") {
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

    fetchEvents();
  }, [selectedCategory]);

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
    <div className="min-h-screen">
      <Navbar />
      
      <main className="pt-20 pb-16">
        {/* Header Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Discover <span className="gradient-text">Events</span>
              </h1>
              <p className="text-white/60 mt-2">
                Find the perfect event for you from our curated collection
              </p>
            </div>
            
            {/* Search Bar */}
            <div className="relative w-full md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
              <input
                type="text"
                placeholder="Search events, venues, artists..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:border-[#FFD700]/50 focus:ring-1 focus:ring-[#FFD700]/50 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Filters & Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filters */}
            <aside className={cn(
              "lg:w-64 shrink-0",
              showMobileFilters ? "block" : "hidden lg:block"
            )}>
              <div className="glass rounded-3xl p-6 sticky top-24 border border-white/10">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-white">Filters</h3>
                  {hasActiveFilters && (
                    <button
                      onClick={clearFilters}
                      className="text-sm text-[#FFD700] hover:text-[#FF6B35] transition-colors"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {/* Category Filter */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-white/70 mb-3">Category</h4>
                  <div className="space-y-2">
                    {categories.map((category) => (
                      <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-lg text-sm transition-all",
                          selectedCategory === category
                            ? "bg-gradient-to-r from-[#FFD700]/20 to-[#FF6B35]/20 text-[#FFD700]"
                            : "text-white/50 hover:bg-white/5 hover:text-white/70"
                        )}
                      >
                        {category}
                      </button>
                    ))}
                  </div>
                </div>

                {/* City Filter */}
                {/* Removed - API doesn't support location filtering */}

                {/* Date Filter */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-white/70 mb-3">Date</h4>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                    <select
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-[#FFD700]/50 appearance-none cursor-pointer"
                    >
                      {dateRanges.map((range) => (
                        <option key={range} value={range}>{range}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 pointer-events-none" />
                  </div>
                </div>

              </div>
            </aside>

            {/* Events Grid */}
            <div className="flex-1">
              {/* Mobile Filter Toggle */}
              <div className="lg:hidden mb-4">
                <Button
                  variant="outline"
                  onClick={() => setShowMobileFilters(!showMobileFilters)}
                  className="w-full border-white/10 bg-white/5 text-white hover:bg-white/10 rounded-full"
                >
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  {showMobileFilters ? "Hide Filters" : "Show Filters"}
                </Button>
              </div>

              {/* Results Count */}
              <div className="flex items-center justify-between mb-6">
                <p className="text-white/60">
                  Showing <span className="text-white font-semibold">{filteredEvents.length}</span> events
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-white/60">Sort by:</span>
                  <select className="bg-transparent text-sm text-white border-none focus:outline-none cursor-pointer">
                    <option>Recommended</option>
                    <option>Date</option>
                    <option>Price: Low to High</option>
                    <option>Price: High to Low</option>
                  </select>
                </div>
              </div>

              {/* Events Grid */}
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="flex flex-col items-center gap-4">
                    <Loader className="h-8 w-8 text-[#FFD700] animate-spin" />
                    <p className="text-white/60">Loading events...</p>
                  </div>
                </div>
              ) : error ? (
                <div className="text-center py-20">
                  <div className="h-20 w-20 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="h-8 w-8 text-red-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">Error loading events</h3>
                  <p className="text-white/50 mb-6">{error}</p>
                </div>
              ) : filteredEvents.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredEvents.map((event) => (
                    <EventCard key={event.id} {...event} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20">
                  <div className="h-20 w-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="h-8 w-8 text-white/30" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">No events found</h3>
                  <p className="text-white/50 mb-6">Try adjusting your filters or search query</p>
                  <Button
                    onClick={clearFilters}
                    className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full"
                  >
                    Clear Filters
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

// Wrap in Suspense for useSearchParams
export default function EventsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0A0F1C]" />}>
      <EventsPageContent />
    </Suspense>
  );
}
