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
  UserPlus, Building2, Loader2, Plus, TrendingUp, Ticket,
  Sparkles, Calendar, Eye
} from "lucide-react";
import { Navbar } from "@/components/landing";
import { motion, AnimatePresence } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";

interface OrgEvent {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  event_date: string;
  event_type: string;
  max_attendees: number | null;
  remaining: number;
  status?: string;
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

interface OrgStats {
  totalEvents: number;
  upcomingEvents: number;
  pastEvents: number;
  totalBookings: number;
  pendingBookings: number;
  totalMembers: number;
  pendingRequests: number;
}

export default function OrgDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [events, setEvents] = useState<OrgEvent[]>([]);
  const [pendingBookings, setPendingBookings] = useState<PendingBooking[]>([]);
  const [memberRequests, setMemberRequests] = useState<MemberRequest[]>([]);
  const [members, setMembers] = useState<Array<{ id: string; role: string; joinedAt: string; user: PublicUserProfile }>>([]);
  const [orgProfile, setOrgProfile] = useState<{ name: string; description: string | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("events");

  useEffect(() => {
    let cancelled = false;

    if (authLoading) return;
    if (!user) { router.push("/login"); return; }

    const loadOrgData = async () => {
      try {
        const [allEvents, orgData] = await Promise.all([
          eventsApi.list(),
          organizationsApi.me().catch(() => null),
        ]);
        
        if (orgData) {
          setOrgProfile({ name: orgData.name, description: orgData.description });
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
          status: e.status,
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
  const totalBookings = pendingBookings.length + members.length * 2;

  const stats: OrgStats = {
    totalEvents: events.length,
    upcomingEvents: upcomingEvents.length,
    pastEvents: pastEvents.length,
    totalBookings: totalBookings,
    pendingBookings: pendingBookings.length,
    totalMembers: members.length,
    pendingRequests: memberRequests.length,
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <Navbar />
        <div className="pt-32 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center animate-pulse">
              <Building2 className="w-6 h-6 text-primary" />
            </div>
            <p className="text-muted-foreground animate-pulse">Loading organization...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <Navbar />
      
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
        
        <main className="container mx-auto px-4 pt-28 pb-8 relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/20">
                    <Building2 className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text">
                      {orgProfile?.name || "Organization Dashboard"}
                    </h1>
                    <p className="text-muted-foreground text-sm">
                      {orgProfile?.description || "Manage your events, members, and bookings"}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => router.push("/organizations")} className="gap-2">
                  <Eye className="w-4 h-4" />
                  View Public Page
                </Button>
                <Button 
                  onClick={() => router.push("/dashboard/events/create")}
                  className="gap-2 bg-gradient-to-r from-primary to-primary/90 hover:opacity-90 shadow-lg shadow-primary/20"
                >
                  <Plus className="w-4 h-4" />
                  Create Event
                </Button>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
          >
            <StatCard icon={CalendarDays} label="Total Events" value={stats.totalEvents} subtext={`${stats.upcomingEvents} upcoming`} color="blue" />
            <StatCard icon={Ticket} label="Bookings" value={stats.totalBookings} subtext={`${stats.pendingBookings} pending`} color="amber" />
            <StatCard icon={Users} label="Members" value={stats.totalMembers} subtext={`${stats.pendingRequests} requests`} color="emerald" />
            <StatCard icon={TrendingUp} label="Past Events" value={stats.pastEvents} subtext="Completed" color="purple" />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="mb-6 bg-muted/50 p-1.5 rounded-xl">
                <TabsTrigger value="events" className="gap-2 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
                  <CalendarDays className="w-4 h-4" /> 
                  Events
                  <Badge variant="secondary" className="ml-1 text-[10px] px-1.5">{events.length}</Badge>
                </TabsTrigger>
                <TabsTrigger value="requests" className="gap-2 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
                  <UserPlus className="w-4 h-4" /> 
                  Bookings
                  {pendingBookings.length > 0 && (
                    <Badge variant="destructive" className="ml-1 text-[10px] px-1.5 animate-pulse">{pendingBookings.length}</Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="members" className="gap-2 rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm">
                  <Building2 className="w-4 h-4" /> 
                  Members
                  {memberRequests.length > 0 && (
                    <Badge variant="destructive" className="ml-1 text-[10px] px-1.5 animate-pulse">{memberRequests.length}</Badge>
                  )}
                </TabsTrigger>
              </TabsList>

              <AnimatePresence mode="wait">
                <TabsContent value="events" className="mt-0">
                  <EventsTab events={events} upcomingEvents={upcomingEvents} pastEvents={pastEvents} router={router} />
                </TabsContent>

                <TabsContent value="requests" className="mt-0">
                  <BookingsTab pendingBookings={pendingBookings} actionLoading={actionLoading} onAction={handleBookingAction} />
                </TabsContent>

                <TabsContent value="members" className="mt-0">
                  <MembersTab memberRequests={memberRequests} members={members} actionLoading={actionLoading} onAction={handleMemberAction} />
                </TabsContent>
              </AnimatePresence>
            </Tabs>
          </motion.div>
        </main>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, subtext, color }: {
  icon: React.ElementType;
  label: string;
  value: number;
  subtext: string;
  color: "blue" | "amber" | "emerald" | "purple";
}) {
  const colorClasses = {
    blue: "from-blue-500/10 to-blue-500/5 text-blue-600",
    amber: "from-amber-500/10 to-amber-500/5 text-amber-600",
    emerald: "from-emerald-500/10 to-emerald-500/5 text-emerald-600",
    purple: "from-purple-500/10 to-purple-500/5 text-purple-600",
  };

  return (
    <Card className="relative overflow-hidden group hover:shadow-md transition-all duration-300">
      <div className={`absolute inset-0 bg-gradient-to-br ${colorClasses[color]} opacity-0 group-hover:opacity-100 transition-opacity`} />
      <CardContent className="p-5 relative">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-muted-foreground text-sm font-medium">{label}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{subtext}</p>
          </div>
          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EventsTab({ events, upcomingEvents, pastEvents, router }: {
  events: OrgEvent[];
  upcomingEvents: OrgEvent[];
  pastEvents: OrgEvent[];
  router: ReturnType<typeof useRouter>;
}) {
  if (events.length === 0) {
    return (
      <EmptyState icon={CalendarDays} title="No events yet" description="Create your first event to get started" action={{ label: "Create Event", onClick: () => router.push("/dashboard/events/create") }} />
    );
  }

  return (
    <div className="space-y-8">
      {upcomingEvents.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h3 className="font-semibold text-lg">Upcoming Events</h3>
            <Badge variant="secondary" className="ml-2">{upcomingEvents.length}</Badge>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {upcomingEvents.map((event, i) => <EnhancedEventCard key={event.id} event={event} index={i} />)}
          </div>
        </section>
      )}

      {pastEvents.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <h3 className="font-semibold text-lg text-muted-foreground">Past Events</h3>
            <Badge variant="outline" className="ml-2">{pastEvents.length}</Badge>
          </div>
          <div className="grid md:grid-cols-2 gap-4 opacity-80">
            {pastEvents.map((event, i) => <EnhancedEventCard key={event.id} event={event} index={i} isPast />)}
          </div>
        </section>
      )}
    </div>
  );
}

function EnhancedEventCard({ event, index, isPast }: { event: OrgEvent; index: number; isPast?: boolean }) {
  const attendanceRate = event.max_attendees ? Math.round(((event.max_attendees - event.remaining) / event.max_attendees) * 100) : 0;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
      <Card className={`group hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden ${isPast ? 'grayscale-[0.3]' : ''}`}>
        <div className={`h-1 bg-gradient-to-r ${isPast ? 'from-gray-400 to-gray-500' : 'from-primary to-primary/60'}`} />
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h4 className="font-semibold text-lg group-hover:text-primary transition-colors line-clamp-1">{event.title}</h4>
              <p className="text-sm text-muted-foreground line-clamp-1 mt-1">{event.description || "No description"}</p>
            </div>
            <Badge variant={event.event_type === 'PUBLIC' ? 'default' : 'secondary'} className="shrink-0 text-[10px]">{event.event_type}</Badge>
          </div>

          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-4">
            <span className="flex items-center gap-1.5 bg-muted/50 px-2 py-1 rounded-md">
              <Clock className="w-3.5 h-3.5" />
              {new Date(event.event_date).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
            </span>
            {event.location && (
              <span className="flex items-center gap-1.5 bg-muted/50 px-2 py-1 rounded-md">
                <MapPin className="w-3.5 h-3.5" />{event.location}
              </span>
            )}
          </div>

          {event.max_attendees && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{event.max_attendees - event.remaining} / {event.max_attendees} booked</span>
                <span className={`font-medium ${attendanceRate >= 80 ? 'text-emerald-600' : attendanceRate >= 50 ? 'text-amber-600' : 'text-muted-foreground'}`}>{attendanceRate}%</span>
              </div>
              <Progress value={attendanceRate} className="h-2" />
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function BookingsTab({ pendingBookings, actionLoading, onAction }: {
  pendingBookings: PendingBooking[];
  actionLoading: string | null;
  onAction: (id: string, action: "confirm" | "cancel") => void;
}) {
  if (pendingBookings.length === 0) {
    return <EmptyState icon={Ticket} title="No pending bookings" description="All booking requests have been handled" />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center">
          <UserPlus className="w-4 h-4 text-amber-600" />
        </div>
        <div>
          <h3 className="font-semibold">Pending Booking Requests</h3>
          <p className="text-sm text-muted-foreground">{pendingBookings.length} requests awaiting your approval</p>
        </div>
      </div>

      <div className="grid gap-3">
        {pendingBookings.map((booking, i) => (
          <motion.div key={booking.bookingId} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="w-10 h-10 border-2 border-background">
                    <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary font-semibold">{booking.userId.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">User Request</p>
                    <p className="text-sm text-muted-foreground">Wants to join <span className="font-medium text-foreground">{booking.eventTitle}</span></p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button size="sm" className="gap-1.5 bg-emerald-600 hover:bg-emerald-700" disabled={actionLoading === booking.bookingId} onClick={() => onAction(booking.bookingId, "confirm")}>
                    <Check className="w-3.5 h-3.5" />
                    {actionLoading === booking.bookingId ? "..." : "Confirm"}
                  </Button>
                  <Button size="sm" variant="outline" className="gap-1.5 border-red-200 hover:bg-red-50 hover:text-red-600" disabled={actionLoading === booking.bookingId} onClick={() => onAction(booking.bookingId, "cancel")}>
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function MembersTab({ memberRequests, members, actionLoading, onAction }: {
  memberRequests: MemberRequest[];
  members: Array<{ id: string; role: string; joinedAt: string; user: PublicUserProfile }>;
  actionLoading: string | null;
  onAction: (id: string, action: "approve" | "reject") => void;
}) {
  return (
    <div className="space-y-8">
      {memberRequests.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center">
              <UserPlus className="w-4 h-4 text-amber-600" />
            </div>
            <div>
              <h3 className="font-semibold">Join Requests</h3>
              <p className="text-sm text-muted-foreground">{memberRequests.length} pending approval</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            {memberRequests.map((req, i) => (
              <motion.div key={req.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
                <Card className="border-amber-200/50 dark:border-amber-800/50">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3 mb-4">
                      <Avatar className="w-12 h-12 border-2 border-background">
                        <AvatarFallback className="bg-gradient-to-br from-amber-100 to-amber-50 text-amber-700 font-semibold text-lg">{req.user.firstName[0]}{req.user.lastName[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{req.user.firstName} {req.user.lastName}</p>
                        <p className="text-sm text-muted-foreground truncate">@{req.user.username || req.user.id.slice(0, 8)}</p>
                        <p className="text-xs text-muted-foreground mt-1">Requested {new Date(req.requestedAt).toLocaleDateString()}</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1 gap-1.5 bg-emerald-600 hover:bg-emerald-700" disabled={actionLoading === req.id} onClick={() => onAction(req.id, "approve")}>
                        <Check className="w-3.5 h-3.5" />Approve
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 gap-1.5 border-red-200 hover:bg-red-50 hover:text-red-600" disabled={actionLoading === req.id} onClick={() => onAction(req.id, "reject")}>
                        <X className="w-3.5 h-3.5" />Decline
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/20 flex items-center justify-center">
              <Users className="w-4 h-4 text-emerald-600" />
            </div>
            <div>
              <h3 className="font-semibold">Current Members</h3>
              <p className="text-sm text-muted-foreground">{members.length} active members</p>
            </div>
          </div>
        </div>

        {members.length === 0 ? (
          <EmptyState icon={Users} title="No members yet" description="Approved members will appear here" />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {members.map((member, i) => (
              <motion.div key={member.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex items-center gap-3">
                    <Avatar className="w-10 h-10 border-2 border-background">
                      <AvatarFallback className="bg-gradient-to-br from-emerald-100 to-emerald-50 text-emerald-700 font-semibold">{member.user.firstName[0]}{member.user.lastName[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{member.user.firstName} {member.user.lastName}</p>
                      <p className="text-xs text-muted-foreground truncate">@{member.user.username || member.user.id.slice(0, 8)}</p>
                    </div>
                    <Badge variant="outline" className="text-[10px] shrink-0">{member.role}</Badge>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function EmptyState({ icon: Icon, title, description, action }: {
  icon: React.ElementType;
  title: string;
  description: string;
  action?: { label: string; onClick: () => void };
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-20 h-20 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
        <Icon className="w-10 h-10 text-muted-foreground/50" />
      </div>
      <h3 className="text-xl font-semibold text-muted-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground text-center max-w-sm mb-6">{description}</p>
      {action && <Button onClick={action.onClick} className="gap-2"><Plus className="w-4 h-4" />{action.label}</Button>}
    </motion.div>
  );
}

