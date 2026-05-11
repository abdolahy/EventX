"use client";

import { memo } from "react";
import Image from "next/image";
import Link from "next/link";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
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

  const start = new Date(startTime);
  const formattedDate = start.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const time = start.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });

  const spotsLeft = remainingCapacity ?? capacity ?? null;
  const isSoldOut = spotsLeft === 0;

  return (
    <Link
      href={`/events/${id}`}
      prefetch
      className="group block overflow-hidden transition-all duration-300 hover:-translate-y-1"
      style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 2 }}
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <Image
          src={background}
          alt={title}
          fill
          sizes="(min-width: 1024px) 24rem, (min-width: 768px) 50vw, 100vw"
          unoptimized
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(8,9,15,0.7) 0%, transparent 60%)' }} />
        {featured && (
          <span
            className="absolute top-3 left-3 h-6 px-3 flex items-center text-[10px] font-bold uppercase tracking-widest text-white"
            style={{ background: '#1a8cff', borderRadius: 1 }}
          >
            Featured
          </span>
        )}
        {firstTag && !featured && (
          <span
            className="absolute top-3 left-3 h-6 px-3 flex items-center text-[10px] font-bold uppercase tracking-widest"
            style={{ background: 'rgba(26,140,255,0.15)', border: '1px solid rgba(26,140,255,0.3)', color: '#4aa8ff', borderRadius: 1 }}
          >
            {firstTag}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <p className="text-[11px] font-semibold uppercase tracking-widest mb-2" style={{ color: '#1a8cff' }}>
          {formattedDate} · {time}
        </p>

        <h3 className="text-base font-bold text-white mb-3 line-clamp-2 leading-snug group-hover:opacity-80 transition-opacity">
          {title}
        </h3>

        {location && (
          <div className="flex items-center gap-1.5 mb-4" style={{ color: '#8a8fa8' }}>
            <iconRegistry.mapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="text-xs line-clamp-1">{location}</span>
          </div>
        )}

        <div
          className="flex items-center justify-between pt-4"
          style={{ borderTop: '1px solid var(--color-border)' }}
        >
          <span className={cn("text-xs font-semibold", isSoldOut ? "text-[#f87171]" : "text-[#4ade80]")}>
            {isSoldOut ? "Sold Out" : spotsLeft === null ? "Open" : `${spotsLeft} spots left`}
          </span>
          <span
            className="inline-flex items-center gap-1.5 h-7 px-4 text-[10px] font-bold uppercase tracking-widest text-white transition-all group-hover:brightness-110"
            style={{ background: isSoldOut ? 'transparent' : '#1a8cff', border: isSoldOut ? '1px solid rgba(255,255,255,0.15)' : 'none', borderRadius: 1, color: isSoldOut ? '#8a8fa8' : '#fff' }}
          >
            {isSoldOut ? "Details" : "Book Now"}
            <iconRegistry.arrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export const EventCard = memo(EventCardComponent);
