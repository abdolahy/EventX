"use client";

import { useEffect, useState } from "react";
import { eventsApi, bookingsApi, organizationsApi, type BackendEvent, type BackendBooking, type PublicUserProfile } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { CalendarDays, MapPin, Users, Check, X, Clock, UserPlus, Building2, PlusCircle } from "lucide-react";
import { Navbar } from "@/components/landing";
import { motion } from "framer-motion";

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
  const [orgProfile, setOrgProfile] = useState<{ name: string; description: string | null; approvalStatus?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"events" | "bookings" | "members">("events");

  useEffect(() => {
    let cancelled = false;

    if (authLoading) return;
    if (!user) { router.push("/login"); return; }

    const loadOrgData = async () => {
      try {
        const [allEvents, orgData] = await Promise.all([
          eventsApi.list().catch(() => []),
          organizationsApi.me().catch(() => null),
        ]);
        
        if (orgData) {
          setOrgProfile({ name: orgData.name, description: orgData.description, approvalStatus: orgData.approvalStatus });
        }
        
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
            // skip
          }
        }

        let requests: MemberRequest[] = [];
        let orgMembers: Array<{ id: string; role: string; joinedAt: string; user: PublicUserProfile }> = [];
        try {
          [requests, orgMembers] = await Promise.all([
            organizationsApi.getMyOrgRequests(),
            organizationsApi.me().then(o => organizationsApi.getMembers(o.id)).catch(() => []),
          ]);
        } catch {
          // Ignore
        }

        if (!cancelled) {
          setEvents(mapped);
          setPendingBookings(allPending);
          setMemberRequests(requests);
          setMembers(orgMembers);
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
        const approvedRequest = memberRequests.find(r => r.id === membershipId);
        if (approvedRequest) {
          setMembers(prev => [...prev, {
            id: membershipId,
            role: "MEMBER",
            joinedAt: new Date().toISOString(),
            user: approvedRequest.user,
          }]);
        }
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
      <div className="min-h-screen bg-[#0A0F1C]">
        <Navbar />
        <div className="pt-24 text-center text-white/60">Loading...</div>
      </div>
    );
  }

  // Show pending approval screen if org is missing or not yet approved.
  // Guarding on anything other than APPROVED prevents the main dashboard
  // from flashing when the /me fetch fails or returns a non-approved profile.
  if (!orgProfile || orgProfile.approvalStatus !== "APPROVED") {
    return (
      <div className="min-h-screen bg-[#0A0F1C]">
        <Navbar />
        <main className="container mx-auto px-4 py-8 pt-24 max-w-4xl">
          <div className="rounded-3xl glass-card p-12 text-center">
            <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center mx-auto mb-6">
              <Clock className="h-10 w-10 text-[#FFD700]" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">Awaiting Approval</h1>
            <p className="text-white/60 mb-6 max-w-md mx-auto">
              Your organization <strong className="text-white">{orgProfile?.name || user?.firstName || "your account"}</strong> is pending admin approval.
              Once approved, you'll be able to create and manage events.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="outline" onClick={() => router.push("/")} className="border-white/20 text-white hover:bg-white/10">
                Back to Home
              </Button>
              <Button onClick={() => window.location.reload()} className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold">
                Check Status
              </Button>
            </div>
            <p className="text-sm text-white/40 mt-8">
              This usually takes 1-2 business days. Contact support if you need assistance.
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0F1C]">
      <Navbar />
      <main className="container mx-auto px-4 py-8 pt-24 max-w-4xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{orgProfile?.name || "Organization Dashboard"}</h1>
            <p className="text-muted-foreground text-sm">
              {orgProfile?.description || "Manage your events, members, and bookings"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push("/organizations")}>
              <Building2 className="w-4 h-4 mr-2" />
              View Public
            </Button>
            <Button onClick={() => router.push("/dashboard/events/create")}>
              <PlusCircle className="w-4 h-4 mr-2" />
              Create Event
            </Button>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex gap-2 mb-6">
          <Button 
            variant={activeTab === "events" ? "default" : "outline"} 
            onClick={() => setActiveTab("events")}
            className="gap-2"
          >
            <CalendarDays className="w-4 h-4" />
            Events ({events.length})
          </Button>
          <Button 
            variant={activeTab === "bookings" ? "default" : "outline"}
            onClick={() => setActiveTab("bookings")}
            className="gap-2"
          >
            <UserPlus className="w-4 h-4" />
            Bookings
            {pendingBookings.length > 0 && (
              <Badge variant="destructive" className="ml-1 text-[10px]">{pendingBookings.length}</Badge>
            )}
          </Button>
          <Button 
            variant={activeTab === "members" ? "default" : "outline"}
            onClick={() => setActiveTab("members")}
            className="gap-2"
          >
            <Users className="w-4 h-4" />
            Members
            {memberRequests.length > 0 && (
              <Badge variant="destructive" className="ml-1 text-[10px]">{memberRequests.length}</Badge>
            )}
          </Button>
        </div>

        {/* Events Tab */}
        {activeTab === "events" && (
          <div className="space-y-6">
            {upcomingEvents.length === 0 && pastEvents.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <CalendarDays className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p>No events yet</p>
                <Button variant="outline" className="mt-4" onClick={() => router.push("/dashboard/events/create")}>
                  Create your first event
                </Button>
              </div>
            ) : (
              <>
                {upcomingEvents.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">Upcoming Events</h3>
                    <div className="grid gap-4 md:grid-cols-2">
                      {upcomingEvents.map((event, i) => (
                        <motion.div
                          key={event.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.04 }}
                          className="bg-card rounded-xl border border-border p-5 flex flex-col shadow-sm"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-semibold">{event.title}</h3>
                            <Badge variant="secondary" className="text-[10px] shrink-0">{event.event_type}</Badge>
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
                            <span className="flex items-center gap-1">
                              <UserPlus className="w-3 h-3" />
                              {(event.max_attendees ?? 0) - event.remaining}/{event.max_attendees} joined
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {pastEvents.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">Past Events</h3>
                    <div className="grid gap-4 md:grid-cols-2 opacity-70">
                      {pastEvents.map((event, i) => (
                        <motion.div
                          key={event.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.04 }}
                          className="bg-card rounded-xl border border-border p-5 flex flex-col shadow-sm"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-semibold">{event.title}</h3>
                            <Badge variant="secondary" className="text-[10px] shrink-0">{event.event_type}</Badge>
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
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === "bookings" && (
          <div className="space-y-4">
            {pendingBookings.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <UserPlus className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p>No pending booking requests</p>
              </div>
            ) : (
              <div className="grid gap-3">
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
                        Wants to join <span className="font-medium text-foreground">{booking.eventTitle}</span>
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
                        Confirm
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
          </div>
        )}

        {/* Members Tab */}
        {activeTab === "members" && (
          <div className="space-y-6">
            {/* Join Requests */}
            {memberRequests.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wide">
                  Join Requests ({memberRequests.length})
                </h3>
                <div className="grid gap-3">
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
                          Approve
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
        )}
      </main>
    </div>
  );
}
