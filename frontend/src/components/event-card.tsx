"use client";

import Link from "next/link";
import { Calendar, MapPin, Users, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { type BackendEvent } from "@/lib/api";

interface EventCardProps extends Omit<BackendEvent, 'status' | 'remainingCapacity' | 'tags'> {
  featured?: boolean;
}

export function EventCard({
  id,
  title,
  description,
  imageUrl,
  type,
  startTime,
  endTime,
  locationType,
  location,
  capacity,
  organizer,
  featured = false,
}: EventCardProps) {
  // Format dates
  const start = new Date(startTime);
  const date = start.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const time = start.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  // Mock attendees count (would come from backend in real app)
  const attendees = Math.floor(Math.random() * (capacity || 100));

  // Get organizer name
  const organizerName = organizer
    ? `${organizer.firstName || ""} ${organizer.lastName || ""}`.trim()
    : "Organizer";

  const organizerInitial = organizerName.charAt(0).toUpperCase() || "O";

  return (
    <Link
      href={`/events/${id}`}
      className={cn(
        "group relative block rounded-3xl overflow-hidden glass-card transition-all duration-300 hover:scale-[1.02] border border-white/5",
        featured && "ring-2 ring-[#FFD700]/50"
      )}
    >
      {/* Image Container */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={imageUrl || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop"}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1C] via-[#0A0F1C]/30 to-transparent" />

        {/* Type Badge */}
        <div className="absolute top-3 left-3">
          <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-[#0A0F1C] text-xs font-bold backdrop-blur-sm">
            {locationType === "ONLINE" ? "Online" : "Physical"}
          </span>
        </div>

        {/* Featured Badge */}
        {featured && (
          <div className="absolute top-3 right-3">
            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-[#0A0F1C] text-xs font-bold">
              Featured
            </span>
          </div>
        )}

        {/* Save Button */}
        <button
          type="button"
          onClick={(e) => e.preventDefault()}
          className="absolute bottom-3 right-3 p-2 rounded-full bg-white/10 backdrop-blur-sm text-white hover:bg-[#FFD700]/80 hover:text-[#0A0F1C] transition-colors"
        >
          <Heart className="h-4 w-4" />
        </button>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Date & Time */}
        <div className="flex items-center gap-4 text-sm text-white/60 mb-3">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-[#FFD700]" />
            <span>{date}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-white/40">{time}</span>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2 group-hover:text-[#FFD700] transition-colors">
          {title}
        </h3>

        {/* Location */}
        {location && (
          <div className="flex items-center gap-1.5 text-sm text-white/60 mb-4">
            <MapPin className="h-4 w-4" />
            <span className="line-clamp-1">{location}</span>
          </div>
        )}

        {/* Organizer */}
        <div className="flex items-center gap-3 mb-4">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center text-[#0A0F1C] text-sm font-bold">
            {organizerInitial}
          </div>
          <span className="text-sm text-white/80 truncate">{organizerName}</span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <div className="flex items-center gap-1.5 text-sm text-white/60">
            <Users className="h-4 w-4" />
            <span>
              {attendees}/{capacity || "∞"}
            </span>
          </div>
          <Button
            size="sm"
            className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full px-4"
            asChild
          >
            <Link href={`/events/${id}`}>Book Now</Link>
          </Button>
        </div>
      </div>
    </Link>
  );
}
