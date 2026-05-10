"use client";

// Event detail page. Responsibility here is intentionally narrow:
// 1) fetch the event + the viewer's booking status
// 2) handle Book / Withdraw / Publish actions
// 3) compose the UI from the sub-components in ./_components
//
// Everything else (comments, hero chrome, info grid, booking card) lives in
// its own file under ./_components so each piece stays easy to read.

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { motion } from "framer-motion";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { toast } from "sonner";
import PageLoader from "@/components/PageLoader";

import { eventsApi, bookingsApi, type BackendBooking } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import type { EventDetail } from "./types";
import { sharedEventCache } from "@/lib/sharedEventCache";
import { EventHero, getBackgroundImage } from "./EventHero";
import { EventInfoGrid } from "./EventInfoGrid";
import { EventBookingCard } from "./EventBookingCard";
import { CommentsSection } from "./CommentsSection";

import dynamic from "next/dynamic";

const LoginModal = dynamic(() => import("@/components/auth/LoginModal").then((m) => m.LoginModal), { ssr: false });
const SignupModal = dynamic(() => import("@/components/auth/SignupModal").then((m) => m.SignupModal), { ssr: false });

// Module-level cache so re-visiting an event after navigating away
// shows the previously-loaded data instantly while a fresh fetch
// revalidates in the background.
type CachedDetail = { event: EventDetail | null; rsvpCount: number; bookingId: string | null };
const eventDetailCache = new Map<string, CachedDetail>();

export function PageContent() {
  const params = useParams();
  const id = params.id as string;
  const { user } = useAuth();
  const router = useProgressRouter();

  const cached = eventDetailCache.get(id);
  const preloaded = cached?.event ?? sharedEventCache.get(id) ?? null;
  const [event, setEvent] = useState<EventDetail | null>(preloaded);
  const [loading, setLoading] = useState(!preloaded);
  const [rsvpCount, setRsvpCount] = useState(cached?.rsvpCount ?? 0);
  const [bookingId, setBookingId] = useState<string | null>(cached?.bookingId ?? null);
  const [actionLoading, setActionLoading] = useState(false);
  const [publishLoading, setPublishLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [signupModalOpen, setSignupModalOpen] = useState(false);
  const [pendingBooking, setPendingBooking] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    const loadEvent = async () => {
      try {
        if (!cached) setLoading(true);
        const dataPromise = eventsApi.get(id);
        const myBookingsPromise = user ? bookingsApi.listByEvent(id).catch(() => []) : Promise.resolve([]);
        const data = await dataPromise;
        if (!data || cancelled) return;

        const built = {
          id: data.id,
          title: data.title,
          description: data.description,
          imageUrl: data.imageUrl || null,
          location: data.location,
          event_date: data.startTime,
          end_date: data.endTime,
          event_type: data.type,
          max_attendees: data.capacity,
          tags: data.tags?.map((t) => t.tag) || null,
          is_private: data.type === "PRIVATE",
          organizer_id: data.organizer?.id ?? null,
          organizer_name: data.organizer
            ? `${data.organizer.firstName} ${data.organizer.lastName}`
            : null,
          organizer_username: data.organizer?.username ?? null,
          status: data.status,
        };
        setEvent(built);
        eventDetailCache.set(id, { event: built, rsvpCount: 0, bookingId: null });

        const bookedCount =
          data.capacity !== null && data.remainingCapacity !== null
            ? Math.max(data.capacity - data.remainingCapacity, 0)
            : 0;
        setRsvpCount(bookedCount);

        let nextBookingId: string | null = null;
        if (user) {
          const bookings = await myBookingsPromise;
          if (!cancelled) {
            const myBooking = bookings.find(
              (b: BackendBooking) => b.userId === user.id && b.status !== "CANCELLED",
            );
            nextBookingId = myBooking ? myBooking.id : null;
            setBookingId(nextBookingId);
          }
        }
        if (!cancelled) {
          const snap = eventDetailCache.get(id);
          eventDetailCache.set(id, {
            event: snap?.event ?? null,
            rsvpCount: bookedCount,
            bookingId: nextBookingId,
          });
        }
      } catch (err) {
        if (!cancelled) {
          if (err && typeof err === "object" && "status" in err && err.status === 403) {
            setAccessDenied(true)
          } else {
            setAccessDenied(false);
          }
          setEvent(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadEvent();
    return () => {
      cancelled = true;
    };
  }, [id, user]);

  const doBook = async () => {
    if (!user || !id) return;
    setActionLoading(true);
    try {
      const booking = await bookingsApi.book(id, user.id);
      toast.success("You're booked!");
      setBookingId(booking.id);
      setRsvpCount((c) => c + 1);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Booking failed";
      const isCancelledEvent =
        msg.toLowerCase().includes("cancelled") ||
        msg.toLowerCase().includes("canceled") ||
        msg.toLowerCase().includes("event is cancelled");
      if (!isCancelledEvent) {
        toast.error(msg);
      } else {
        toast.info("This event has been cancelled and can no longer be booked");
      }
    }
    setActionLoading(false);
  };

  const handleBook = async () => {
    if (!user) {
      toast.error("Please log in to book this event");
      setPendingBooking(true);
      setLoginModalOpen(true);
      return;
    }
    await doBook();
  };

  useEffect(() => {
    if (user && pendingBooking) {
      setPendingBooking(false);
      doBook();
    }
  }, [user, pendingBooking]);

  const handleCancel = async () => {
    if (!bookingId) return;
    setActionLoading(true);
    try {
      await bookingsApi.cancel(bookingId);
      toast.success("Booking cancelled");
      setBookingId(null);
      setRsvpCount((c) => Math.max(c - 1, 0));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cancel failed");
    }
    setActionLoading(false);
  };

  const handleAdminCancel = async () => {
    if (!event) return;
    if (!window.confirm(`Cancel "${event.title}"? This will cancel all bookings and notify attendees.`)) {
      return;
    }
    setCancelLoading(true);
    try {
      await eventsApi.adminCancel(event.id);
      setEvent((prev) => (prev ? { ...prev, status: "CANCELLED" } : prev));
      toast.success("Event cancelled");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to cancel event");
    }
    setCancelLoading(false);
  };

  const handlePublish = async () => {
    if (!event) return;
    setPublishLoading(true);
    try {
      await eventsApi.publish(event.id);
      setEvent((prev) => (prev ? { ...prev, status: "PUBLISHED" } : prev));
      toast.success("Event published! It's now visible in the discovery page.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to publish event");
    }
    setPublishLoading(false);
  };

  if (loading) {
    return <PageLoader />;
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gray-900 text-white">
        <div className="pt-24 text-center px-4">
          <div className="max-w-md mx-auto">
            <div className="h-20 w-20 rounded-lg bg-purple-600/10 flex items-center justify-center mx-auto mb-6">
              <iconRegistry.ban className="h-10 w-10 text-purple-400" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">
              {accessDenied ? "Private Event" : "Event not found"}
            </h1>
            <p className="text-gray-400 text-sm mb-6">
              {accessDenied
                ? "This event is private. You need to be invited to view it."
                : "The event you're looking for doesn't exist or has been removed."}
            </p>
            <Button
              variant="outline"
              className="border-purple-600 text-purple-400 hover:bg-purple-600/10"
              onClick={() => router.push("/events")}
            >
              <iconRegistry.arrowLeft className="w-4 h-4 mr-2" />
              Back to events
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const isBooked = bookingId !== null;
  const isFull = event.max_attendees ? rsvpCount >= event.max_attendees : false;
  const isOrganizerViewingDraft = Boolean(
    user && event.organizer_id === user.id && event.status === "DRAFT",
  );
  const isAdmin = user?.role === "SUPER_ADMIN";
  const canAdminCancel = isAdmin && event.status === "PUBLISHED";

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <main className="pt-12 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="mb-8">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-sm text-gray-400 hover:text-purple-400 transition-colors"
            >
              <iconRegistry.arrowLeft className="w-4 h-4" />
              Back to events
            </button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <EventHero
              event={event}
              isOrganizerViewingDraft={isOrganizerViewingDraft}
              publishLoading={publishLoading}
              onPublish={handlePublish}
              onOrganizerClick={(organizerUsername) => router.push(`/public/${organizerUsername}`)}
            />

            {isAdmin && (
              <div className="my-6 p-4 rounded-lg bg-red-900/20 border border-red-500/30 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <iconRegistry.shield className="w-5 h-5 text-red-400" />
                  <span className="text-sm font-semibold text-red-300">Admin Tools</span>
                </div>
                {canAdminCancel ? (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleAdminCancel}
                    disabled={cancelLoading}
                  >
                    {cancelLoading ? (
                      <iconRegistry.loader className="w-4 h-4 animate-spin" />
                    ) : (
                      <iconRegistry.ban className="w-4 h-4 mr-2" />
                    )}
                    Cancel Event
                  </Button>
                ) : (
                  <span className="text-xs text-gray-400">
                    Event is {event.status.toLowerCase()}
                  </span>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
              <div className="md:col-span-2">
                <EventInfoGrid event={event} rsvpCount={rsvpCount} />
                <CommentsSection eventId={id} />
              </div>
              <div>
                <EventBookingCard
                  isBooked={isBooked}
                  isFull={isFull}
                  actionLoading={actionLoading}
                  onBook={handleBook}
                  onCancel={handleCancel}
                />
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {loginModalOpen && (
        <LoginModal
          onClose={() => setLoginModalOpen(false)}
          onSwitchToSignup={() => {
            setLoginModalOpen(false);
            setSignupModalOpen(true);
          }}
        />
      )}

      {signupModalOpen && (
        <SignupModal
          onClose={() => setSignupModalOpen(false)}
          onSwitchToLogin={() => {
            setSignupModalOpen(false);
            setLoginModalOpen(true);
          }}
        />
      )}
    </div>
  );
}
