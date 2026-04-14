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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Carousel Images */}
          <CarouselImage
            events={featuredEvents}
            currentIndex={currentIndex}
            onPrevious={prevSlide}
            onNext={nextSlide}
            onSelectSlide={setCurrentIndex}
          />

          {/* Event Information */}
          <EventInfo event={currentEvent} />
        </div>
      </div>
    </section>
  );
}
