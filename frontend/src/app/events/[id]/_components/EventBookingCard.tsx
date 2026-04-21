"use client";

// Book / Withdraw card. Shown below the event info grid.
// Parent owns the booking state; this component is pure presentational.

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Button } from "@/components/ui/button";

type Props = {
  isBooked: boolean;
  isFull: boolean;
  actionLoading: boolean;
  onBook: () => void;
  onCancel: () => void;
};

export function EventBookingCard({ isBooked, isFull, actionLoading, onBook, onCancel }: Props) {
  return (
    <div className="rounded-3xl glass-card border border-white/10 p-6 sm:p-8 mb-10">
      {isBooked ? (
        <div className="flex items-center justify-between flex-wrap gap-3">
          <span className="flex items-center gap-2 text-sm font-semibold text-emerald-400">
            <iconRegistry.check className="w-5 h-5" /> You&apos;re booked
          </span>
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={actionLoading}
            className="border-white/20 text-white hover:bg-white/10 rounded-full"
          >
            {actionLoading ? <iconRegistry.loader className="w-4 h-4 animate-spin" /> : "Withdraw"}
          </Button>
        </div>
      ) : (
        <Button
          size="lg"
          onClick={onBook}
          disabled={actionLoading || isFull}
          className="w-full bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold rounded-full py-6 text-lg"
        >
          {actionLoading ? (
            <iconRegistry.loader className="w-5 h-5 animate-spin" />
          ) : isFull ? (
            "Event Full"
          ) : (
            <>
              <iconRegistry.userPlus className="w-5 h-5 mr-2" /> Book Now
            </>
          )}
        </Button>
      )}
    </div>
  );
}
