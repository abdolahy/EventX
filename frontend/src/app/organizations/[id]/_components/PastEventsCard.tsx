"use client";

// Past-events column on the org public profile. Displays up to 5
// historical events as read-only links.

import Link from "next/link";
import { motion } from "framer-motion";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import type { BackendEvent } from "@/lib/api";

type Props = { events: BackendEvent[] };

export function PastEventsCard({ events }: Props) {

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="bg-[var(--color-surface)] border border-[var(--color-border)] p-6"
      style={{ borderRadius: 2 }}
    >
      <div className="flex items-center gap-3 mb-6">
        <div
          className="h-10 w-10 flex items-center justify-center"
          style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 2 }}
        >
          <iconRegistry.calendar className="w-5 h-5" style={{ color: '#8a8fa8' }} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Past Events</h2>
          <p className="text-sm" style={{ color: '#8a8fa8' }}>{events.length} events</p>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm" style={{ color: '#8a8fa8' }}>No past events</p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.slice(0, 5).map((event) => (
            <Link
              key={event.id}
              href={`/events/${event.id}`}
              prefetch={true}
              className="p-4 block opacity-60 transition-colors"
              style={{
                background: 'var(--color-surface-soft)',
                border: '1px solid var(--color-border)',
                borderRadius: 2,
              }}
            >
              <h3 className="text-sm font-medium text-white mb-1">{event.title}</h3>
              <p className="text-xs" style={{ color: '#8a8fa8' }}>
                {new Date(event.startTime).toLocaleDateString()}
              </p>
            </Link>
          ))}
        </div>
      )}
    </motion.div>
  );
}
