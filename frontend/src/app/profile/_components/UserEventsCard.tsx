"use client";

// Sidebar card showing the user's recent events:
//   - organizers: events they host
//   - regular users: bookings they've made

import { useProgressRouter } from "@/hooks/useProgressRouter";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { BackendBooking, BackendEvent } from "@/lib/api";

type OrganizerProps = {
  variant: "organizer";
  loading: boolean;
  events: BackendEvent[];
};

type AttendeeProps = {
  variant: "attendee";
  loading: boolean;
  bookings: BackendBooking[];
};

type Props = OrganizerProps | AttendeeProps;

export function UserEventsCard(props: Props) {
  const router = useProgressRouter();
  const isOrg = props.variant === "organizer";

  const items = isOrg ? props.events : props.bookings;
  const Icon = isOrg ? iconRegistry.building : iconRegistry.ticket;
  const title = isOrg ? "Hosted Events" : "Attended Events";
  const subtitle = props.loading
    ? "Loading..."
    : isOrg
      ? `${(props as OrganizerProps).events.length} events created`
      : `${(props as AttendeeProps).bookings.length} bookings`;
  const emptyMsg = isOrg
    ? "No events created yet. Go to your dashboard to create your first event!"
    : "No events attended yet. Browse events to start booking!";
  const viewMoreHref = isOrg ? "/dashboard/org" : "/dashboard/bookings";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="mt-6 border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center">
          <Icon className="w-5 h-5 text-[var(--color-accent)]" />
        </div>
        <div>
          <h3 className="font-semibold text-white">{title}</h3>
          <p className="text-xs text-white/50">{subtitle}</p>
        </div>
      </div>

      {!props.loading && items.length === 0 ? (
        <p className="text-white/40 text-sm">{emptyMsg}</p>
      ) : (
        <div className="space-y-3">
          {isOrg
            ? (props as OrganizerProps).events.slice(0, 3).map((e) => (
                <div key={e.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                  <div>
                    <p className="text-white font-medium text-sm">{e.title}</p>
                    <p className="text-white/40 text-xs">{new Date(e.startTime).toLocaleDateString()}</p>
                  </div>
                  <Badge
                    variant="outline"
                    className={e.status === "PUBLISHED" ? "border-emerald-500/50 text-emerald-400" : "border-amber-500/50 text-amber-400"}
                  >
                    {e.status}
                  </Badge>
                </div>
              ))
            : (props as AttendeeProps).bookings.slice(0, 3).map((b) => (
                <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                  <div>
                    <p className="text-white font-medium text-sm">Event ID: {b.eventId.slice(0, 8)}...</p>
                    <p className="text-white/40 text-xs">{new Date(b.createdAt).toLocaleDateString()}</p>
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      b.status === "CONFIRMED"
                        ? "border-emerald-500/50 text-emerald-400"
                        : b.status === "PENDING"
                          ? "border-amber-500/50 text-amber-400"
                          : "border-red-500/50 text-red-400"
                    }
                  >
                    {b.status}
                  </Badge>
                </div>
              ))}

          {items.length > 3 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(viewMoreHref)}
              className="w-full border-white/20 text-white hover:bg-white/10"
            >
              View all {items.length} {isOrg ? "events" : "bookings"}
            </Button>
          )}
        </div>
      )}
    </motion.div>
  );
}
