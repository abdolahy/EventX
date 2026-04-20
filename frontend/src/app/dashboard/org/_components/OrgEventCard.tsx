"use client";

// Event card used on the org owner dashboard.
//
// Two visual variants: "upcoming" shows full details with publish /
// cancel / delete actions, "past" renders a dimmed compact card.
// Delete is disabled for PUBLISHED events because the backend
// requires cancellation first (bookings + notifications need to be
// flushed) — in that case we surface the cancel action instead.

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Ticket, ArrowRight, Globe, CalendarX, Trash2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface OrgEvent {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  event_date: string;
  event_type: string;
  max_attendees: number | null;
  remaining: number;
  status?: string;
}

type Props = {
  event: OrgEvent;
  index: number;
  actionLoading: string | null;
  variant: "upcoming" | "past";
  onPublish: (id: string) => void;
  onCancel: (id: string, title: string) => void;
  onDelete: (id: string) => void;
};

export function OrgEventCard({ event, index, actionLoading, variant, onPublish, onCancel, onDelete }: Props) {
  const isLoading = actionLoading === event.id;

  if (variant === "past") {
    // Published past events still need to be cancelled before deletion so
    // bookings are unwound and attendees get notified.
    const canCancel = event.status === "PUBLISHED";
    return (
      <Link href={`/events/${event.id}`} prefetch={true}>
        <motion.div
          key={event.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className="group rounded-2xl bg-white/5 border border-white/5 p-5 hover:border-white/10 transition-all opacity-70 hover:opacity-100 cursor-pointer"
        >
        <div className="flex items-start justify-between mb-3">
          <div className="flex gap-2 items-center">
            <Badge variant="secondary" className="text-[10px] bg-white/10 text-white/60">
              {event.event_type}
            </Badge>
            {event.status === "CANCELLED" && (
              <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-[10px] font-bold">Cancelled</Badge>
            )}
          </div>
          <div className="flex gap-1">
            {canCancel && (
              <button
                onClick={(e) => { e.stopPropagation(); onCancel(event.id, event.title); }}
                disabled={isLoading}
                className="p-2 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/30 transition-colors"
                title="Cancel event (notifies attendees)"
              >
                <CalendarX className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(event.id); }}
              disabled={isLoading}
              className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              title="Delete event"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <h4 className="font-medium text-white/80 mb-2 line-clamp-1">{event.title}</h4>
        <div className="flex items-center gap-2 text-sm text-white/50">
          <Calendar className="w-4 h-4" />
          {new Date(event.event_date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
        </div>
        </motion.div>
      </Link>
    );
  }

  return (
    <Link href={`/events/${event.id}`} prefetch={true}>
      <motion.div
        key={event.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        className="group rounded-2xl glass-card border border-white/10 p-5 hover:border-[var(--color-accent)]/30 transition-all cursor-pointer"
      >
      <div className="flex items-start justify-between mb-3">
        <div className="flex gap-2">
          <Badge className={cn(
            "text-[10px] font-bold",
            event.event_type === "PUBLIC"
              ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
              : "bg-purple-500/20 text-purple-400 border-purple-500/30"
          )}>
            {event.event_type}
          </Badge>
          {event.status === "DRAFT" && (
            <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-[10px] font-bold">Draft</Badge>
          )}
          {event.status === "PUBLISHED" && (
            <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[10px] font-bold">Published</Badge>
          )}
          {event.status === "CANCELLED" && (
            <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-[10px] font-bold">Cancelled</Badge>
          )}
        </div>
        <div className="flex gap-1">
          {event.status === "DRAFT" && (
            <button
              onClick={(e) => { e.stopPropagation(); onPublish(event.id); }}
              disabled={isLoading}
              className="p-2 rounded-xl bg-gradient-to-br from-emerald-500/20 to-green-500/20 text-emerald-400 hover:from-emerald-500/30 hover:to-green-500/30 border border-emerald-500/30 transition-all"
              title="Publish event"
            >
              <Globe className="w-4 h-4" />
            </button>
          )}
          {event.status !== "CANCELLED" && (
            <button
              onClick={(e) => { e.stopPropagation(); onCancel(event.id, event.title); }}
              disabled={isLoading}
              className="p-2 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 text-amber-400 hover:from-amber-500/30 hover:to-orange-500/30 border border-amber-500/30 transition-all disabled:opacity-50"
              title="Cancel event (notifies attendees, cancels bookings)"
            >
              <CalendarX className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(event.id); }}
            disabled={isLoading}
            className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
            title="Delete event"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
      <h4 className="font-semibold text-white mb-2 line-clamp-1">{event.title}</h4>
      <p className="text-sm text-white/50 mb-4 line-clamp-2">{event.description || "No description"}</p>

      <div className="space-y-2 text-sm text-white/60">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[var(--color-accent)]" />
          {new Date(event.event_date).toLocaleDateString(undefined, {
            month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
          })}
        </div>
        {event.location && (
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[var(--color-accent)]" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <Ticket className="w-4 h-4 text-white/40" />
          <span className="text-white/60">
            {(event.max_attendees ?? 0) - event.remaining} / {event.max_attendees ?? "∞"}
          </span>
        </div>
        <div className="flex items-center gap-1 text-[var(--color-accent)] text-sm font-medium">
          View <ArrowRight className="w-4 h-4" />
        </div>
      </div>
      </motion.div>
    </Link>
  );
}
