"use client";

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import type { OrgEvent } from "./OrgEventCard";

type Props = {
  events: OrgEvent[];
  upcomingCount: number;
  memberCount: number;
};

export function OrgStats({ events, upcomingCount, memberCount }: Props) {
  const totalAttendees = events.reduce((acc, e) => {
    if (e.max_attendees != null) return acc + (e.max_attendees - e.remaining);
    return acc;
  }, 0);

  const stats = [
    { icon: iconRegistry.calendar, label: "Total Events", value: events.length },
    { icon: iconRegistry.trendingUp, label: "Upcoming", value: upcomingCount },
    { icon: iconRegistry.ticket, label: "Total Bookings", value: totalAttendees },
    { icon: iconRegistry.users, label: "Followers", value: memberCount },
  ];

  return (
    <div className="relative z-10 mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map(({ icon: Icon, label, value }) => (
        <div
          key={label}
          style={{ background: 'var(--color-surface-soft)', border: '1px solid var(--color-border)', borderRadius: 2 }}
          className="p-4"
        >
          <div className="flex items-center gap-2 text-[#8a8fa8] text-sm mb-1">
            <Icon className="w-4 h-4" />
            {label}
          </div>
          <p className="text-2xl font-bold text-white">{value}</p>
        </div>
      ))}
    </div>
  );
}
