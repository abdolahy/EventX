import { Calendar, MapPin, Users } from "lucide-react";
import { FeaturedEvent } from "./types";

interface EventInfoProps {
  event: FeaturedEvent;
}

/**
 * Displays detailed information about the current event
 */
export function EventInfo({ event }: EventInfoProps) {
  return (
    <div className="relative">
      <div className="transition-all duration-500">
        {/* Event Title */}
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-2 tracking-tight">
          {event.title} <span className="gradient-text">{event.subtitle}</span>
        </h2>
        
        {/* Category */}
        <p className="text-lg text-[#FFD700] mb-6 font-medium">{event.category}</p>
        
        {/* Description */}
        <p className="text-lg text-white/60 mb-8 leading-relaxed">
          {event.description}
        </p>

        {/* Event Details */}
        <div className="space-y-6">
          {/* Location */}
          <div className="flex items-start gap-4">
            <div className="h-10 w-10 rounded-lg bg-white/5 flex items-center justify-center">
              <MapPin className="h-5 w-5 text-[#FFD700]" />
            </div>
            <div>
              <h4 className="text-white font-medium mb-1">Location</h4>
              <p className="text-white/60">{event.location}</p>
            </div>
          </div>

          {/* Date */}
          <div className="flex items-start gap-4">
            <div className="h-10 w-10 rounded-lg bg-white/5 flex items-center justify-center">
              <Calendar className="h-5 w-5 text-[#00D9FF]" />
            </div>
            <div>
              <h4 className="text-white font-medium mb-1">Date</h4>
              <p className="text-white/60">{event.date}</p>
            </div>
          </div>

          {/* Attendees */}
          <div className="flex items-start gap-4">
            <div className="h-10 w-10 rounded-lg bg-white/5 flex items-center justify-center">
              <Users className="h-5 w-5 text-[#A855F7]" />
            </div>
            <div>
              <h4 className="text-white font-medium mb-1">Expected Attendees</h4>
              <p className="text-white/60">{event.attendees}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
