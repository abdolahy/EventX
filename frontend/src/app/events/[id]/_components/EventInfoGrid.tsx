"use client";

// The date/location/capacity/privacy info card + capacity progress bar +
// description + tag chips. All purely presentational.

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import type { EventDetail } from "./types";

type Props = {
  event: EventDetail;
  rsvpCount: number;
};

const formatDate = (s: string) =>
  new Date(s).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

const formatTime = (s: string) =>
  new Date(s).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export function EventInfoGrid({ event, rsvpCount }: Props) {
  const isFull = event.max_attendees ? rsvpCount >= event.max_attendees : false;
  const spotsLeft = event.max_attendees ? event.max_attendees - rsvpCount : null;

  return (
    <>
      <div className="rounded-3xl glass-card border border-white/10 p-6 sm:p-8 mb-6">
        <div className="grid sm:grid-cols-2 gap-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/20 flex items-center justify-center shrink-0">
              <iconRegistry.calendar className="w-5 h-5 text-[var(--color-accent)]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{formatDate(event.event_date)}</p>
              <p className="text-xs text-white/60">
                {formatTime(event.event_date)}
                {event.end_date ? ` – ${formatTime(event.end_date)}` : ""}
              </p>
            </div>
          </div>
          {event.location && (
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--color-accent-strong)]/10 border border-[var(--color-accent-strong)]/20 flex items-center justify-center shrink-0">
                <iconRegistry.mapPin className="w-5 h-5 text-[var(--color-accent-strong)]" />
              </div>
              <p className="text-sm font-semibold text-white mt-1.5">{event.location}</p>
            </div>
          )}
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/20 flex items-center justify-center shrink-0">
              <iconRegistry.users className="w-5 h-5 text-[var(--color-accent)]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                {rsvpCount} attending
                {event.max_attendees && (
                  <span className="text-white/50 font-normal"> / {event.max_attendees}</span>
                )}
              </p>
              {spotsLeft !== null && (
                <p className={`text-xs ${isFull ? "text-red-400" : "text-white/60"}`}>
                  {isFull ? "Event is full" : `${spotsLeft} spot${spotsLeft !== 1 ? "s" : ""} left`}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--color-accent-strong)]/10 border border-[var(--color-accent-strong)]/20 flex items-center justify-center shrink-0">
              {event.is_private ? (
                <iconRegistry.lock className="w-5 h-5 text-[var(--color-accent-strong)]" />
              ) : (
                <iconRegistry.globe className="w-5 h-5 text-[var(--color-accent-strong)]" />
              )}
            </div>
            <p className="text-sm font-semibold text-white mt-1.5">
              {event.is_private ? "Private event" : "Public event"}
            </p>
          </div>
        </div>
      </div>

      {spotsLeft !== null && (
        <div className="mb-8">
          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/10">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                isFull ? "bg-red-500" : "bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)]"
              }`}
              style={{
                width: `${Math.min((rsvpCount / event.max_attendees!) * 100, 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      {event.description && (
        <div className="mb-8 rounded-3xl glass-card border border-white/10 p-6 sm:p-8">
          <h3 className="text-lg font-bold text-white mb-3">About this event</h3>
          <p className="text-sm text-white/70 leading-relaxed whitespace-pre-wrap">
            {event.description}
          </p>
        </div>
      )}

      {event.tags && event.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-8">
          {event.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs font-semibold px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/80"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </>
  );
}
