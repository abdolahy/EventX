"use client";

import { Calendar, TrendingUp, Ticket, Users } from "lucide-react";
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
    { icon: Calendar, label: "Total Events", value: events.length },
    { icon: TrendingUp, label: "Upcoming", value: upcomingCount },
    { icon: Ticket, label: "Total Bookings", value: totalAttendees },
    { icon: Users, label: "Members", value: memberCount },
  ];

  return (
    <div className="relative z-10 mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map(({ icon: Icon, label, value }) => (
        <div key={label} className="rounded-2xl bg-white/5 border border-white/10 p-4">
          <div className="flex items-center gap-2 text-white/60 text-sm mb-1">
            <Icon className="w-4 h-4" />
            {label}
          </div>
          <p className="text-2xl font-bold text-white">{value}</p>
        </div>
      ))}
    </div>
  );
}
