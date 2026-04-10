"use client";

import { Button } from "@/components/ui/button";

type DashEvent = {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  event_date: string;
  event_type: string;
  tags: string[];
  max_attendees: number | null;
  remaining: number;
  organizer_name: string;
  is_from_my_org?: boolean;
};

type BookingInfo = {
  status: string;
  bookingId: string;
};

type DashboardEventCardProps = {
  event: DashEvent;
  index: number;
  booking?: BookingInfo;
  actionLoading: string | null;
  onApply: (eventId: string) => void | Promise<void>;
  onWithdraw: (eventId: string) => void | Promise<void>;
};

export function DashboardEventCard({
  event,
  index,
  booking,
  actionLoading,
  onApply,
  onWithdraw,
}: DashboardEventCardProps) {
  const isBusy = actionLoading === event.id;
  const isBooked = Boolean(booking);

  return (
    <article className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <p className="text-xs text-muted-foreground">Placeholder Card #{index + 1}</p>
      <h3 className="mt-1 text-base font-semibold">{event.title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        {event.description ?? "Event details will appear here after you seed more data."}
      </p>
      <p className="mt-2 text-xs text-muted-foreground">
        {event.location || "Location TBD"} • {new Date(event.event_date).toLocaleString()}
      </p>

      <div className="mt-4 flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">{event.organizer_name}</p>
        {isBooked ? (
          <Button
            variant="outline"
            size="sm"
            disabled={isBusy}
            onClick={() => {
              void onWithdraw(event.id);
            }}
          >
            {isBusy ? "Updating..." : "Withdraw"}
          </Button>
        ) : (
          <Button
            size="sm"
            disabled={isBusy}
            onClick={() => {
              void onApply(event.id);
            }}
          >
            {isBusy ? "Applying..." : "Apply"}
          </Button>
        )}
      </div>
    </article>
  );
}
