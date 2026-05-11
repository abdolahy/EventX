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
      style={{ borderRadius: 2 }}
    >
      <div className="flex items-center gap-3 mb-4">
        <div
          className="h-10 w-10 flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, rgba(26,140,255,0.2), rgba(74,168,255,0.2))',
            borderRadius: 2,
          }}
        >
          <Icon className="w-5 h-5 text-[var(--color-accent)]" />
        </div>
        <div>
          <h3 className="font-semibold text-white">{title}</h3>
          <p className="text-xs" style={{ color: '#8a8fa8' }}>{subtitle}</p>
        </div>
      </div>

      {!props.loading && items.length === 0 ? (
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>{emptyMsg}</p>
      ) : (
        <div className="space-y-3">
          {isOrg
            ? (props as OrganizerProps).events.slice(0, 3).map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between p-3"
                  style={{
                    background: 'var(--color-surface-soft)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 2,
                  }}
                >
                  <div>
                    <p className="text-white font-medium text-sm">{e.title}</p>
                    <p className="text-xs" style={{ color: '#8a8fa8' }}>{new Date(e.startTime).toLocaleDateString()}</p>
                  </div>
                  <Badge
                    variant="outline"
                    className="font-medium"
                    style={{
                      borderRadius: 2,
                      border: e.status === "PUBLISHED"
                        ? '1px solid rgba(74,222,128,0.5)'
                        : '1px solid rgba(251,191,36,0.5)',
                      color: e.status === "PUBLISHED" ? '#4ade80' : '#fbbf24',
                    }}
                  >
                    {e.status}
                  </Badge>
                </div>
              ))
            : (props as AttendeeProps).bookings.slice(0, 3).map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between p-3"
                  style={{
                    background: 'var(--color-surface-soft)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 2,
                  }}
                >
                  <div>
                    <p className="text-white font-medium text-sm">Event ID: {b.eventId.slice(0, 8)}...</p>
                    <p className="text-xs" style={{ color: '#8a8fa8' }}>{new Date(b.createdAt).toLocaleDateString()}</p>
                  </div>
                  <Badge
                    variant="outline"
                    className="font-medium"
                    style={{
                      borderRadius: 2,
                      border: b.status === "CONFIRMED"
                        ? '1px solid rgba(74,222,128,0.5)'
                        : b.status === "PENDING"
                          ? '1px solid rgba(251,191,36,0.5)'
                          : '1px solid rgba(248,113,113,0.5)',
                      color: b.status === "CONFIRMED"
                        ? '#4ade80'
                        : b.status === "PENDING"
                          ? '#fbbf24'
                          : '#f87171',
                    }}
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
              className="w-full text-white"
              style={{
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: 2,
              }}
            >
              View all {items.length} {isOrg ? "events" : "bookings"}
            </Button>
          )}
        </div>
      )}
    </motion.div>
  );
}
