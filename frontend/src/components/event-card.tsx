"use client";

// Reusable event card rendered in grids (events page, dashboard, For You
// recommendations). Accepts the `BackendEvent` shape directly and adds
// a `featured` flag that bumps the card size / emphasis. The card is a
// Link to `/events/[id]`, so the whole surface is clickable.

import { memo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Calendar, MapPin, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { type BackendEvent } from "@/lib/api";
import { getInterestImage } from "@/lib/interests";

interface EventCardProps extends Omit<BackendEvent, 'status'> {
  featured?: boolean;
}

function EventCardComponent({
  id,
  title,
  imageUrl,
  startTime,
  locationType,
  location,
  capacity,
  remainingCapacity,
  organizer,
  tags,
  featured = false,
}: EventCardProps) {
  const firstTag = tags?.[0]?.tag;
  const background =
    imageUrl ||
    (firstTag
      ? getInterestImage(firstTag)
      : "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop");
  const router = useRouter();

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

  const spotsAvailable = remainingCapacity ?? capacity ?? null;

  // Get organizer name
  const organizerName = organizer
    ? `${organizer.firstName || ""} ${organizer.lastName || ""}`.trim()
    : "Organizer";

  const organizerInitial = organizerName.charAt(0).toUpperCase() || "O";

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    router.push(`/events/${id}`);
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        "group relative block rounded-2xl overflow-hidden surface transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_20px_50px_rgba(0,0,0,0.4)] cursor-pointer",
        featured && "ring-2 ring-[var(--color-accent)]/50"
      )}
    >
      {/* Image Container */}
      <div className="relative h-48 overflow-hidden">
        <Image
          src={background}
          alt={title}
          fill
          sizes="(min-width: 1024px) 24rem, (min-width: 768px) 50vw, 100vw"
          unoptimized
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)] via-[var(--color-surface)]/30 to-transparent" />

        {/* Type Badge */}
        <div className="absolute top-3 left-3">
          <span className="px-3 py-1 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-contrast)] text-xs font-bold backdrop-blur-sm">
            {locationType === "ONLINE" ? "Online" : "Physical"}
          </span>
        </div>

        {/* Featured Badge */}
        {featured && (
          <div className="absolute top-3 right-3">
            <span className="px-3 py-1 rounded-full bg-[var(--color-add)] text-[var(--color-accent-contrast)] text-xs font-bold">
              Featured
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Date & Time */}
        <div className="flex items-center gap-4 text-sm text-[var(--color-text-muted)] mb-3">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-[var(--color-accent)]" />
            <span>{date}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[var(--color-text-muted)]/60">{time}</span>
          </div>
        </div>

        {/* Title */}
        <h3
          className="text-lg font-bold text-[var(--color-text)] mb-2 line-clamp-2 group-hover:text-[var(--color-accent)] transition-colors"
          style={{ fontFamily: "var(--font-heading), serif" }}
        >
          {title}
        </h3>

        {/* Location */}
        {location && (
          <div className="flex items-center gap-1.5 text-sm text-[var(--color-text-muted)] mb-4">
            <MapPin className="h-4 w-4" />
            <span className="line-clamp-1" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>{location}</span>
          </div>
        )}

        {/* Organizer */}
        <div className="flex items-center gap-3 mb-4">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center text-[var(--color-accent-contrast)] text-sm font-bold">
            {organizerInitial}
          </div>
          <span
            className="text-sm text-[var(--color-text-muted)] truncate"
            style={{ fontFamily: "var(--font-paragraph), sans-serif" }}
          >
            {organizerName}
          </span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-[var(--color-border)]">
          <div className="flex items-center gap-1.5 text-sm text-[var(--color-text-muted)]">
            <Users className="h-4 w-4" />
            <span style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
              {spotsAvailable === null ? "Unlimited" : `${spotsAvailable} spots left`}
            </span>
          </div>
          <span className="h-9 px-4 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-contrast)] font-bold text-sm inline-flex items-center hover:bg-[var(--color-accent-strong)] transition-all">
            Book Now
          </span>
        </div>
      </div>
    </div>
  );
}

// Memoize to prevent unnecessary re-renders
export const EventCard = memo(EventCardComponent);
