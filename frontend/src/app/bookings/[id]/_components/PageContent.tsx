"use client";

// Individual booking / ticket page.
//
// Shows the event info the user booked, a QR code "pass" generated
// client-side from the booking id, and the Cancel button. The QR
// encodes just the booking id so it stays valid even if the network
// is unreliable at the door.

import Image from "next/image";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { bookingsApi, eventsApi, type BackendBooking, type BackendEvent } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Navbar, Footer } from "@/components/landing";
import { motion } from "framer-motion";
import QRCode from "qrcode";

import PageLoader from "@/components/PageLoader";

const cardStyle = {
  background: 'var(--color-surface)',
  border: '1px solid var(--color-border)',
  borderRadius: 2,
};

export function PageContent() {
  const params = useParams();
  const bookingId = params.id as string;
  const { user } = useAuth();
  const router = useProgressRouter();

  const [booking, setBooking] = useState<BackendBooking | null>(null);
  const [event, setEvent] = useState<BackendEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      router.push("/");
      return;
    }

    const loadBooking = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch user's bookings to find this one
        const bookings = await bookingsApi.listByUser(user.id);
        const foundBooking = bookings.find((b) => b.id === bookingId);

        if (!foundBooking) {
          setError("Booking not found");
          return;
        }

        setBooking(foundBooking);

        // Fetch event details
        const eventData = await eventsApi.get(foundBooking.eventId);
        setEvent(eventData);

        // Generate QR code with booking details
        const qrData = JSON.stringify({
          bookingId: foundBooking.id,
          eventId: foundBooking.eventId,
          userId: foundBooking.userId,
          status: foundBooking.status,
          createdAt: foundBooking.createdAt,
        });

        const qrUrl = await QRCode.toDataURL(qrData, {
          width: 300,
          margin: 2,
          color: {
            dark: "#080c14",
            light: "#FFFFFF",
          },
        });

        setQrDataUrl(qrUrl);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load booking");
      } finally {
        setLoading(false);
      }
    };

    loadBooking();
  }, [user, bookingId, router]);

  const downloadQRCode = () => {
    if (!qrDataUrl) return;

    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `booking-${bookingId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const cancelBooking = async () => {
    if (!booking || window.confirm("Are you sure you want to cancel this booking?")) {
      try {
        await bookingsApi.cancel(bookingId);
        toast.success("Booking cancelled successfully");
        router.push("/dashboard");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to cancel booking");
      }
    }
  };

  if (loading) {
    return <PageLoader />;
  }

  if (error || !booking || !event) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)]">
        <Navbar />
        <div className="pt-24 pb-16">
          <div className="container mx-auto px-4">
            <Button
              variant="outline"
              onClick={() => router.back()}
              className="mb-6 text-white"
              style={{ border: '1px solid rgba(255,255,255,0.15)', borderRadius: 2 }}
            >
              <iconRegistry.arrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>

            <div
              className="p-6"
              style={{ background: 'var(--color-surface)', border: '1px solid rgba(248,113,113,0.2)', borderRadius: 2 }}
            >
              <div className="text-center py-20">
                <iconRegistry.x className="h-12 w-12 mx-auto mb-4" style={{ color: '#f87171' }} />
                <h1 className="text-2xl font-bold text-white mb-2">Error Loading Booking</h1>
                <p className="mb-6" style={{ color: '#8a8fa8' }}>{error || "Booking not found"}</p>
                <Button
                  onClick={() => router.push("/dashboard")}
                  className="font-bold text-white"
                  style={{ background: '#1a8cff', borderRadius: 2 }}
                >
                  Go to Dashboard
                </Button>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const startTime = new Date(event.startTime);
  const endTime = event.endTime ? new Date(event.endTime) : null;
  const isConfirmed = booking.status === "CONFIRMED";
  const isCancelled = booking.status === "CANCELLED";

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <Navbar />

      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-2xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Button
              variant="outline"
              onClick={() => router.back()}
              className="mb-6 text-white"
              style={{ border: '1px solid rgba(255,255,255,0.15)', borderRadius: 2 }}
            >
              <iconRegistry.arrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>

            {/* Booking Status Header */}
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-white">Booking Details</h1>
                <div className="flex items-center gap-2">
                  {isConfirmed ? (
                    <>
                      <iconRegistry.check className="h-6 w-6" style={{ color: '#4ade80' }} />
                      <span className="font-semibold" style={{ color: '#4ade80' }}>Confirmed</span>
                    </>
                  ) : isCancelled ? (
                    <>
                      <iconRegistry.x className="h-6 w-6" style={{ color: '#f87171' }} />
                      <span className="font-semibold" style={{ color: '#f87171' }}>Cancelled</span>
                    </>
                  ) : (
                    <>
                      <div className="h-6 w-6 bg-yellow-400/20 border border-yellow-400" style={{ borderRadius: 999 }} />
                      <span className="font-semibold text-yellow-400">Pending</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* QR Code Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-6 p-6"
            style={cardStyle}
          >
            <div className="flex items-center gap-2 text-white mb-4">
              <iconRegistry.qrCode className="h-5 w-5" style={{ color: '#1a8cff' }} />
              <h2 className="text-lg font-bold">Event Entry QR Code</h2>
            </div>
            <div className="flex flex-col items-center gap-4">
              {qrDataUrl ? (
                <>
                  <Image
                    src={qrDataUrl}
                    alt="QR Code"
                    width={256}
                    height={256}
                    unoptimized
                    className="w-64 h-64 bg-white p-2"
                    style={{ borderRadius: 2 }}
                  />
                  <Button
                    onClick={downloadQRCode}
                    className="font-bold text-white"
                    style={{ background: '#1a8cff', borderRadius: 2 }}
                  >
                    <iconRegistry.download className="h-4 w-4 mr-2" />
                    Download QR Code
                  </Button>
                </>
              ) : (
                <p style={{ color: '#8a8fa8' }}>Generating QR code...</p>
              )}
            </div>
          </motion.div>

          {/* Event Details Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mb-6 p-6"
            style={cardStyle}
          >
            <h2 className="text-lg font-bold text-white mb-4">{event.title}</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <iconRegistry.calendar className="h-5 w-5 mt-0.5 shrink-0" style={{ color: '#1a8cff' }} />
                  <div>
                    <p className="text-sm" style={{ color: '#8a8fa8' }}>Date</p>
                    <p className="text-white font-semibold">
                      {startTime.toLocaleDateString(undefined, {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <iconRegistry.clock className="h-5 w-5 mt-0.5 shrink-0" style={{ color: '#1a8cff' }} />
                  <div>
                    <p className="text-sm" style={{ color: '#8a8fa8' }}>Time</p>
                    <p className="text-white font-semibold">
                      {startTime.toLocaleTimeString(undefined, {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {endTime && (
                        <>
                          {" - "}
                          {endTime.toLocaleTimeString(undefined, {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {event.location && (
                <div className="flex items-start gap-3">
                  <iconRegistry.mapPin className="h-5 w-5 mt-0.5 shrink-0" style={{ color: '#1a8cff' }} />
                  <div>
                    <p className="text-sm" style={{ color: '#8a8fa8' }}>Location</p>
                    <p className="text-white font-semibold">{event.location}</p>
                  </div>
                </div>
              )}

              {event.locationType && (
                <div className="flex items-start gap-3">
                  <iconRegistry.users className="h-5 w-5 mt-0.5 shrink-0" style={{ color: '#1a8cff' }} />
                  <div>
                    <p className="text-sm" style={{ color: '#8a8fa8' }}>Event Type</p>
                    <p className="text-white font-semibold capitalize">{event.locationType}</p>
                  </div>
                </div>
              )}

              {event.description && (
                <div className="pt-4" style={{ borderTop: '1px solid var(--color-border)' }}>
                  <p className="text-sm mb-2" style={{ color: '#8a8fa8' }}>Description</p>
                  <p style={{ color: 'rgba(255,255,255,0.8)' }}>{event.description}</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Booking Information Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-6 p-6"
            style={cardStyle}
          >
            <h2 className="text-lg font-bold text-white mb-4">Booking Information</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span style={{ color: '#8a8fa8' }}>Booking ID:</span>
                <span className="text-white font-mono">{booking.id}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: '#8a8fa8' }}>Status:</span>
                <span
                  className="font-semibold"
                  style={{
                    color: isConfirmed ? '#4ade80' : isCancelled ? '#f87171' : '#fbbf24',
                  }}
                >
                  {booking.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: '#8a8fa8' }}>Booked on:</span>
                <span className="text-white font-semibold">
                  {new Date(booking.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Actions */}
          {!isCancelled && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="flex gap-4"
            >
              <Button
                onClick={() => router.push(`/events/${event.id}`)}
                className="flex-1 font-bold text-white"
                style={{ background: '#1a8cff', borderRadius: 2 }}
              >
                View Event
              </Button>
              <Button
                onClick={cancelBooking}
                variant="outline"
                className="flex-1"
                style={{
                  border: '1px solid rgba(248,113,113,0.3)',
                  color: '#f87171',
                  borderRadius: 2,
                }}
              >
                Cancel Booking
              </Button>
            </motion.div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
