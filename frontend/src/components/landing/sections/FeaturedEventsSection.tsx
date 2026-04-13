"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Calendar, MapPin, Users, Sparkles } from "lucide-react";

const featuredEvents = [
  {
    id: 1,
    title: "Tech Summit",
    subtitle: "2024",
    location: "San Francisco, CA",
    date: "March 15-17, 2024",
    attendees: "5,000+",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop",
    description: "Join the biggest tech conference of the year featuring cutting-edge AI, machine learning, and innovation talks from industry leaders.",
    category: "Technology",
  },
  {
    id: 2,
    title: "Global Music",
    subtitle: "Festival",
    location: "New York, NY",
    date: "April 20-22, 2024",
    attendees: "10,000+",
    image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&h=600&fit=crop",
    description: "Experience three days of incredible live performances from world-renowned artists across multiple stages in the heart of Manhattan.",
    category: "Music",
  },
  {
    id: 3,
    title: "Art & Design",
    subtitle: "Expo",
    location: "London, UK",
    date: "May 5-7, 2024",
    attendees: "3,000+",
    image: "https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=800&h=600&fit=crop",
    description: "Explore the latest trends in contemporary art and design with exhibitions, workshops, and networking opportunities with creative professionals.",
    category: "Art",
  },
  {
    id: 4,
    title: "Sports",
    subtitle: "Championship",
    location: "Tokyo, Japan",
    date: "June 10-12, 2024",
    attendees: "8,000+",
    image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=600&fit=crop",
    description: "Watch elite athletes compete in this international championship event featuring multiple sports and exciting competitions.",
    category: "Sports",
  },
];

export function FeaturedEventsSection() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % featuredEvents.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + featuredEvents.length) % featuredEvents.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  const currentEvent = featuredEvents[currentIndex];

  return (
    <section id="events" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Image with Navigation */}
          <div className="relative">
            {/* Left Arrow */}
            <button
              onClick={prevSlide}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-[#FFD700]/20 hover:border-[#FFD700]/50 transition-all"
              aria-label="Previous event"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            {/* Right Arrow */}
            <button
              onClick={nextSlide}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-[#FFD700]/20 hover:border-[#FFD700]/50 transition-all"
              aria-label="Next event"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            {/* Image Container */}
            <div className="relative rounded-3xl overflow-hidden aspect-[4/3] bg-[#0d1220]">
              {featuredEvents.map((event, index) => (
                <div
                  key={event.id}
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    index === currentIndex ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <img
                    src={event.image}
                    alt={event.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1C] via-transparent to-transparent" />
                </div>
              ))}

              {/* Category Badge */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center shadow-lg">
                  <Sparkles className="h-6 w-6 text-[#0A0F1C]" />
                </div>
              </div>
            </div>

            {/* Slide Indicators */}
            <div className="flex justify-center gap-2 mt-4">
              {featuredEvents.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`h-2 rounded-full transition-all ${
                    index === currentIndex
                      ? "w-8 bg-gradient-to-r from-[#FFD700] to-[#FF6B35]"
                      : "w-2 bg-white/30 hover:bg-white/50"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Info */}
          <div className="relative">
            <div className="transition-all duration-500">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-2 tracking-tight">
                {currentEvent.title}{" "}
                <span className="gradient-text">{currentEvent.subtitle}</span>
              </h2>
              <p className="text-lg text-[#FFD700] mb-6 font-medium">{currentEvent.category}</p>
              <p className="text-lg text-white/60 mb-8 leading-relaxed">
                {currentEvent.description}
              </p>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-lg bg-white/5 flex items-center justify-center">
                    <MapPin className="h-5 w-5 text-[#FFD700]" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium mb-1">Location</h4>
                    <p className="text-white/60">{currentEvent.location}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-lg bg-white/5 flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-[#00D9FF]" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium mb-1">Date</h4>
                    <p className="text-white/60">{currentEvent.date}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-lg bg-white/5 flex items-center justify-center">
                    <Users className="h-5 w-5 text-[#A855F7]" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium mb-1">Expected Attendees</h4>
                    <p className="text-white/60">{currentEvent.attendees}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
