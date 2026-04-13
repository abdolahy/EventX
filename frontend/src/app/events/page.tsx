"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, Calendar, MapPin, ChevronDown, Sparkles } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { EventCard } from "@/components/event-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Mock events data
const mockEvents = [
  {
    id: "1",
    title: "Neon Nights Music Festival 2024",
    description: "The biggest electronic music festival of the year featuring top DJs from around the world.",
    image: "https://images.unsplash.com/photo-1571266028243-3716f02d2d2e?w=800&h=600&fit=crop",
    date: "Dec 15, 2024",
    time: "8:00 PM",
    location: "Central Park, New York",
    price: 89,
    attendees: 1250,
    capacity: 2000,
    category: "Music",
    organizer: { name: "BeatBox Events", logo: "/" },
    featured: true,
  },
  {
    id: "2",
    title: "Tech Summit 2024: Future of AI",
    description: "Join industry leaders discussing the latest in artificial intelligence and machine learning.",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop",
    date: "Jan 20, 2025",
    time: "9:00 AM",
    location: "Convention Center, San Francisco",
    price: 299,
    attendees: 450,
    capacity: 500,
    category: "Tech",
    organizer: { name: "TechForward", logo: "/" },
    featured: true,
  },
  {
    id: "3",
    title: "Modern Art Exhibition: Visions",
    description: "Explore contemporary art from emerging artists around the globe.",
    image: "https://images.unsplash.com/photo-1536924940846-227afb31e2a5?w=800&h=600&fit=crop",
    date: "Jan 10, 2025",
    time: "10:00 AM",
    location: "Metropolitan Gallery, London",
    price: 25,
    attendees: 180,
    capacity: 300,
    category: "Art",
    organizer: { name: "ArtSpace", logo: "/" },
    featured: false,
  },
  {
    id: "4",
    title: "Startup Pitch Night: Winter Edition",
    description: "Watch innovative startups pitch to top investors and VCs.",
    image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&h=600&fit=crop",
    date: "Dec 22, 2024",
    time: "6:00 PM",
    location: "Innovation Hub, Austin",
    price: 0,
    attendees: 95,
    capacity: 150,
    category: "Business",
    organizer: { name: "StartupAustin", logo: "/" },
    featured: false,
  },
  {
    id: "5",
    title: "Jazz in the Park: Holiday Special",
    description: "An evening of smooth jazz under the stars with renowned local artists.",
    image: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800&h=600&fit=crop",
    date: "Dec 23, 2024",
    time: "7:00 PM",
    location: "Riverside Park, Chicago",
    price: 35,
    attendees: 320,
    capacity: 500,
    category: "Music",
    organizer: { name: "Chicago Jazz Society", logo: "/" },
    featured: false,
  },
  {
    id: "6",
    title: "Wellness Retreat: Mind & Body",
    description: "A weekend of yoga, meditation, and wellness workshops.",
    image: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800&h=600&fit=crop",
    date: "Jan 25, 2025",
    time: "8:00 AM",
    location: "Serenity Center, Bali",
    price: 450,
    attendees: 45,
    capacity: 60,
    category: "Health",
    organizer: { name: "ZenLife", logo: "/" },
    featured: false,
  },
];

const categories = ["All", "Music", "Tech", "Business", "Art", "Food", "Sports", "Health", "Education"];
const cities = ["All Cities", "New York", "San Francisco", "London", "Austin", "Chicago", "Bali"];
const dateRanges = ["Any Date", "Today", "This Week", "This Month", "Next Month"];
const priceRanges = ["Any Price", "Free", "Under $50", "$50 - $100", "$100 - $200", "$200+"];

function EventsPageContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedCity, setSelectedCity] = useState("All Cities");
  const [selectedDate, setSelectedDate] = useState("Any Date");
  const [selectedPrice, setSelectedPrice] = useState("Any Price");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Filter events
  const filteredEvents = mockEvents.filter((event) => {
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || event.category === selectedCategory;
    const matchesCity = selectedCity === "All Cities" || event.location.includes(selectedCity);
    return matchesSearch && matchesCategory && matchesCity;
  });

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedCity("All Cities");
    setSelectedDate("Any Date");
    setSelectedPrice("Any Price");
  };

  const hasActiveFilters = searchQuery || selectedCategory !== "All" || selectedCity !== "All Cities" || 
                          selectedDate !== "Any Date" || selectedPrice !== "Any Price";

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
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-white/70 mb-3">Location</h4>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white focus:outline-none focus:border-[#FFD700]/50 appearance-none cursor-pointer"
                    >
                      {cities.map((city) => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 pointer-events-none" />
                  </div>
                </div>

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

                {/* Price Filter */}
                <div>
                  <h4 className="text-sm font-medium text-white/70 mb-3">Price</h4>
                  <div className="space-y-2">
                    {priceRanges.map((range) => (
                      <button
                        key={range}
                        onClick={() => setSelectedPrice(range)}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-lg text-sm transition-all",
                          selectedPrice === range
                            ? "bg-gradient-to-r from-[#FFD700]/20 to-[#FF6B35]/20 text-[#FFD700]"
                            : "text-white/50 hover:bg-white/5 hover:text-white/70"
                        )}
                      >
                        {range}
                      </button>
                    ))}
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
              {filteredEvents.length > 0 ? (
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
