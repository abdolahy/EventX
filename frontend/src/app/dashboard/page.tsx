"use client";

import { useEffect, useState } from "react";
import { eventsApi, bookingsApi, organizationsApi, type BackendEvent, type BackendBooking } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { CalendarDays, PlusCircle, Building2 } from "lucide-react";
import { Navbar } from "@/components/landing";
import { BannedScreen } from "@/components/BannedScreen";
import { DashboardEventCard } from "./_components/DashboardEventCard";
import { PendingMemberships } from "./_components/PendingMemberships";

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

interface BookingInfo {
  status: string;
  bookingId: string;
}

interface PendingMembership {
  id: string;
  organizationId: string;
  organizationName: string;
  requestedAt: string;
}

export default function UserDashboard() {
  const { user, loading: authLoading, isBanned, signOut } = useAuth();
  const router = useRouter();
  const [events, setEvents] = useState<DashEvent[]>([]);
  const [myBookings, setMyBookings] = useState<Record<string, BookingInfo>>({});
  const [myOrgId, setMyOrgId] = useState<string | null>(null);
  const [pendingMemberships, setPendingMemberships] = useState<PendingMembership[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (authLoading) return;
    if (!user) { router.push("/login"); return; }
    if (isBanned) { setLoading(false); return; }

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

        let orgEvents: BackendEvent[] = [];
        if (orgId) {
          try {
            orgEvents = await eventsApi.listByOrganizer(orgId);
          } catch {
            // Ignore error
          }
        }

        const allEvents = [...(eventsData || [])];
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
    return () => { cancelled = true; };
  }, [user, authLoading, router]);

  const handleApply = async (eventId: string) => {
    if (!user) return;
    setActionLoading(eventId);
    try {
      const booking = await bookingsApi.book(eventId, user.id);
      toast.success("Booking confirmed!");
      setMyBookings((prev: Record<string, BookingInfo>) => ({ ...prev, [eventId]: { status: booking.status, bookingId: booking.id } }));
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
      setMyBookings((prev: Record<string, BookingInfo>) => {
        const next = { ...prev };
        delete next[eventId];
        return next;
      });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Cancel failed");
    }
    setActionLoading(null);
  };

  const upcomingEvents = events.filter((e: DashEvent) => new Date(e.event_date) >= new Date());

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 text-center text-muted-foreground">Loading...</div>
      </div>
    );
  }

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

        <PendingMemberships memberships={pendingMemberships} />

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
            {upcomingEvents.map((event: DashEvent, i: number) => (
              <DashboardEventCard
                key={event.id}
                event={event}
                index={i}
                booking={myBookings[event.id]}
                actionLoading={actionLoading}
                onApply={handleApply}
                onWithdraw={handleWithdraw}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
