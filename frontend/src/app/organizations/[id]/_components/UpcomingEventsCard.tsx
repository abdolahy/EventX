"use client";

// Upcoming-events column on the org public profile.
//
// Shows up to 5 upcoming events; each row links into the event. Super
// admins get an inline "Cancel" button so they can moderate without
// leaving the page.

import Link from "next/link";
import { motion } from "framer-motion";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Button } from "@/components/ui/button";
import type { BackendEvent } from "@/lib/api";

type Props = {
  events: BackendEvent[];
  isAdmin: boolean;
  cancellingEventId: string | null;
  onAdminCancel: (eventId: string, title: string) => void;
};

export function UpcomingEventsCard({
  events,
  isAdmin,
  cancellingEventId,
  onAdminCancel,
}: Props) {

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-[var(--color-surface)] border border-[var(--color-border)] p-6"
      style={{ borderRadius: 2 }}
    >
      <div className="flex items-center gap-3 mb-6">
        <div
          className="h-10 w-10 flex items-center justify-center"
          style={{ background: 'rgba(26,140,255,0.2)', borderRadius: 2 }}
        >
          <iconRegistry.calendar className="w-5 h-5 text-[var(--color-accent)]" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Upcoming Events</h2>
          <p className="text-sm" style={{ color: '#8a8fa8' }}>{events.length} events</p>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm" style={{ color: '#8a8fa8' }}>No upcoming events</p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.slice(0, 5).map((event) => {
            const cancelled = event.status === "CANCELLED";
            const canAdminCancel = isAdmin && !cancelled;
            return (
              <div
                key={event.id}
                className={`p-4 transition-colors ${cancelled ? "opacity-60" : ""}`}
                style={{
                  background: 'var(--color-surface-soft)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 2,
                }}
              >
                <Link href={`/events/${event.id}`} prefetch={true}>
                  <h3 className="text-sm font-medium text-white mb-1 flex items-center gap-2">
                    {event.title}
                    {cancelled && (
                      <span
                        className="text-[10px] uppercase tracking-wide px-1.5 py-0.5"
                        style={{
                          background: 'rgba(248,113,113,0.1)',
                          color: '#f87171',
                          border: '1px solid rgba(248,113,113,0.3)',
                          borderRadius: 2,
                        }}
                      >
                        Cancelled
                      </span>
                    )}
                  </h3>
                  <div className="flex items-center gap-3 text-xs" style={{ color: '#8a8fa8' }}>
                    <span className="flex items-center gap-1">
                      <iconRegistry.calendar className="w-3 h-3" />
                      {new Date(event.startTime).toLocaleDateString()}
                    </span>
                    {event.location && (
                      <span className="flex items-center gap-1">
                        <iconRegistry.mapPin className="w-3 h-3" />
                        {event.location}
                      </span>
                    )}
                  </div>
                </Link>
                {canAdminCancel && (
                  <div className="mt-3 flex items-center justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAdminCancel(event.id, event.title);
                      }}
                      disabled={cancellingEventId === event.id}
                      className="h-7 px-2 text-xs"
                      style={{
                        border: '1px solid rgba(248,113,113,0.4)',
                        color: '#f87171',
                        borderRadius: 2,
                      }}
                      title="Cancel as admin"
                    >
                      {cancellingEventId === event.id ? (
                        <iconRegistry.loader className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <iconRegistry.ban className="w-3.5 h-3.5 mr-1" />
                          Cancel
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
