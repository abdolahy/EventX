"use client";

import { useState, useEffect, useCallback } from "react";
import { MapPin, Train, Plane, ChevronLeft, ChevronRight } from "lucide-react";

const venues = [
  {
    id: 1,
    name: "Moscone Center",
    city: "San Francisco",
    image: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=800&h=600&fit=crop",
    description: "Located in the heart of downtown San Francisco, Moscone Center is the Bay Area's premier conference venue with state-of-the-art facilities.",
    address: "747 Howard Street<br />San Francisco, CA 94103",
    transit: "Powell St. BART Station (5 min walk)<br />MUNI Metro Lines",
    airport: "SFO: 30 min by BART<br />OAK: 45 min by BART",
  },
  {
    id: 2,
    name: "Javits Center",
    city: "New York",
    image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&h=600&fit=crop",
    description: "The Jacob K. Javits Convention Center is a premier event venue in Manhattan, hosting world-class conferences and exhibitions.",
    address: "655 West 34th Street<br />New York, NY 10001",
    transit: "34th St-Hudson Yards (7 train)<br />Penn Station (5 min walk)",
    airport: "JFK: 45 min by AirTrain<br />LGA: 30 min by taxi",
  },
  {
    id: 3,
    name: "ExCeL London",
    city: "London",
    image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&h=600&fit=crop",
    description: "ExCeL London is an international exhibition and convention centre in London's Royal Docks, hosting global events and conferences.",
    address: "One Western Gateway<br />London E16 1XL",
    transit: "Custom House Elizabeth Line<br />DLR: Custom House Station",
    airport: "Heathrow: 45 min by Elizabeth Line<br />City Airport: 10 min by DLR",
  },
  {
    id: 4,
    name: "Tokyo Big Sight",
    city: "Tokyo",
    image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&h=600&fit=crop",
    description: "Tokyo Big Sight is Japan's largest convention center, featuring iconic architecture and world-class event facilities in Odaiba.",
    address: "3-11-1 Ariake<br />Koto-ku, Tokyo 135-0063",
    transit: "Rinkai Line: Tokyo Big Sight Station<br />Yurikamome Line",
    airport: "Haneda: 20 min by monorail<br />Narita: 60 min by train",
  },
];

export function VenueSection() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % venues.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + venues.length) % venues.length);
  }, []);

  // Auto-slide every 5 seconds
  useEffect(() => {
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  const currentVenue = venues[currentIndex];

  return (
    <section className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Image with Navigation */}
          <div className="relative">
            {/* Left Arrow */}
            <button
              onClick={prevSlide}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-[#FFD700]/20 hover:border-[#FFD700]/50 transition-all"
              aria-label="Previous venue"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            {/* Right Arrow */}
            <button
              onClick={nextSlide}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-[#FFD700]/20 hover:border-[#FFD700]/50 transition-all"
              aria-label="Next venue"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            {/* Image Container */}
            <div className="relative rounded-3xl overflow-hidden aspect-[4/3] bg-[#0d1220]">
              {venues.map((venue, index) => (
                <div
                  key={venue.id}
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    index === currentIndex ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <img
                    src={venue.image}
                    alt={venue.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1C] via-transparent to-transparent" />
                </div>
              ))}

              {/* Location Pin */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center shadow-lg">
                  <MapPin className="h-6 w-6 text-[#0A0F1C]" />
                </div>
              </div>
            </div>

            {/* Slide Indicators */}
            <div className="flex justify-center gap-2 mt-4">
              {venues.map((_, index) => (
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
                {currentVenue.name.split(" ")[0]}{" "}
                <span className="gradient-text">{currentVenue.name.split(" ").slice(1).join(" ")}</span>
              </h2>
              <p className="text-lg text-[#FFD700] mb-6 font-medium">{currentVenue.city}</p>
              <p className="text-lg text-white/60 mb-8 leading-relaxed">
                {currentVenue.description}
              </p>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-lg bg-white/5 flex items-center justify-center">
                    <MapPin className="h-5 w-5 text-[#FFD700]" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium mb-1">Address</h4>
                    <p className="text-white/60" dangerouslySetInnerHTML={{ __html: currentVenue.address }} />
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-lg bg-white/5 flex items-center justify-center">
                    <Train className="h-5 w-5 text-[#00D9FF]" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium mb-1">Public Transit</h4>
                    <p className="text-white/60" dangerouslySetInnerHTML={{ __html: currentVenue.transit }} />
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-lg bg-white/5 flex items-center justify-center">
                    <Plane className="h-5 w-5 text-[#A855F7]" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium mb-1">From Airport</h4>
                    <p className="text-white/60" dangerouslySetInnerHTML={{ __html: currentVenue.airport }} />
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
