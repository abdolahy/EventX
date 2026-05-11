"use client";

// Event detail page. Responsibility here is intentionally narrow:
// 1) fetch the event + the viewer's booking status
// 2) handle Book / Withdraw / Publish actions
// 3) compose the UI from the sub-components in ./_components
//
// Everything else (comments, hero chrome, info grid, booking card) lives in
// its own file under ./_components so each piece stays easy to read.

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { toast } from "sonner";
import PageLoader from "@/components/PageLoader";

import { eventsApi, bookingsApi, type BackendBooking } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Navbar, Footer } from "@/components/landing";
import { showNavProgress } from "@/lib/showNavProgress";
import { Button } from "@/components/ui/button";
import type { EventDetail } from "./types";
import { EventHero, getBackgroundImage } from "./EventHero";
import { EventInfoGrid, EventDetailsSidebar } from "./EventInfoGrid";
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
  const router = useRouter();

  const cached = eventDetailCache.get(id);
  const [event, setEvent] = useState<EventDetail | null>(cached?.event ?? null);
  const [loading, setLoading] = useState(!cached);
  const [rsvpCount, setRsvpCount] = useState(cached?.rsvpCount ?? 0);
  const [bookingId, setBookingId] = useState<string | null>(cached?.bookingId ?? null);
  const [actionLoading, setActionLoading] = useState(false);
  const [publishLoading, setPublishLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [signupModalOpen, setSignupModalOpen] = useState(false);
  const [pendingBooking, setPendingBooking] = useState(false);

  // Load the event + figure out if the viewer already has an active booking.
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

        // Backend exposes remaining capacity; we want the count of booked seats.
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
          // Snapshot what we just rendered so a re-mount shows it instantly.
          const snap = eventDetailCache.get(id);
          eventDetailCache.set(id, {
            event: snap?.event ?? null,
            rsvpCount: bookedCount,
            bookingId: nextBookingId,
          });
        }
      } catch (err) {
        if (!cancelled) {
          // Check if it's a 403 (private event access denied) vs 404 (not found)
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
      // Don't show error toast for cancelled events - show friendly message instead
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

  // After login, if there was a pending booking, execute it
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
      <div className="min-h-screen bg-[var(--color-bg)]">
        <Navbar />
        <div className="pt-24 text-center px-4">
          <div className="max-w-md mx-auto">
            <div className="h-20 w-20 rounded-full bg-[var(--color-accent)]/10 flex items-center justify-center mx-auto mb-6">
              <iconRegistry.ban className="h-10 w-10 text-[var(--color-accent)]" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">
              {accessDenied ? "Private Event" : "Event not found"}
            </h1>
            <p className="text-white/60 text-sm mb-6">
              {accessDenied
                ? "This event is private. You need to be invited to view it."
                : "The event you're looking for doesn't exist or has been removed."}
            </p>
            <Button
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10"
              onClick={() => { showNavProgress(); router.push("/events"); }}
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

  const pageBackground = getBackgroundImage(event);

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col relative overflow-hidden">
      {/* Tag-based full-page background image */}
      {pageBackground && (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            backgroundImage: `url("${pageBackground}")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "blur(8px) saturate(1)",
            transform: "scale(1.05)",
            opacity: 0.7,
          }}
        />
      )}
      {/* Dark overlay for text readability - lighter when background is present */}
      <div className={`fixed inset-0 pointer-events-none ${pageBackground ? "bg-[var(--color-bg)]/30" : "bg-[var(--color-bg)]/70"}`} />
      {/* Decorative gradient accents */}
      <div className="fixed inset-0 bg-gradient-to-b from-[var(--color-bg)]/50 via-transparent to-[var(--color-surface-soft)]/30 pointer-events-none" />
      <div className="absolute top-1/4 -left-32 w-[500px] h-[500px] bg-[var(--color-accent)]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-[500px] h-[500px] bg-[var(--color-accent-strong)]/10 rounded-full blur-[120px] pointer-events-none" />

      <Navbar />
      <main className="flex-1 pb-20 relative z-10">

        {/* Hero — full width up to max-w-6xl */}
        <div className="max-w-6xl mx-auto px-6 sm:px-10 pt-24">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-1.5 text-sm transition-colors"
              style={{ color: '#8a8fa8' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
              onMouseLeave={e => (e.currentTarget.style.color = '#8a8fa8')}
            >
              <iconRegistry.arrowLeft className="w-4 h-4" /> Back to events
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <EventHero
              event={event}
              isOrganizerViewingDraft={isOrganizerViewingDraft}
              publishLoading={publishLoading}
              onPublish={handlePublish}
              onOrganizerClick={(organizerUsername) => { showNavProgress(); router.push(`/public/${organizerUsername}`); }}
            />
          </motion.div>

          {isAdmin && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-6 flex items-center justify-between gap-3 px-4 py-3"
              style={{ border: '1px solid rgba(244,63,94,0.3)', background: 'rgba(244,63,94,0.05)', borderRadius: 2 }}
            >
              <span className="flex items-center gap-2 text-sm" style={{ color: '#fda4af' }}>
                <iconRegistry.shield className="w-4 h-4" />
                Admin tools
              </span>
              {canAdminCancel ? (
                <button
                  onClick={handleAdminCancel}
                  disabled={cancelLoading}
                  className="h-8 px-4 text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50"
                  style={{ border: '1px solid rgba(244,63,94,0.4)', borderRadius: 2, color: '#fda4af', background: 'transparent' }}
                >
                  {cancelLoading ? <iconRegistry.loader className="w-4 h-4 animate-spin" /> : "Cancel Event"}
                </button>
              ) : (
                <span className="text-xs" style={{ color: '#8a8fa8' }}>Event is {event.status.toLowerCase()}</span>
              )}
            </motion.div>
          )}
        </div>

        {/* Two-column content grid */}
        <div className="max-w-6xl mx-auto px-6 sm:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start"
          >
            {/* Left: main content */}
            <div className="lg:col-span-2 space-y-6">
              <EventInfoGrid event={event} rsvpCount={rsvpCount} />
              <CommentsSection eventId={id} />
            </div>

            {/* Right: sticky sidebar */}
            <div className="space-y-4 lg:sticky lg:top-24">
              <EventBookingCard
                isBooked={isBooked}
                isFull={isFull}
                actionLoading={actionLoading}
                onBook={handleBook}
                onCancel={handleCancel}
              />
              <EventDetailsSidebar event={event} rsvpCount={rsvpCount} />
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />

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
