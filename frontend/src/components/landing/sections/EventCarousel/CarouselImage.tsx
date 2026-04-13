import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { FeaturedEvent } from "./types";

interface CarouselImageProps {
  events: FeaturedEvent[];
  currentIndex: number;
  onPrevious: () => void;
  onNext: () => void;
  onSelectSlide: (index: number) => void;
}

/**
 * Image carousel component with navigation arrows and slide indicators
 */
export function CarouselImage({ 
  events, 
  currentIndex, 
  onPrevious, 
  onNext, 
  onSelectSlide 
}: CarouselImageProps) {
  return (
    <div className="relative">
      {/* Previous Button */}
      <button
        onClick={onPrevious}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-[#FFD700]/20 hover:border-[#FFD700]/50 transition-all"
        aria-label="Previous event"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>

      {/* Next Button */}
      <button
        onClick={onNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 h-12 w-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-[#FFD700]/20 hover:border-[#FFD700]/50 transition-all"
        aria-label="Next event"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      {/* Image Slides */}
      <div className="relative rounded-3xl overflow-hidden aspect-[4/3] bg-[#0d1220]">
        {events.map((event, index) => (
          <div
            key={event.id}
            className={`absolute inset-0 transition-opacity duration-500 ${
              index === currentIndex ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={event.image}
              alt={event.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 800px"
              priority={index === 0}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1C] via-transparent to-transparent" />
          </div>
        ))}
      </div>

      {/* Slide Indicators */}
      <div className="flex justify-center gap-2 mt-4">
        {events.map((_, index) => (
          <button
            key={index}
            onClick={() => onSelectSlide(index)}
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
  );
}
