"use client";

import { useEffect, useState } from "react";
import { eventsApi, bookingsApi, organizationsApi, type BackendEvent, type BackendBooking } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  CalendarDays, MapPin, Clock, UserPlus, UserMinus, PlusCircle,
  Building2, Lock, Globe,
} from "lucide-react";
import { Navbar } from "@/components/landing";
import { motion } from "framer-motion";
import { BannedScreen } from "@/components/BannedScreen";

interface DashEvent {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  event_date: string;
  event_type: string;
  tags: string[];
  max_attendees: number | null;
  remaining: number;
  organizer_name: string;
  is_from_my_org?: boolean;
}

export default function UserDashboard() {
  const { user, loading: authLoading, isBanned, signOut } = useAuth();
  const router = useRouter();
  const [events, setEvents] = useState<DashEvent[]>([]);
  const [myBookings, setMyBookings] = useState<Record<string, { status: string; bookingId: string }>>({});
  const [myOrgId, setMyOrgId] = useState<string | null>(null);
  const [pendingMemberships, setPendingMemberships] = useState<Array<{ id: string; organizationId: string; organizationName: string; requestedAt: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (authLoading) return;
    if (!user) { router.push("/login"); return; }
    if (isBanned) { setLoading(false); return; } // Skip loading for banned users

    const loadData = async () => {
      try {
        // Load my memberships
        let orgId: string | null = null;
        const pendingOrgs: Array<{ id: string; organizationId: string; organizationName: string; requestedAt: string }> = [];
        try {
          const memberships = await organizationsApi.getMyMemberships();
          const approvedMembership = memberships.find(m => m.status === 'APPROVED');
          if (approvedMembership) {
            orgId = approvedMembership.organizationId;
            setMyOrgId(orgId);
          }
          // Get pending memberships with org names
          const pending = memberships.filter(m => m.status === 'PENDING');
          for (const m of pending) {
            try {
              const org = await organizationsApi.getById(m.organizationId);
              pendingOrgs.push({
                id: m.id,
                organizationId: m.organizationId,
                organizationName: org.name,
                requestedAt: m.createdAt,
              });
            } catch {
              // Skip if org fetch fails
            }
          }
          setPendingMemberships(pendingOrgs);
        } catch {
          // Not a member of any org
        }

        const [eventsData, bookingsData] = await Promise.all([
          eventsApi.list(),
          bookingsApi.listByUser(user.id).catch(() => [] as BackendBooking[]),
        ]);

        // Get events from user's organization
        let orgEvents: BackendEvent[] = [];
        if (orgId) {
          try {
            orgEvents = await eventsApi.listByOrganizer(orgId);
          } catch {
            // Ignore error
          }
        }

        // Combine public events and org private events
        const allEvents = [...(eventsData || [])];
        
        // Add org private events that aren't already in the list
        orgEvents.forEach((orgEvent) => {
          if (orgEvent.type === 'PRIVATE' && !allEvents.find(e => e.id === orgEvent.id)) {
            allEvents.push(orgEvent);
          }
        });

        const mapped: DashEvent[] = allEvents
          .filter((e: BackendEvent) => e.status === "PUBLISHED")
          .map((e: BackendEvent) => ({
            id: e.id,
            title: e.title,
            description: e.description,
            location: e.location,
            event_date: e.startTime,
            event_type: e.type,
            tags: e.tags?.map((t) => t.tag) || [],
            max_attendees: e.capacity,
            remaining: e.remainingCapacity ?? 0,
            organizer_name: e.organizer ? `${e.organizer.firstName} ${e.organizer.lastName}` : "Unknown",
            is_from_my_org: e.organizerId === orgId,
          }));

        const bMap: Record<string, { status: string; bookingId: string }> = {};
        (bookingsData || []).forEach((b: BackendBooking) => {
          bMap[b.eventId] = { status: b.status, bookingId: b.id };
        });

        if (!cancelled) {
          setEvents(mapped);
          setMyBookings(bMap);
        }
      } catch {
        if (!cancelled) setEvents([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadData();

    return () => {
      cancelled = true;
    };
  }, [user, authLoading, router]);

  const handleApply = async (eventId: string) => {
    if (!user) return;
    setActionLoading(eventId);
    try {
      const booking = await bookingsApi.book(eventId, user.id);
      toast.success("Booking confirmed!");
      setMyBookings((prev) => ({ ...prev, [eventId]: { status: booking.status, bookingId: booking.id } }));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Booking failed");
    }
    setActionLoading(null);
  };

  const handleWithdraw = async (eventId: string) => {
    if (!user) return;
    const booking = myBookings[eventId];
    if (!booking) return;
    setActionLoading(eventId);
    try {
      await bookingsApi.cancel(booking.bookingId);
      toast.success("Booking cancelled");
      setMyBookings((prev) => {
        const next = { ...prev };
        delete next[eventId];
        return next;
      });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Cancel failed");
    }
    setActionLoading(null);
  };

  const upcomingEvents = events.filter((e) => new Date(e.event_date) >= new Date());

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 text-center text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // Show banned screen if user is banned
  if (isBanned) {
    return <BannedScreen onSignOut={signOut} userName={user?.firstName} />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8 pt-24 max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Your Dashboard</h1>
            <p className="text-muted-foreground text-sm">
              Welcome back, {user?.firstName}! Browse upcoming events below.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push("/organizations")}>
              <Building2 className="w-4 h-4 mr-2" />
              Organizations
            </Button>
            {user?.isOrganizer && (
              <Button onClick={() => router.push("/dashboard/events/create")}>
                <PlusCircle className="w-4 h-4 mr-2" />
                Create Event
              </Button>
            )}
          </div>
        </div>

        {/* Pending Memberships Section */}
        {pendingMemberships.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">
              Pending Organization Requests
            </h3>
            <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
              <div className="space-y-3">
                {pendingMemberships.map((membership) => (
                  <div key={membership.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                        <Clock className="w-4 h-4 text-amber-600" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{membership.organizationName}</p>
                        <p className="text-xs text-muted-foreground">
                          Requested {new Date(membership.requestedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-amber-600 text-[10px]">
                      <Clock className="w-3 h-3 mr-1" />
                      Pending Approval
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {upcomingEvents.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <CalendarDays className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p>No upcoming events available</p>
            <Button variant="outline" className="mt-4" onClick={() => router.push("/events")}>
              Browse Events
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {upcomingEvents.map((event, i) => {
              const booking = myBookings[event.id];
              const booked = (event.max_attendees ?? 0) - event.remaining;
              const isFull = event.remaining <= 0;

              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="bg-card rounded-xl border border-border p-5 flex flex-col shadow-sm"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold cursor-pointer hover:text-primary transition-colors" onClick={() => router.push(`/events/${event.id}`)}>
                      {event.title}
                    </h3>
                    <Badge variant="secondary" className="text-[10px] shrink-0">{event.event_type}</Badge>
                    {event.is_from_my_org && (
                      <Badge variant="outline" className="text-[10px] text-emerald-600">
                        <Building2 className="w-3 h-3 mr-1" />
                        My Org
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {event.description || "No description"}
                  </p>
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(event.event_date).toLocaleDateString(undefined, {
                        month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                      })}
                    </span>
                    {event.location && (
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{event.location}</span>
                    )}
                    <span className="flex items-center gap-1">
                      <UserPlus className="w-3 h-3" />
                      {booked}/{event.max_attendees} joined
                    </span>
                  </div>
                  {event.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {event.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-[10px]">{tag}</Badge>
                      ))}
                    </div>
                  )}
                  <div className="mt-auto pt-4">
                    {booking ? (
                      <Button variant="outline" size="sm" className="w-full" disabled={actionLoading === event.id} onClick={() => handleWithdraw(event.id)}>
                        <UserMinus className="w-3.5 h-3.5 mr-1" />
                        {actionLoading === event.id ? "..." : `${booking.status === "CONFIRMED" ? "Booked ✓ — Cancel" : "Pending — Withdraw"}`}
                      </Button>
                    ) : (
                      <Button variant="default" size="sm" className="w-full" disabled={actionLoading === event.id || isFull} onClick={() => handleApply(event.id)}>
                        <UserPlus className="w-3.5 h-3.5 mr-1" />
                        {isFull ? "Full" : actionLoading === event.id ? "..." : "Book Event"}
                      </Button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
