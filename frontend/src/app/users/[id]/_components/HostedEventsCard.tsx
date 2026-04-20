"use client";

// Grid of events hosted by this organizer — clicking a card navigates
// to that event's public page.

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Calendar, MapPin } from "lucide-react";

export interface ProfileEvent {
  id: string;
  title: string;
  startTime: string;
  location: string | null;
  type: string;
}

type Props = { events: ProfileEvent[] };

export function HostedEventsCard({ events }: Props) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="glass-card rounded-3xl border border-white/10 p-6"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
          <Calendar className="w-5 h-5 text-[var(--color-accent)]" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Hosted Events</h2>
          <p className="text-sm text-white/50">{events.length} events</p>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-8">
          <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-8 h-8 text-white/30" />
          </div>
          <p className="text-white/50">No events published yet</p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {events.map((event) => (
            <div
              key={event.id}
              onClick={() => router.push(`/events/${event.id}`)}
              className="bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-colors cursor-pointer border border-white/5 hover:border-[var(--color-accent)]/30"
            >
              <h3 className="text-sm font-medium text-white mb-2 line-clamp-1">{event.title}</h3>
              <div className="flex items-center gap-3 text-xs text-white/50">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(event.startTime).toLocaleDateString()}
                </span>
                {event.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {event.location}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
