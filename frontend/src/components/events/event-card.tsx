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
  const day = start.toLocaleDateString("en-US", { day: "2-digit" });
  const month = start.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
  const year = start.getFullYear();
  const time = start.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  const spotsLeft = remainingCapacity ?? capacity ?? null;
  const isSoldOut = spotsLeft === 0;
  const organizerName = organizer
    ? `${organizer.firstName || ""} ${organizer.lastName || ""}`.trim()
    : "Organizer";

  return (
    <Link
      href={`/events/${id}`}
      prefetch
      className={cn(
        "group relative block rounded-2xl overflow-hidden transition-all duration-500",
        "border border-[var(--color-border)] bg-[var(--color-surface)]",
        "hover:border-[var(--color-accent)]/40 hover:shadow-[0_24px_64px_rgba(0,0,0,0.5),0_0_0_1px_rgba(201,153,58,0.1)]",
        "hover:-translate-y-1",
        featured && "border-[var(--color-accent)]/30 shadow-[0_0_30px_rgba(201,153,58,0.1)]"
      )}
    >
      {/* Image */}
      <div className="relative h-52 overflow-hidden">
        <Image
          src={background}
          alt={title}
          fill
          sizes="(min-width: 1024px) 24rem, (min-width: 768px) 50vw, 100vw"
          unoptimized
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)] via-[var(--color-surface)]/20 to-transparent" />

        {/* Date badge — top left */}
        <div className="absolute top-4 left-4 flex flex-col items-center justify-center rounded-xl bg-[var(--color-bg)]/80 backdrop-blur-md border border-[var(--color-border)] px-3 py-2 min-w-[52px] text-center">
          <span className="text-xl font-bold text-[var(--color-text)] leading-none">{day}</span>
          <span className="text-[10px] font-semibold text-[var(--color-accent)] uppercase tracking-wider mt-0.5">{month}</span>
          <span className="text-[9px] text-[var(--color-text-muted)] mt-0.5">{year}</span>
        </div>

        {/* Type pill — top right */}
        <div className="absolute top-4 right-4 flex items-center gap-1.5">
          {featured && (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold backdrop-blur-sm border border-[var(--color-accent)]/40 text-[var(--color-accent)]"
              style={{ background: "rgba(201,153,58,0.15)" }}>
              Featured
            </span>
          )}
          <span className={cn(
            "px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-sm",
            locationType === "ONLINE"
              ? "bg-[var(--color-info)]/20 text-[var(--color-info)] border border-[var(--color-info)]/30"
              : "bg-white/10 text-white/80 border border-white/20"
          )}>
            {locationType === "ONLINE" ? "Online" : "In Person"}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Title */}
        <h3
          className="text-lg font-bold text-[var(--color-text)] mb-2 line-clamp-2 group-hover:text-[var(--color-accent)] transition-colors duration-300"
          style={{ fontFamily: "var(--font-page), sans-serif" }}
        >
          {title}
        </h3>

        {/* Location & time row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-4">
          {location && (
            <div className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
              <iconRegistry.mapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-1" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>{location}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
            <iconRegistry.clock className="h-3.5 w-3.5 shrink-0" />
            <span>{time}</span>
          </div>
        </div>

        {/* Organizer */}
        <div className="flex items-center gap-2 mb-5">
          <div
            className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
            style={{
              background: "linear-gradient(135deg, #c9993a, #e07840)",
              color: "var(--color-accent-contrast)",
            }}
          >
            {organizerName.charAt(0).toUpperCase() || "O"}
          </div>
          <span className="text-xs text-[var(--color-text-muted)] truncate" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
            {organizerName}
          </span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-[var(--color-border)]">
          <div className={cn(
            "flex items-center gap-1.5 text-xs font-medium",
            isSoldOut ? "text-[var(--color-danger)]" : "text-[var(--color-text-muted)]"
          )}>
            <iconRegistry.users className="h-3.5 w-3.5" />
            <span>
              {isSoldOut
                ? "Sold out"
                : spotsLeft === null
                ? "Unlimited seats"
                : `${spotsLeft} spots left`}
            </span>
          </div>
          <span
            className="inline-flex items-center gap-1.5 h-8 px-4 rounded-full text-xs font-bold transition-all duration-300"
            style={{
              background: "linear-gradient(135deg, #c9993a, #e07840)",
              color: "var(--color-accent-contrast)",
            }}
          >
            {isSoldOut ? "Waitlist" : "Book"}
            <svg className="w-3 h-3 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}

export const EventCard = memo(EventCardComponent);
