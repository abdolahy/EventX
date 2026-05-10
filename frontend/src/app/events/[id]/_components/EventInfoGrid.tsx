"use client";

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import type { EventDetail } from "./types";

type Props = { event: EventDetail; rsvpCount: number };

const formatDate = (s: string) =>
  new Date(s).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
const formatTime = (s: string) =>
  new Date(s).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

function InfoRow({ icon, label, sub }: { icon: React.ReactNode; label: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-4 py-4 border-b border-[var(--color-border)] last:border-0">
      <div className="w-8 h-8 border border-[var(--color-border)] flex items-center justify-center shrink-0 text-[var(--color-accent)]">
        {icon}
      </div>
      <div>
        <p className="text-sm font-semibold text-[var(--color-text)]">{label}</p>
        {sub && <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export function EventInfoGrid({ event, rsvpCount }: Props) {
  const isFull = event.max_attendees ? rsvpCount >= event.max_attendees : false;
  const spotsLeft = event.max_attendees ? event.max_attendees - rsvpCount : null;

  return (
    <>
      {/* Info grid */}
      <div className="border border-[var(--color-border)] bg-[var(--color-surface)] mb-6 px-6">
        <InfoRow
          icon={<iconRegistry.calendar className="w-4 h-4" />}
          label={formatDate(event.event_date)}
          sub={`${formatTime(event.event_date)}${event.end_date ? ` – ${formatTime(event.end_date)}` : ""}`}
        />
        {event.location && (
          <InfoRow
            icon={<iconRegistry.mapPin className="w-4 h-4" />}
            label={event.location}
          />
        )}
        <InfoRow
          icon={<iconRegistry.users className="w-4 h-4" />}
          label={
            <>
              {rsvpCount} attending
              {event.max_attendees && (
                <span className="text-[var(--color-text-muted)] font-normal"> / {event.max_attendees}</span>
              )}
            </>
          }
          sub={
            spotsLeft !== null
              ? isFull
                ? "Event is full"
                : `${spotsLeft} spot${spotsLeft !== 1 ? "s" : ""} left`
              : undefined
          }
        />
        <InfoRow
          icon={event.is_private
            ? <iconRegistry.lock className="w-4 h-4" />
            : <iconRegistry.globe className="w-4 h-4" />}
          label={event.is_private ? "Private event" : "Public event"}
        />
      </div>

      {/* Capacity bar */}
      {spotsLeft !== null && event.max_attendees && (
        <div className="mb-6">
          <div className="flex justify-between text-[9px] uppercase tracking-widest text-[var(--color-text-muted)] mb-2">
            <span>Capacity</span>
            <span>{Math.round((rsvpCount / event.max_attendees) * 100)}%</span>
          </div>
          <div className="w-full h-[3px] bg-[var(--color-border)]">
            <div
              className="h-full transition-all duration-700"
              style={{
                width: `${Math.min((rsvpCount / event.max_attendees) * 100, 100)}%`,
                background: isFull ? "#f87171" : "linear-gradient(to right, #c9993a, #e07840)",
              }}
            />
          </div>
        </div>
      )}

      {/* Description */}
      {event.description && (
        <div className="mb-6 border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8">
          <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-[var(--color-accent)] mb-4">About</p>
          <p className="text-sm text-[var(--color-text-muted)] leading-relaxed whitespace-pre-wrap">
            {event.description}
          </p>
        </div>
      )}

      {/* Tags */}
      {event.tags && event.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {event.tags.map((tag) => (
            <span
              key={tag}
              className="text-[9px] font-bold uppercase tracking-widest px-3 py-1 border border-[var(--color-border)] text-[var(--color-text-muted)]"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </>
  );
}
