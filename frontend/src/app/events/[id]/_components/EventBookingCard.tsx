"use client";

import { iconRegistry } from "@/design-system/icons/iconRegistry";

type Props = {
  isBooked: boolean;
  isFull: boolean;
  actionLoading: boolean;
  onBook: () => void;
  onCancel: () => void;
};

export function EventBookingCard({ isBooked, isFull, actionLoading, onBook, onCancel }: Props) {
  return (
    <div
      className="p-6 sticky top-24"
      style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 2 }}
    >
      {isBooked ? (
        <div className="text-center">
          <div
            className="w-14 h-14 flex items-center justify-center mx-auto mb-4"
            style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.3)', borderRadius: 2 }}
          >
            <iconRegistry.check className="w-6 h-6" style={{ color: '#4ade80' }} />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">You're Booked!</h3>
          <p className="text-sm mb-6" style={{ color: '#8a8fa8' }}>Your spot is confirmed. We'll see you there.</p>
          <button
            onClick={onCancel}
            disabled={actionLoading}
            className="w-full h-10 text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50"
            style={{ border: '1px solid rgba(248,113,113,0.4)', borderRadius: 2, color: '#f87171', background: 'transparent' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(248,113,113,0.08)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            {actionLoading ? <iconRegistry.loader className="w-4 h-4 animate-spin mx-auto" /> : "Cancel Booking"}
          </button>
        </div>
      ) : (
        <div className="text-center">
          <h3 className="text-lg font-bold text-white mb-2">{isFull ? "Event Full" : "Reserve Your Spot"}</h3>
          <p className="text-sm mb-6" style={{ color: '#8a8fa8' }}>
            {isFull ? "This event has reached maximum capacity." : "Book your ticket now to secure your spot."}
          </p>
          <button
            onClick={onBook}
            disabled={actionLoading || isFull}
            className="w-full h-10 text-[10px] font-bold uppercase tracking-widest text-white transition-all cursor-pointer disabled:opacity-50 hover:brightness-110"
            style={{ background: isFull ? 'var(--color-surface-soft)' : '#1a8cff', borderRadius: 2, color: isFull ? '#8a8fa8' : '#fff' }}
          >
            {actionLoading ? (
              <iconRegistry.loader className="w-5 h-5 animate-spin mx-auto" />
            ) : isFull ? (
              "Sold Out"
            ) : (
              "Book Now"
            )}
          </button>
        </div>
      )}
    </div>
  );
}
