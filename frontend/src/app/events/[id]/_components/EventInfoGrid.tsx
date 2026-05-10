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
      <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center shrink-0 text-purple-400">
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-400">{label}</p>
        <p className="text-md font-semibold text-white">{value}</p>
      </div>
    </div>
  );
}

export function EventInfoGrid({ event, rsvpCount }: Props) {
  return (
    <div className="bg-gray-800/50 rounded-lg p-6">
      <h2 className="text-2xl font-bold text-white mb-6">About this event</h2>
      {event.description && (
        <p className="text-gray-300 leading-relaxed whitespace-pre-wrap mb-6">
          {event.description}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
        <InfoRow
          icon={<iconRegistry.calendar className="w-5 h-5" />}
          label="Date and Time"
          value={`${formatDate(event.event_date)} at ${formatTime(event.event_date)}`}
        />
        {event.location && (
          <InfoRow
            icon={<iconRegistry.mapPin className="w-5 h-5" />}
            label="Location"
            value={event.location}
          />
        )}
        <InfoRow
          icon={<iconRegistry.users className="w-5 h-5" />}
          label="Attendees"
          value={`${rsvpCount} attending`}
        />
        <InfoRow
          icon={event.is_private ? <iconRegistry.lock className="w-5 h-5" /> : <iconRegistry.globe className="w-5 h-5" />}
          label="Visibility"
          value={event.is_private ? "Private event" : "Public event"}
        />
      </div>

      {event.tags && event.tags.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-white mb-3">Tags</h3>
          <div className="flex flex-wrap gap-2">
            {event.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 text-sm font-semibold rounded-full bg-purple-600/20 text-purple-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
