"use client";

// Upcoming-events column on the org public profile.
//
// Shows up to 5 upcoming events; each row links into the event. Super
// admins get an inline "Cancel" button so they can moderate without
// leaving the page.

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Calendar, MapPin, Ban, Loader2 } from "lucide-react";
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
          <h2 className="text-xl font-bold text-white">Upcoming Events</h2>
          <p className="text-sm text-white/50">{events.length} events</p>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm text-white/50">No upcoming events</p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.slice(0, 5).map((event) => {
            const cancelled = event.status === "CANCELLED";
            const canAdminCancel = isAdmin && !cancelled;
            return (
              <div
                key={event.id}
                className={`bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-colors ${cancelled ? "opacity-60" : ""}`}
              >
                <div
                  onClick={() => router.push(`/events/${event.id}`)}
                  className="cursor-pointer"
                >
                  <h3 className="text-sm font-medium text-white mb-1 flex items-center gap-2">
                    {event.title}
                    {cancelled && (
                      <span className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/30">
                        Cancelled
                      </span>
                    )}
                  </h3>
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
                      className="h-7 px-2 text-xs border-rose-500/40 text-rose-200 hover:bg-rose-500/10"
                      title="Cancel as admin"
                    >
                      {cancellingEventId === event.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          <Ban className="w-3.5 h-3.5 mr-1" />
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
