"use client";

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
    <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8 mb-8">
      {isBooked ? (
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border border-emerald-500/30 flex items-center justify-center">
              <iconRegistry.check className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm font-bold text-emerald-400 uppercase tracking-wide">Booked</p>
              <p className="text-xs text-[var(--color-text-muted)]">You have a spot reserved</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onCancel} disabled={actionLoading}>
            {actionLoading ? <iconRegistry.loader className="w-4 h-4 animate-spin" /> : "Withdraw"}
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-[var(--color-accent)] mb-1">
              {isFull ? "Event Full" : "Reserve Your Spot"}
            </p>
            <p className="text-xs text-[var(--color-text-muted)]">
              {isFull
                ? "This event has reached maximum capacity."
                : "Secure your place at this event with one click."}
            </p>
          </div>
          <button
            onClick={onBook}
            disabled={actionLoading || isFull}
            className="w-full h-12 text-[11px] font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110"
            style={{ background: "linear-gradient(135deg,#c9993a,#e07840)", color: "var(--color-accent-contrast)" }}
          >
            {actionLoading ? (
              <iconRegistry.loader className="w-5 h-5 animate-spin" />
            ) : isFull ? (
              "Sold Out"
            ) : (
              <>
                <iconRegistry.userPlus className="w-4 h-4" />
                Book Now
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
