"use client";

// Past-events column on the org public profile. Displays up to 5
// historical events as read-only links.

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Calendar } from "lucide-react";
import type { BackendEvent } from "@/lib/api";

type Props = { events: BackendEvent[] };

export function PastEventsCard({ events }: Props) {
  const router = useRouter();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass-card rounded-3xl border border-white/10 p-6"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
          <Calendar className="w-5 h-5 text-white/60" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Past Events</h2>
          <p className="text-sm text-white/50">{events.length} events</p>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm text-white/50">No past events</p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.slice(0, 5).map((event) => (
            <div
              key={event.id}
              onClick={() => router.push(`/events/${event.id}`)}
              className="bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-colors cursor-pointer opacity-60"
            >
              <h3 className="text-sm font-medium text-white mb-1">{event.title}</h3>
              <p className="text-xs text-white/40">
                {new Date(event.startTime).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
