"use client";

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import type { EventDetail } from "./types";

type Props = { event: EventDetail; rsvpCount: number };

const formatDate = (s: string) =>
  new Date(s).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
const formatTime = (s: string) =>
  new Date(s).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-4">
      <div
        className="w-10 h-10 flex items-center justify-center shrink-0"
        style={{ background: 'rgba(26,140,255,0.1)', border: '1px solid rgba(26,140,255,0.2)', borderRadius: 2, color: '#1a8cff' }}
      >
        {icon}
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest mb-0.5" style={{ color: '#8a8fa8' }}>{label}</p>
        <p className="text-sm font-semibold text-white">{value}</p>
      </div>
    </div>
  );
}

export function EventInfoGrid({ event, rsvpCount }: Props) {
  return (
    <div
      className="p-6 mb-6"
      style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 2 }}
    >
      <h2 className="text-xl font-bold text-white mb-6">About this event</h2>
      {event.description && (
        <p className="text-sm leading-relaxed whitespace-pre-wrap mb-8" style={{ color: '#8a8fa8' }}>
          {event.description}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
        <InfoRow
          icon={<iconRegistry.calendar className="w-4 h-4" />}
          label="Date & Time"
          value={`${formatDate(event.event_date)} at ${formatTime(event.event_date)}`}
        />
        {event.location && (
          <InfoRow
            icon={<iconRegistry.mapPin className="w-4 h-4" />}
            label="Location"
            value={event.location}
          />
        )}
        <InfoRow
          icon={<iconRegistry.users className="w-4 h-4" />}
          label="Attendees"
          value={`${rsvpCount} attending`}
        />
        <InfoRow
          icon={event.is_private ? <iconRegistry.lock className="w-4 h-4" /> : <iconRegistry.globe className="w-4 h-4" />}
          label="Visibility"
          value={event.is_private ? "Private event" : "Public event"}
        />
      </div>

      {event.tags && event.tags.length > 0 && (
        <div className="pt-6" style={{ borderTop: '1px solid var(--color-border)' }}>
          <h3 className="text-[11px] font-bold uppercase tracking-[0.3em] mb-3" style={{ color: '#1a8cff' }}>Tags</h3>
          <div className="flex flex-wrap gap-2">
            {event.tags.map((tag) => (
              <span
                key={tag}
                className="h-6 px-3 flex items-center text-[10px] font-bold uppercase tracking-widest"
                style={{ background: 'rgba(26,140,255,0.1)', border: '1px solid rgba(26,140,255,0.2)', color: '#4aa8ff', borderRadius: 1 }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
