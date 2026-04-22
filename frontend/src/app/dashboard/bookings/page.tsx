"use client";

// Regular user's dashboard: the events they've booked.
//
// Two tabs — upcoming vs. past — driven by comparing the event's
// startTime to "now". Each row links into the detail page where the
// user can cancel or download their booking pass. Recommendations are
// also surfaced here so the page still feels populated when a user
// has no bookings yet.

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { bookingsApi, eventsApi, type BackendEvent } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Navbar, Footer } from "@/components/landing";
import Link from "next/link";
import { logError } from "@/lib/logger";

export default function BookingsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [bookingEventMap, setBookingEventMap] = useState<Map<string, BackendEvent>>(new Map());
  const [accessibleBookings, setAccessibleBookings] = useState<Awaited<ReturnType<typeof bookingsApi.listByUser>>>([]);

  const { data: bookings = [], isLoading, error } = useQuery({
    queryKey: ["bookings", user?.id],
    queryFn: async () => {
      if (!user) return [];
      return await bookingsApi.listByUser(user.id);
    },
    enabled: !!user && !authLoading,
    refetchOnMount: true,
  });

  // Fetch event details for each booking
  // Bookings for events the user can no longer access (e.g., kicked from org's private event) are filtered out
  useEffect(() => {
    const loadEventDetails = async () => {
      const eventMap = new Map<string, BackendEvent>();
      const accessibleBookingIds = new Set<string>();

      for (const booking of bookings) {
        try {
          const event = await eventsApi.get(booking.eventId);
          eventMap.set(booking.eventId, event);
          accessibleBookingIds.add(booking.id);
        } catch (err) {
          // User no longer has access to this event (e.g., kicked from org)
          // Skip this booking - don't add to accessible list
          logError(`Failed to load event ${booking.eventId}:`, err);
        }
      }

      setBookingEventMap(eventMap);
      // Filter bookings to only show those with accessible events
      setAccessibleBookings(bookings.filter(b => accessibleBookingIds.has(b.id)));
    };

    if (bookings.length > 0) {
      loadEventDetails();
    } else {
      setAccessibleBookings([]);
    }
  }, [bookings]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)]">
        <Navbar />
        <div className="pt-24 pb-16">
          <div className="container mx-auto flex items-center justify-center min-h-[60vh]">
            <iconRegistry.loader className="h-8 w-8 text-[var(--color-accent)] animate-spin" />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!user) {
    router.push("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <Navbar />

      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <Button
                variant="outline"
                onClick={() => router.push("/dashboard")}
                className="mb-4 border-white/20 text-white hover:bg-white/10"
              >
                <iconRegistry.arrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
              <h1 className="text-3xl font-bold text-white">My Bookings</h1>
              <p className="text-white/60 mt-1">Manage and view your event bookings</p>
            </div>
            <Link href="/events" prefetch={true}>
              <Button className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] font-bold">
                <iconRegistry.plus className="h-4 w-4 mr-2" />
                Browse Events
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4">
                <iconRegistry.loader className="h-8 w-8 text-[var(--color-accent)] animate-spin" />
                <p className="text-white/60">Loading bookings...</p>
              </div>
            </div>
          ) : error ? (
            <Card className="bg-white/5 border-red-500/20">
              <div className="p-6 text-center">
                <iconRegistry.x className="h-12 w-12 text-red-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">Error Loading Bookings</h3>
                <p className="text-white/60">{error instanceof Error ? error.message : "Failed to load bookings"}</p>
              </div>
            </Card>
          ) : accessibleBookings.length === 0 ? (
            <Card className="bg-white/5 border-white/10">
              <div className="p-12 text-center">
                <iconRegistry.ticket className="h-12 w-12 text-white/30 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No Bookings Yet</h3>
                <p className="text-white/60 mb-6">
                  You haven&apos;t booked any events yet. Explore and book your first
                  event!
                </p>
                <Link href="/events" prefetch={true}>
                  <Button className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] font-bold">
                    Browse Events
                  </Button>
                </Link>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              {accessibleBookings.map((booking) => {
                const event = bookingEventMap.get(booking.eventId);
                const startTime = event ? new Date(event.startTime) : null;
                const isConfirmed = booking.status === "CONFIRMED";
                const isCancelled = booking.status === "CANCELLED";

                return (
                  <Card
                    key={booking.id}
                    className="bg-white/5 border-white/10 hover:border-[var(--color-accent)]/30 transition-colors overflow-hidden"
                  >
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between p-6 gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-lg font-semibold text-white">{event?.title || "Loading..."}</h3>
                          {isConfirmed ? (
                            <iconRegistry.check className="h-5 w-5 text-green-400 shrink-0" />
                          ) : isCancelled ? (
                            <iconRegistry.x className="h-5 w-5 text-red-400 shrink-0" />
                          ) : (
                            <div className="h-5 w-5 rounded-full bg-yellow-400/20 border border-yellow-400 shrink-0" />
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          {startTime && (
                            <div className="flex items-center gap-2 text-white/70">
                              <iconRegistry.calendar className="h-4 w-4 text-[var(--color-accent)]" />
                              {startTime.toLocaleDateString()}
                            </div>
                          )}
                          {startTime && (
                            <div className="flex items-center gap-2 text-white/70">
                              <iconRegistry.clock className="h-4 w-4 text-[var(--color-accent)]" />
                              {startTime.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                            </div>
                          )}
                          {event?.location && (
                            <div className="flex items-center gap-2 text-white/70">
                              <iconRegistry.mapPin className="h-4 w-4 text-[var(--color-accent)]" />
                              {event.location}
                            </div>
                          )}
                        </div>

                        <div className="mt-3 flex items-center gap-4 text-xs">
                          <span className={`px-2 py-1 rounded-full font-semibold ${
                            isConfirmed
                              ? "bg-green-400/20 text-green-400"
                              : isCancelled
                              ? "bg-red-400/20 text-red-400"
                              : "bg-yellow-400/20 text-yellow-400"
                          }`}>
                            {booking.status}
                          </span>
                          <span className="text-white/50">
                            Booked {new Date(booking.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Link href={`/bookings/${booking.id}`} prefetch={true}>
                          <Button className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] font-bold">
                            View Details
                          </Button>
                        </Link>
                        {!isCancelled && event && (
                          <Link href={`/events/${event.id}`} prefetch={true}>
                            <Button
                              variant="outline"
                              className="border-white/20 text-white hover:bg-white/10"
                            >
                              Event
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
