"use client";

import { useEffect, useState } from "react";
import { eventsApi, bookingsApi, organizationsApi, type BackendEvent, type BackendBooking, type PublicUserProfile } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  CalendarDays, MapPin, Users, Check, X, Clock,
  UserPlus, Building2, Loader2,
} from "lucide-react";
import { Navbar } from "@/components/landing";
import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface OrgEvent {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  event_date: string;
  event_type: string;
  max_attendees: number | null;
  remaining: number;
}

interface PendingBooking {
  bookingId: string;
  eventId: string;
  eventTitle: string;
  userId: string;
  status: string;
}

interface MemberRequest {
  id: string;
  user: PublicUserProfile;
  requestedAt: string;
}

export default function OrgDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [events, setEvents] = useState<OrgEvent[]>([]);
  const [pendingBookings, setPendingBookings] = useState<PendingBooking[]>([]);
  const [memberRequests, setMemberRequests] = useState<MemberRequest[]>([]);
  const [members, setMembers] = useState<Array<{ id: string; role: string; joinedAt: string; user: PublicUserProfile }>>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (authLoading) return;
    if (!user) { router.push("/login"); return; }

    const loadOrgData = async () => {
      try {
        const allEvents = await eventsApi.list();
        const myEvents = (allEvents || []).filter((e: BackendEvent) => e.organizerId === user.id);

        const mapped: OrgEvent[] = myEvents.map((e: BackendEvent) => ({
          id: e.id,
          title: e.title,
          description: e.description,
          location: e.location,
          event_date: e.startTime,
          event_type: e.type,
          max_attendees: e.capacity,
          remaining: e.remainingCapacity ?? 0,
        }));

        const allPending: PendingBooking[] = [];
        for (const evt of myEvents) {
          try {
            const bookings = await bookingsApi.listByEvent(evt.id);
            bookings.filter((b: BackendBooking) => b.status === "PENDING").forEach((b: BackendBooking) => {
              allPending.push({
                bookingId: b.id,
                eventId: b.eventId,
                eventTitle: evt.title,
                userId: b.userId,
                status: b.status,
              });
            });
          } catch {
            // skip events where bookings fail
          }
        }

        // Load member requests and members
        try {
          const [requests, orgMembers] = await Promise.all([
            organizationsApi.getMyOrgRequests(),
            organizationsApi.me().then(o => organizationsApi.getMembers(o.id)).catch(() => []),
          ]);
          if (!cancelled) {
            setMemberRequests(requests);
            setMembers(orgMembers);
          }
        } catch {
          // Ignore errors for member data
        }
      } catch {
        if (!cancelled) setEvents([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadOrgData();

    return () => {
      cancelled = true;
    };
  }, [user, authLoading, router]);

  const handleBookingAction = async (bookingId: string, action: "confirm" | "cancel") => {
    setActionLoading(bookingId);
    try {
      if (action === "confirm") {
        await bookingsApi.confirm(bookingId);
        toast.success("Booking confirmed!");
      } else {
        await bookingsApi.cancel(bookingId);
        toast.success("Booking rejected");
      }
      setPendingBookings((prev) => prev.filter((b) => b.bookingId !== bookingId));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    }
    setActionLoading(null);
  };

  const handleMemberAction = async (membershipId: string, action: "approve" | "reject") => {
    setActionLoading(membershipId);
    try {
      if (action === "approve") {
        await organizationsApi.approveRequest(membershipId);
        toast.success("Member approved!");
      } else {
        await organizationsApi.rejectRequest(membershipId);
        toast.success("Request rejected");
      }
      setMemberRequests((prev) => prev.filter((r) => r.id !== membershipId));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    }
    setActionLoading(null);
  };

  const upcomingEvents = events.filter((e) => new Date(e.event_date) >= new Date());
  const pastEvents = events.filter((e) => new Date(e.event_date) < new Date());

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 text-center text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8 pt-24 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Organization Dashboard</h1>
          <p className="text-muted-foreground text-sm">Manage your events and bookings</p>
        </div>

        <Tabs defaultValue="events" className="w-full">
          <TabsList className="mb-6 flex-wrap">
            <TabsTrigger value="events" className="gap-1.5">
              <CalendarDays className="w-4 h-4" /> Events ({events.length})
            </TabsTrigger>
            <TabsTrigger value="requests" className="gap-1.5">
              <UserPlus className="w-4 h-4" /> Pending Bookings
              {pendingBookings.length > 0 && (
                <Badge variant="destructive" className="ml-1 text-[10px] px-1.5 py-0">{pendingBookings.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="members" className="gap-1.5">
              <Building2 className="w-4 h-4" /> Members
              {memberRequests.length > 0 && (
                <Badge variant="destructive" className="ml-1 text-[10px] px-1.5 py-0">{memberRequests.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="events">
            {events.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <CalendarDays className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p>No events yet</p>
              </div>
            ) : (
              <div className="space-y-6">
                {upcomingEvents.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">Upcoming</h3>
                    <div className="space-y-3">
                      {upcomingEvents.map((event, i) => (
                        <EventCard key={event.id} event={event} index={i} />
                      ))}
                    </div>
                  </div>
                )}
                {pastEvents.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">Past</h3>
                    <div className="space-y-3 opacity-70">
                      {pastEvents.map((event, i) => (
                        <EventCard key={event.id} event={event} index={i} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="requests">
            {pendingBookings.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <UserPlus className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p>No pending booking requests</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingBookings.map((booking, i) => (
                  <motion.div
                    key={booking.bookingId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-card rounded-xl border border-border p-4 flex items-center justify-between shadow-sm"
                  >
                    <div>
                      <p className="font-medium text-sm">User: {booking.userId.slice(0, 8)}...</p>
                      <p className="text-xs text-muted-foreground">
                        wants to join <span className="font-medium text-foreground">{booking.eventTitle}</span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="default"
                        disabled={actionLoading === booking.bookingId}
                        onClick={() => handleBookingAction(booking.bookingId, "confirm")}
                      >
                        <Check className="w-3.5 h-3.5 mr-1" />
                        {actionLoading === booking.bookingId ? "..." : "Confirm"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={actionLoading === booking.bookingId}
                        onClick={() => handleBookingAction(booking.bookingId, "cancel")}
                      >
                        <X className="w-3.5 h-3.5 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>
          <TabsContent value="members">
            <div className="space-y-6">
              {/* Join Requests */}
              {memberRequests.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide flex items-center gap-2">
                    <UserPlus className="w-4 h-4" />
                    Join Requests ({memberRequests.length})
                  </h3>
                  <div className="space-y-3">
                    {memberRequests.map((req, i) => (
                      <motion.div
                        key={req.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="bg-card rounded-xl border border-border p-4 flex items-center justify-between shadow-sm"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <Users className="w-4 h-4 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{req.user.firstName} {req.user.lastName}</p>
                            <p className="text-xs text-muted-foreground">@{req.user.username || req.user.id.slice(0, 8)}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="default"
                            disabled={actionLoading === req.id}
                            onClick={() => handleMemberAction(req.id, "approve")}
                          >
                            <Check className="w-3.5 h-3.5 mr-1" />
                            {actionLoading === req.id ? "..." : "Approve"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={actionLoading === req.id}
                            onClick={() => handleMemberAction(req.id, "reject")}
                          >
                            <X className="w-3.5 h-3.5 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Current Members */}
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">
                  Current Members ({members.length})
                </h3>
                {members.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground border border-dashed border-border rounded-xl">
                    <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="text-sm">No members yet</p>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {members.map((member, i) => (
                      <motion.div
                        key={member.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className="bg-card rounded-xl border border-border p-3 flex items-center gap-3"
                      >
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Users className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{member.user.firstName} {member.user.lastName}</p>
                          <p className="text-xs text-muted-foreground">@{member.user.username || member.user.id.slice(0, 8)}</p>
                        </div>
                        <Badge variant="outline" className="text-[10px]">{member.role}</Badge>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

const EventCard = ({ event, index }: { event: OrgEvent; index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.05 }}
    className="bg-card rounded-xl border border-border p-4 shadow-sm"
  >
    <div className="flex items-start justify-between mb-2">
      <h3 className="font-semibold">{event.title}</h3>
      <Badge variant="secondary" className="text-[10px]">{event.event_type}</Badge>
    </div>
    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{event.description || "No description"}</p>
    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
      <span className="flex items-center gap-1">
        <Clock className="w-3 h-3" />
        {new Date(event.event_date).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
      </span>
      {event.location && (
        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{event.location}</span>
      )}
      {event.max_attendees && (
        <span className="flex items-center gap-1">
          <Users className="w-3 h-3" />
          {(event.max_attendees ?? 0) - event.remaining}/{event.max_attendees} booked
        </span>
      )}
    </div>
  </motion.div>
);
