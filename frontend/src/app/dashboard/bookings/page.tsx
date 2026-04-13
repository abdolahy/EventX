"use client";

import { useEffect, useState } from "react";
import { bookingsApi, eventsApi, type BackendBooking, type BackendEvent } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Calendar, MapPin, Clock, X, CheckCircle, XCircle, Ticket } from "lucide-react";
import { Navbar } from "@/components/landing";
import { motion } from "framer-motion";

interface BookingWithEvent extends BackendBooking {
  event?: BackendEvent;
}

/**
 * My Bookings Page
 * Shows all user's event bookings (pending, confirmed, cancelled)
 */
export default function MyBookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<BookingWithEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "upcoming" | "past">("upcoming");

  useEffect(() => {
    let cancelled = false;

    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }

    const loadBookings = async () => {
      setLoading(true);
      try {
        const userBookings = await bookingsApi.listByUser(user.id);
        
        // Fetch event details for each booking
        const bookingsWithEvents = await Promise.all(
          userBookings.map(async (booking) => {
            try {
              const event = await eventsApi.get(booking.eventId);
              return { ...booking, event };
            } catch {
              return booking;
            }
          })
        );

        if (!cancelled) {
          setBookings(bookingsWithEvents);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          toast.error(err instanceof Error ? err.message : "Failed to load bookings");
          setBookings([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadBookings();

    return () => {
      cancelled = true;
    };
  }, [user, authLoading, router]);

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;

    setActionLoading(bookingId);
    try {
      await bookingsApi.cancel(bookingId);
      toast.success("Booking cancelled");
      setBookings((prev) => 
        prev.map((b) => 
          b.id === bookingId ? { ...b, status: "CANCELLED" } : b
        )
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to cancel booking");
    } finally {
      setActionLoading(null);
    }
  };

  // Filter bookings
  const filteredBookings = bookings.filter((booking) => {
    if (!booking.event) return false;
    
    const eventDate = new Date(booking.event.startTime);
    const now = new Date();

    if (filter === "upcoming") {
      return eventDate >= now && booking.status !== "CANCELLED";
    } else if (filter === "past") {
      return eventDate < now || booking.status === "CANCELLED";
    }
    return true;
  });

  // Group by status
  const confirmedBookings = filteredBookings.filter((b) => b.status === "CONFIRMED");
  const pendingBookings = filteredBookings.filter((b) => b.status === "PENDING");
  const cancelledBookings = filteredBookings.filter((b) => b.status === "CANCELLED");

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return (
          <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
            <CheckCircle className="w-3 h-3 mr-1" />
            Confirmed
          </Badge>
        );
      case "PENDING":
        return (
          <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "CANCELLED":
        return (
          <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
            <XCircle className="w-3 h-3 mr-1" />
            Cancelled
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-[#0A0F1C] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1C] via-[#0d1220] to-[#1a0f2e]" />
        <Navbar />
        <div className="relative z-10 pt-24 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-[#FFD700] border-r-transparent"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0F1C] relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1C] via-[#0d1220] to-[#1a0f2e]" />
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-[#FFD700]/5 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-[#FF6B35]/5 rounded-full blur-[100px]" />

      <Navbar />

      <main className="relative z-10 container mx-auto px-4 py-8 pt-24 max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
            My <span className="gradient-text">Bookings</span>
          </h1>
          <p className="text-white/60">Manage your event reservations and tickets</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-8 bg-white/5 p-1.5 rounded-2xl border border-white/10 w-fit">
          {(["upcoming", "past", "all"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-6 py-2 text-sm font-medium rounded-xl transition-all ${
                filter === f
                  ? "bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-[#0A0F1C] shadow-lg"
                  : "text-white/70 hover:text-white hover:bg-white/10"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        {filteredBookings.length === 0 ? (
          <div className="glass-card rounded-3xl border border-white/10 p-16 text-center">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6">
              <Ticket className="w-10 h-10 text-white/40" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No bookings found</h3>
            <p className="text-white/60 mb-6">
              {filter === "upcoming" 
                ? "You don't have any upcoming event bookings"
                : filter === "past"
                ? "No past bookings to show"
                : "Start booking events to see them here"}
            </p>
            <Button
              onClick={() => router.push("/events")}
              className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full"
            >
              Browse Events
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Confirmed Bookings */}
            {confirmedBookings.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                  Confirmed ({confirmedBookings.length})
                </h2>
                <div className="grid gap-4">
                  {confirmedBookings.map((booking, i) => (
                    <motion.div
                      key={booking.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="glass-card rounded-3xl border border-white/10 p-6 hover:border-white/20 transition-all"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="text-xl font-bold text-white mb-1">
                                {booking.event?.title || "Event"}
                              </h3>
                              {getStatusBadge(booking.status)}
                            </div>
                          </div>

                          {booking.event?.description && (
                            <p className="text-white/60 text-sm mb-4 line-clamp-2">
                              {booking.event.description}
                            </p>
                          )}

                          <div className="flex flex-wrap gap-4 text-sm text-white/60">
                            <span className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              {booking.event && new Date(booking.event.startTime).toLocaleDateString(undefined, {
                                weekday: "short",
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                            <span className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              {booking.event && new Date(booking.event.startTime).toLocaleTimeString(undefined, {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                            {booking.event?.location && (
                              <span className="flex items-center gap-2">
                                <MapPin className="w-4 h-4" />
                                {booking.event.location}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => router.push(`/events/${booking.eventId}`)}
                            className="border-white/20 text-white hover:bg-white/10 rounded-full"
                          >
                            View Event
                          </Button>
                          {booking.status === "CONFIRMED" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCancelBooking(booking.id)}
                              disabled={actionLoading === booking.id}
                              className="border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-full"
                            >
                              <X className="w-4 h-4 mr-1" />
                              Cancel
                            </Button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Pending Bookings */}
            {pendingBookings.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-amber-400" />
                  Pending Approval ({pendingBookings.length})
                </h2>
                <div className="grid gap-4">
                  {pendingBookings.map((booking, i) => (
                    <motion.div
                      key={booking.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="glass-card rounded-3xl border border-amber-500/20 p-6"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="text-xl font-bold text-white mb-1">
                                {booking.event?.title || "Event"}
                              </h3>
                              {getStatusBadge(booking.status)}
                            </div>
                          </div>

                          <p className="text-white/60 text-sm mb-4">
                            Waiting for organizer approval...
                          </p>

                          <div className="flex flex-wrap gap-4 text-sm text-white/60">
                            <span className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              {booking.event && new Date(booking.event.startTime).toLocaleDateString()}
                            </span>
                            {booking.event?.location && (
                              <span className="flex items-center gap-2">
                                <MapPin className="w-4 h-4" />
                                {booking.event.location}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => router.push(`/events/${booking.eventId}`)}
                            className="border-white/20 text-white hover:bg-white/10 rounded-full"
                          >
                            View Event
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCancelBooking(booking.id)}
                            disabled={actionLoading === booking.id}
                            className="border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-full"
                          >
                            <X className="w-4 h-4 mr-1" />
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Cancelled Bookings */}
            {cancelledBookings.length > 0 && filter !== "upcoming" && (
              <div>
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-red-400" />
                  Cancelled ({cancelledBookings.length})
                </h2>
                <div className="grid gap-4 opacity-60">
                  {cancelledBookings.map((booking, i) => (
                    <motion.div
                      key={booking.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="glass-card rounded-3xl border border-white/10 p-6"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="text-xl font-bold text-white mb-1">
                                {booking.event?.title || "Event"}
                              </h3>
                              {getStatusBadge(booking.status)}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-4 text-sm text-white/60">
                            <span className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              {booking.event && new Date(booking.event.startTime).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(`/events/${booking.eventId}`)}
                          className="border-white/20 text-white hover:bg-white/10 rounded-full"
                        >
                          View Event
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
