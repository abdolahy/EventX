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
  const formattedDate = start.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const time = start.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });

  const spotsLeft = remainingCapacity ?? capacity ?? null;
  const isSoldOut = spotsLeft === 0;

  return (
    <Link
      href={`/events/${id}`}
      prefetch
      className="group block rounded-lg overflow-hidden bg-gray-800 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
    >

      <div className="relative h-48">
        <Image
          src={background}
          alt={title}
          fill
          sizes="(min-width: 1024px) 24rem, (min-width: 768px) 50vw, 100vw"
          unoptimized
          className="w-full h-full object-cover"
        />
        {featured && (
           <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold bg-purple-600 text-white">
             Featured
           </span>
        )}
      </div>

      <div className="p-4">
        <p className="text-sm text-purple-400 mb-1">{formattedDate} at {time}</p>

        <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-purple-400 transition-colors">
          {title}
        </h3>

        {location && (
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
            <iconRegistry.mapPin className="h-4 w-4 shrink-0" />
            <span className="line-clamp-1">{location}</span>
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-gray-700">
          <div className={cn(
            "text-sm font-semibold",
            isSoldOut ? "text-red-500" : "text-green-400"
          )}>
            {isSoldOut
              ? "Sold Out"
              : spotsLeft === null
              ? "Open"
              : `${spotsLeft} spots left`}
          </div>
          <span className="inline-flex items-center gap-1.5 h-8 px-4 rounded-full text-xs font-bold bg-purple-600 text-white transition-all duration-300 group-hover:bg-purple-700">
            {isSoldOut ? "View Details" : "Book Now"}
            <iconRegistry.arrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export const EventCard = memo(EventCardComponent);
