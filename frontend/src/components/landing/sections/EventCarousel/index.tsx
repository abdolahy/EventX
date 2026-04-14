"use client";

import { useState, useEffect, useCallback } from "react";
import { featuredEvents } from "./data";
import { CarouselImage } from "./CarouselImage";
import { EventInfo } from "./EventInfo";

/**
 * Featured Events Carousel Section
 * Displays a rotating carousel of featured events with auto-play
 */
export function FeaturedEventsSection() {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Navigate to next slide
  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % featuredEvents.length);
  }, []);

  // Navigate to previous slide
  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + featuredEvents.length) % featuredEvents.length);
  }, []);

  // Auto-play carousel every 5 seconds
  useEffect(() => {
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  const currentEvent = featuredEvents[currentIndex];

  return (
    <section id="events" className="py-24 relative">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="mb-3 text-xs uppercase tracking-[0.2em] text-white/50">Featured now</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
            Events You Can Join <span className="gradient-text">Today</span>
          </h2>
          <p className="mx-auto mt-4 max-w-3xl text-base text-white/65 md:text-lg">
            Browse hand-picked experiences from active communities and reserve your seat in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm md:p-8 lg:p-10">
          <CarouselImage
            events={featuredEvents}
            currentIndex={currentIndex}
            onPrevious={prevSlide}
            onNext={nextSlide}
            onSelectSlide={setCurrentIndex}
          />

          <EventInfo event={currentEvent} />
        </div>
      </div>
    </section>
  );
}
