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
    <div className="bg-gray-800/50 rounded-lg p-6 sticky top-24">
      {isBooked ? (
        <div className="text-center">
          <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <iconRegistry.check className="w-8 h-8 text-green-400" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">You're Booked!</h3>
          <p className="text-gray-400 mb-4">Your spot is confirmed. We'll see you there.</p>
          <Button variant="outline" className="w-full border-red-500/50 text-red-400 hover:bg-red-500/10" onClick={onCancel} disabled={actionLoading}>
            {actionLoading ? <iconRegistry.loader className="w-4 h-4 animate-spin" /> : "Cancel Booking"}
          </Button>
        </div>
      ) : (
        <div className="text-center">
          <h3 className="text-xl font-bold text-white mb-2">{isFull ? "Event Full" : "Reserve Your Spot"}</h3>
          <p className="text-gray-400 mb-4">
            {isFull ? "This event has reached maximum capacity." : "Book your ticket now to secure your spot."}
          </p>
          <Button className="w-full bg-purple-600 hover:bg-purple-700" onClick={onBook} disabled={actionLoading || isFull}>
            {actionLoading ? (
              <iconRegistry.loader className="w-5 h-5 animate-spin" />
            ) : isFull ? (
              "Sold Out"
            ) : (
              "Book Now"
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
