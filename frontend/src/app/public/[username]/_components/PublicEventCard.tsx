"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type Event = {
  id: string;
  title: string;
  startTime: string;
  location: string;
  imageUrl: string | null;
  status: string;
  capacity: number;
  _count: { bookings: number };
};

const statusClass = (status: string) =>
  status === "PUBLISHED"
    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
    : status === "COMPLETED"
      ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
      : "bg-gray-500/20 text-gray-400 border-gray-500/30";

export function PublicEventCard({ event }: { event: Event }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden hover:border-[var(--color-accent)]/30 transition-colors group"
    >
      {event.imageUrl && (
        <div className="relative h-40 bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 overflow-hidden">
          <Image
            src={event.imageUrl}
            alt={event.title}
            fill
            unoptimized
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-3 right-3">
            <Badge className={statusClass(event.status)}>{event.status}</Badge>
          </div>
        </div>
      )}

      <div className="p-4">
        <h3 className="font-semibold text-white mb-2 line-clamp-2">{event.title}</h3>

        <div className="space-y-2 mb-4 text-sm text-white/70">
          <div className="flex items-start gap-2">
            <iconRegistry.clock className="w-4 h-4 text-[var(--color-accent)] flex-shrink-0 mt-0.5" />
            <span>
              {new Date(event.startTime).toLocaleDateString()},{" "}
              {new Date(event.startTime).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>

          <div className="flex items-start gap-2">
            <iconRegistry.mapPin className="w-4 h-4 text-[var(--color-accent-strong)] flex-shrink-0 mt-0.5" />
            <span className="line-clamp-1">{event.location}</span>
          </div>

          <div className="flex items-center gap-2">
            <iconRegistry.users className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>
              {event._count.bookings} / {event.capacity} attending
            </span>
          </div>
        </div>

        <Link href={`/events/${event.id}`} prefetch={true}>
          <Button className="w-full bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-semibold h-10">
            View Event
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}
