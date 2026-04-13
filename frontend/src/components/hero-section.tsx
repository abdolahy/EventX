"use client";

import { useState } from "react";
import { Search, MapPin, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const categories = [
  "Music",
  "Tech",
  "Business",
  "Art",
  "Food",
  "Sports",
  "Health",
  "Education",
];

export function HeroSection() {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");

  return (
    <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden">
      {/* Background Glow Effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-[#ff4ecd]/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-[#a855f7]/10 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#6366f1]/5 rounded-full blur-[150px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8 border border-white/10">
            <Sparkles className="h-4 w-4 text-[#ff4ecd]" />
            <span className="text-sm text-white/80">Over 10,000+ events happening now</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight tracking-tight">
            Discover Events That{" "}
            <span className="gradient-text">Inspire You</span>
          </h1>
          <p className="text-lg sm:text-xl text-white/60 mb-10 max-w-2xl mx-auto leading-relaxed">
            Find and book tickets to the best concerts, conferences, workshops, and more. 
            Your next unforgettable experience is just a click away.
          </p>

          {/* Search Box */}
          <div className="glass rounded-3xl p-2 max-w-3xl mx-auto mb-8 border border-white/10">
            <div className="flex flex-col sm:flex-row gap-2">
              {/* Search Input */}
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
                <input
                  type="text"
                  placeholder="Search events, artists, venues..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:border-[#ff4ecd]/50 transition-all"
                />
              </div>

              {/* Location Input */}
              <div className="flex-1 relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
                <input
                  type="text"
                  placeholder="City or location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:border-[#ff4ecd]/50 transition-all"
                />
              </div>

              {/* Search Button */}
              <Button
                size="lg"
                className="bg-gradient-to-r from-[#ff4ecd] to-[#a855f7] hover:opacity-90 text-white px-8 py-4 rounded-2xl h-auto font-medium"
              >
                <Search className="h-5 w-5 sm:mr-2" />
                <span className="hidden sm:inline">Search</span>
              </Button>
            </div>
          </div>

          {/* Categories */}
          <div className="flex flex-wrap justify-center gap-2">
            {categories.map((category) => (
              <Link
                key={category}
                href={`/events?category=${category.toLowerCase()}`}
                className="px-4 py-2 rounded-full glass text-sm text-white/70 hover:text-white hover:bg-white/10 transition-all border border-white/5"
              >
                {category}
              </Link>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              className="bg-white text-gray-900 hover:bg-gray-100 px-8 rounded-full font-medium"
              asChild
            >
              <Link href="/events">
                Explore Events
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10 px-8 rounded-full font-medium"
              asChild
            >
              <Link href="/organizations">Host an Event</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
