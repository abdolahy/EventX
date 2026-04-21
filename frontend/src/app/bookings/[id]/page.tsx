"use client";

// Individual booking / ticket page.
//
// Shows the event info the user booked, a QR code "pass" generated
// client-side from the booking id, and the Cancel button. The QR
// encodes just the booking id so it stays valid even if the network
// is unreliable at the door.

import Image from "next/image";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { bookingsApi, eventsApi, type BackendBooking, type BackendEvent } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Navbar, Footer } from "@/components/landing";
import QRCode from "qrcode";

export default function BookingDetailsPage() {
  const params = useParams();
  const bookingId = params.id as string;
  const { user } = useAuth();
  const router = useRouter();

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
    return (
      <div className="min-h-screen bg-[var(--color-bg)]">
        <Navbar />
        <div className="pt-24 pb-16">
          <div className="container mx-auto px-4 flex items-center justify-center min-h-[60vh]">
            <div className="flex flex-col items-center gap-4">
              <iconRegistry.loader className="h-8 w-8 text-[var(--color-accent)] animate-spin" />
              <p className="text-white/60">Loading booking details...</p>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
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
              className="mb-6 border-white/20 text-white hover:bg-white/10"
            >
              <iconRegistry.arrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>

            <Card className="bg-white/5 border-red-500/20">
              <CardContent className="pt-6">
                <div className="text-center py-20">
                  <iconRegistry.x className="h-12 w-12 text-red-400 mx-auto mb-4" />
                  <h1 className="text-2xl font-bold text-white mb-2">Error Loading Booking</h1>
                  <p className="text-white/60 mb-6">{error || "Booking not found"}</p>
                  <Button
                    onClick={() => router.push("/dashboard")}
                    className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] font-bold"
                  >
                    Go to Dashboard
                  </Button>
                </div>
              </CardContent>
            </Card>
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
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="mb-6 border-white/20 text-white hover:bg-white/10"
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
                    <iconRegistry.check className="h-6 w-6 text-green-400" />
                    <span className="text-green-400 font-semibold">Confirmed</span>
                  </>
                ) : isCancelled ? (
                  <>
                    <iconRegistry.x className="h-6 w-6 text-red-400" />
                    <span className="text-red-400 font-semibold">Cancelled</span>
                  </>
                ) : (
                  <>
                    <div className="h-6 w-6 rounded-full bg-yellow-400/20 border border-yellow-400" />
                    <span className="text-yellow-400 font-semibold">Pending</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* QR Code Card */}
          <Card className="mb-6 bg-white/5 border-white/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <iconRegistry.qrCode className="h-5 w-5" />
                Event Entry QR Code
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center gap-4">
                {qrDataUrl ? (
                  <>
                    <Image
                      src={qrDataUrl}
                      alt="QR Code"
                      width={256}
                      height={256}
                      unoptimized
                      className="w-64 h-64 bg-white p-2 rounded-lg"
                    />
                    <Button
                      onClick={downloadQRCode}
                      className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] font-bold"
                    >
                      <iconRegistry.download className="h-4 w-4 mr-2" />
                      Download QR Code
                    </Button>
                  </>
                ) : (
                  <p className="text-white/60">Generating QR code...</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Event Details Card */}
          <Card className="mb-6 bg-white/5 border-white/10">
            <CardHeader>
              <CardTitle className="text-white">{event.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <iconRegistry.calendar className="h-5 w-5 text-[var(--color-accent)] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-white/60 text-sm">Date</p>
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
                  <iconRegistry.clock className="h-5 w-5 text-[var(--color-accent)] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-white/60 text-sm">Time</p>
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
                  <iconRegistry.mapPin className="h-5 w-5 text-[var(--color-accent)] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-white/60 text-sm">Location</p>
                    <p className="text-white font-semibold">{event.location}</p>
                  </div>
                </div>
              )}

              {event.locationType && (
                <div className="flex items-start gap-3">
                  <iconRegistry.users className="h-5 w-5 text-[var(--color-accent)] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-white/60 text-sm">Event Type</p>
                    <p className="text-white font-semibold capitalize">{event.locationType}</p>
                  </div>
                </div>
              )}

              {event.description && (
                <div className="pt-4 border-t border-white/10">
                  <p className="text-white/60 text-sm mb-2">Description</p>
                  <p className="text-white/80">{event.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Booking Information Card */}
          <Card className="mb-6 bg-white/5 border-white/10">
            <CardHeader>
              <CardTitle className="text-white">Booking Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-white/60">Booking ID:</span>
                <span className="text-white font-mono">{booking.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Status:</span>
                <span className={`font-semibold ${isConfirmed ? "text-green-400" : isCancelled ? "text-red-400" : "text-yellow-400"}`}>
                  {booking.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">Booked on:</span>
                <span className="text-white font-semibold">
                  {new Date(booking.createdAt).toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          {!isCancelled && (
            <div className="flex gap-4">
              <Button
                onClick={() => router.push(`/events/${event.id}`)}
                className="flex-1 bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] font-bold"
              >
                View Event
              </Button>
              <Button
                onClick={cancelBooking}
                variant="outline"
                className="flex-1 border-red-500/30 text-red-400 hover:bg-red-500/10"
              >
                Cancel Booking
              </Button>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
