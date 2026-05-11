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
    <div className="flex items-start gap-3 py-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
      <div
        className="w-9 h-9 flex items-center justify-center shrink-0 mt-0.5"
        style={{ background: 'rgba(26,140,255,0.1)', border: '1px solid rgba(26,140,255,0.15)', borderRadius: 2, color: '#1a8cff' }}
      >
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest mb-0.5" style={{ color: '#8a8fa8' }}>{label}</p>
        <p className="text-sm font-semibold text-white leading-snug">{value}</p>
      </div>
    </div>
  );
}

export function EventInfoGrid({ event, rsvpCount }: Props) {
  return (
    <div>
      {/* Description */}
      {event.description && (
        <div
          className="p-6 mb-6"
          style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 2 }}
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] mb-4" style={{ color: '#1a8cff' }}>About</p>
          <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: '#8a8fa8' }}>
            {event.description}
          </p>
        </div>
      )}

      {/* Tags */}
      {event.tags && event.tags.length > 0 && (
        <div
          className="p-6"
          style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 2 }}
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] mb-4" style={{ color: '#1a8cff' }}>Tags</p>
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

      {/* Mobile-only: event details (hidden on lg, shown in sidebar on desktop) */}
      <div
        className="mt-6 lg:hidden"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 2 }}
      >
        <div className="px-6 pt-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] mb-2" style={{ color: '#1a8cff' }}>Details</p>
        </div>
        <div className="px-6 pb-2">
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
          <div className="py-4">
            <InfoRow
              icon={event.is_private ? <iconRegistry.lock className="w-4 h-4" /> : <iconRegistry.globe className="w-4 h-4" />}
              label="Visibility"
              value={event.is_private ? "Private event" : "Public event"}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* Sidebar version — used on desktop lg+ */
export function EventDetailsSidebar({ event, rsvpCount }: Props) {
  return (
    <div
      className="p-6"
      style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 2 }}
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.3em] mb-2" style={{ color: '#1a8cff' }}>Details</p>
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
      <div className="pt-0">
        <InfoRow
          icon={event.is_private ? <iconRegistry.lock className="w-4 h-4" /> : <iconRegistry.globe className="w-4 h-4" />}
          label="Visibility"
          value={event.is_private ? "Private event" : "Public event"}
        />
      </div>
    </div>
  );
}
