"use client";

// Organization owner's dashboard.
//
// Shows the org's events (published + drafts), membership requests
// waiting for approval, the current member roster with leave/kick
// actions, and quick links to create a new event. If the user isn't
// an org owner (or the org is still pending admin approval) we bounce
// them out to the regular dashboard instead.

import { useEffect, useState } from "react";
import { eventsApi, organizationsApi, type BackendEvent, type PublicUserProfile } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { CalendarDays, MapPin, Users, Check, X, Building2, PlusCircle, Trash2, Loader2, Clock, ArrowRight, Calendar, Ticket, TrendingUp, CalendarX, Globe } from "lucide-react";
import { Navbar } from "@/components/landing";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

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

interface MemberRequest {
  id: string;
  user: PublicUserProfile;
  requestedAt: string;
}

export default function OrgDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [events, setEvents] = useState<OrgEvent[]>([]);
  const [memberRequests, setMemberRequests] = useState<MemberRequest[]>([]);
  const [members, setMembers] = useState<Array<{ id: string; role: string; joinedAt: string; user: PublicUserProfile }>>([]);
  const [orgProfile, setOrgProfile] = useState<{ name: string; description: string | null; approvalStatus?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"events" | "members">("events");

  useEffect(() => {
    let cancelled = false;

    if (authLoading) return;
    if (!user) { router.push("/login"); return; }
    // Redirect non-organizers to regular dashboard
    if (!user.isOrganizer) { router.push("/dashboard"); return; }

    const loadOrgData = async () => {
      try {
        const [organizerEvents, orgData] = await Promise.all([
          eventsApi.listByOrganizer(user.id).catch(() => []),
          organizationsApi.me().catch((err) => {
            console.error("Failed to fetch org profile:", err);
            toast.error("Could not load organization profile");
            return null;
          }),
        ]);
        
        if (orgData) {
          setOrgProfile({ name: orgData.name, description: orgData.description, approvalStatus: orgData.approvalStatus });
        }
        
        const mapped: OrgEvent[] = (organizerEvents || []).map((event: BackendEvent) => ({
          id: event.id,
          title: event.title,
          description: event.description,
          location: event.location,
          event_date: event.startTime,
          event_type: event.type,
          max_attendees: event.capacity,
          remaining: event.remainingCapacity ?? 0,
          status: event.status,
        }));

        let requests: MemberRequest[] = [];
        let orgMembers: Array<{ id: string; role: string; joinedAt: string; user: PublicUserProfile }> = [];
        if (orgData) {
          try {
            [requests, orgMembers] = await Promise.all([
              organizationsApi.getMyOrgRequests(),
              organizationsApi.getMembers(orgData.id).catch(() => []),
            ]);
          } catch {
            // Ignore membership panel errors without blocking the dashboard
          }
        }

        if (!cancelled) {
          setEvents(mapped);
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

  const handleDeleteEvent = async (eventId: string) => {
    if (!window.confirm("Are you sure you want to delete this event? This action cannot be undone.")) {
      return;
    }
    setActionLoading(eventId);
    try {
      await eventsApi.remove(eventId);
      toast.success("Event deleted successfully");
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete event");
    }
    setActionLoading(null);
  };

  const handleCancelEvent = async (eventId: string, title: string) => {
    if (!window.confirm(`Are you sure you want to cancel "${title}"? All attendees will be notified.`)) {
      return;
    }
    setActionLoading(eventId);
    try {
      await eventsApi.cancel(eventId);
      setEvents((prev) => prev.map((e) => (e.id === eventId ? { ...e, status: 'CANCELLED' } : e)));
      toast.success("Event cancelled. All attendees have been notified.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to cancel event");
    }
    setActionLoading(null);
  };

  const handlePublishEvent = async (eventId: string) => {
    setActionLoading(eventId);
    try {
      await eventsApi.publish(eventId);
      setEvents((prev) => prev.map((e) => (e.id === eventId ? { ...e, status: 'PUBLISHED' } : e)));
      toast.success("Event published successfully!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to publish event");
    }
    setActionLoading(null);
  };

  const upcomingEvents = events.filter((e) => new Date(e.event_date) >= new Date());
  const pastEvents = events.filter((e) => new Date(e.event_date) < new Date());

  // Show loading while auth is loading OR while redirecting non-organizers
  if (loading || authLoading || !user?.isOrganizer) {
    return (
      <div className="min-h-screen bg-[#1a100a]">
        <Navbar />
        <div className="pt-24 text-center text-white/60">Loading...</div>
      </div>
    );
  }

  // Show pending approval screen if org is missing or not yet approved.
  // Guarding on anything other than APPROVED prevents the main dashboard
  // from flashing when the /me fetch fails or returns a non-approved profile.
  if (!orgProfile || orgProfile.approvalStatus !== "APPROVED") {
    const isNewSignup = !orgProfile;
    return (
      <div className="min-h-screen bg-[#1a100a]">
        <Navbar />
        <main className="container mx-auto px-4 py-8 pt-24 max-w-4xl">
          <div className="rounded-3xl glass-card p-12 text-center">
            <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center mx-auto mb-6">
              <Clock className="h-10 w-10 text-[#FFD700]" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">
              {isNewSignup ? "Organization Registration Successful" : "Awaiting Approval"}
            </h1>
            <p className="text-white/60 mb-6 max-w-md mx-auto">
              {isNewSignup ? (
                <>
                  Your organization{" "}
                  <strong className="text-white">
                    {user?.firstName || "your account"}
                  </strong>{" "}
                  has been created and is pending admin approval. Once approved,
                  you&apos;ll be able to create and manage events.
                </>
              ) : (
                <>
                  Your organization{" "}
                  <strong className="text-white">{orgProfile?.name}</strong> is
                  pending admin approval. Once approved, you&apos;ll be able to
                  create and manage events.
                </>
              )}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="outline" onClick={() => router.push("/")} className="border-white/20 text-white hover:bg-white/10">
                Back to Home
              </Button>
              <Button onClick={() => window.location.reload()} className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#1a100a] font-bold">
                Check Status
              </Button>
            </div>
            <p className="text-sm text-white/40 mt-8">
              {isNewSignup ? "Please wait while an admin reviews your application. This usually takes 1-2 business days." : "This usually takes 1-2 business days. Contact support if you need assistance."}
            </p>
          </div>
        </main>
      </div>
    );
  }

  // Calculate stats
  const totalAttendees = events.reduce((acc, e) => {
    // If capacity is set, calculate booked spots; otherwise assume 0
    if (e.max_attendees != null) {
      return acc + (e.max_attendees - e.remaining);
    }
    return acc;
  }, 0);

  return (
    <div className="min-h-screen bg-[#1a100a]">
      <Navbar />
      <main className="container mx-auto px-4 py-8 pt-24 max-w-6xl">
        {/* Hero Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 rounded-3xl glass-card p-8 md:p-10 relative overflow-hidden"
        >
          {/* Background gradient decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#FFD700]/10 to-[#FF6B35]/10 rounded-full blur-3xl" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center shadow-lg shadow-[#FFD700]/20">
                <Building2 className="h-8 w-8 text-[#1a100a]" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">{orgProfile?.name || "Organization"}</h1>
                <p className="text-white/60 mt-1 max-w-md">
                  {orgProfile?.description || "Manage your events and community"}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button 
                onClick={() => router.push("/dashboard/events/create")}
                className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#1a100a] font-bold rounded-full px-6"
              >
                <PlusCircle className="w-4 h-4 mr-2" />
                Create Event
              </Button>
            </div>
          </div>

          {/* Stats Row */}
          <div className="relative z-10 mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="flex items-center gap-2 text-white/60 text-sm mb-1">
                <Calendar className="w-4 h-4" />
                Total Events
              </div>
              <p className="text-2xl font-bold text-white">{events.length}</p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="flex items-center gap-2 text-white/60 text-sm mb-1">
                <TrendingUp className="w-4 h-4" />
                Upcoming
              </div>
              <p className="text-2xl font-bold text-white">{upcomingEvents.length}</p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="flex items-center gap-2 text-white/60 text-sm mb-1">
                <Ticket className="w-4 h-4" />
                Total Bookings
              </div>
              <p className="text-2xl font-bold text-white">{totalAttendees}</p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="flex items-center gap-2 text-white/60 text-sm mb-1">
                <Users className="w-4 h-4" />
                Members
              </div>
              <p className="text-2xl font-bold text-white">{members.length}</p>
            </div>
          </div>
        </motion.div>

        {/* Modern Tab Navigation */}
        <div className="mb-8">
          <div className="flex p-1 rounded-full bg-white/5 border border-white/10 w-fit">
            <button
              onClick={() => setActiveTab("events")}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all",
                activeTab === "events"
                  ? "bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-[#1a100a]"
                  : "text-white/60 hover:text-white"
              )}
            >
              <CalendarDays className="w-4 h-4" />
              Events
              <Badge variant="secondary" className="ml-1 bg-[#1a100a]/20 text-[#1a100a] text-[10px]">
                {events.length}
              </Badge>
            </button>
            <button
              onClick={() => setActiveTab("members")}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all",
                activeTab === "members"
                  ? "bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-[#1a100a]"
                  : "text-white/60 hover:text-white"
              )}
            >
              <Users className="w-4 h-4" />
              Members
              {memberRequests.length > 0 && (
                <span className="ml-1 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">
                  {memberRequests.length}
                </span>
              )}
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "events" && (
            <motion.div
              key="events"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {upcomingEvents.length === 0 && pastEvents.length === 0 ? (
                <div className="rounded-3xl glass-card p-16 text-center">
                  <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center mx-auto mb-6">
                    <Calendar className="h-10 w-10 text-[#FFD700]" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">No events yet</h3>
                  <p className="text-white/60 mb-6">Create your first event to get started</p>
                  <Button 
                    onClick={() => router.push("/dashboard/events/create")}
                    className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#1a100a] font-bold rounded-full px-8"
                  >
                    <PlusCircle className="w-4 h-4 mr-2" />
                    Create Event
                  </Button>
                </div>
              ) : (
                <>
                  {upcomingEvents.length > 0 && (
                    <section>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-white">Upcoming Events</h3>
                        <Badge variant="outline" className="border-[#FFD700]/50 text-[#FFD700]">
                          {upcomingEvents.length} events
                        </Badge>
                      </div>
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {upcomingEvents.map((event, i) => (
                          <motion.div
                            key={event.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="group rounded-2xl glass-card border border-white/10 p-5 hover:border-[#FFD700]/30 transition-all cursor-pointer"
                            onClick={() => router.push(`/events/${event.id}`)}
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex gap-2">
                                <Badge className={cn(
                                  "text-[10px] font-bold",
                                  event.event_type === "PUBLIC" 
                                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" 
                                    : "bg-purple-500/20 text-purple-400 border-purple-500/30"
                                )}>
                                  {event.event_type}
                                </Badge>
                                {event.status === 'DRAFT' && (
                                  <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-[10px] font-bold">
                                    Draft
                                  </Badge>
                                )}
                                {event.status === 'PUBLISHED' && (
                                  <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[10px] font-bold">
                                    Published
                                  </Badge>
                                )}
                                {event.status === 'CANCELLED' && (
                                  <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-[10px] font-bold">
                                    Cancelled
                                  </Badge>
                                )}
                              </div>
                              <div className="flex gap-1">
                                {event.status === 'DRAFT' && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      void handlePublishEvent(event.id);
                                    }}
                                    disabled={actionLoading === event.id}
                                    className="p-2 rounded-xl bg-gradient-to-br from-emerald-500/20 to-green-500/20 text-emerald-400 hover:from-emerald-500/30 hover:to-green-500/30 border border-emerald-500/30 transition-all"
                                    title="Publish event"
                                  >
                                    <Globe className="w-4 h-4" />
                                  </button>
                                )}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCancelEvent(event.id, event.title);
                                  }}
                                  disabled={actionLoading === event.id || event.status === 'CANCELLED'}
                                  className="p-2 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 text-amber-400 hover:from-amber-500/30 hover:to-orange-500/30 border border-amber-500/30 transition-all opacity-0 group-hover:opacity-100"
                                  title="Cancel event"
                                >
                                  <CalendarX className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteEvent(event.id);
                                  }}
                                  disabled={actionLoading === event.id}
                                  className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100"
                                  title="Delete event"
                                >
                                  {actionLoading === event.id ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <Trash2 className="w-4 h-4" />
                                  )}
                                </button>
                              </div>
                            </div>
                            <h4 className="font-semibold text-white mb-2 line-clamp-1">{event.title}</h4>
                            <p className="text-sm text-white/50 mb-4 line-clamp-2">{event.description || "No description"}</p>
                            
                            <div className="space-y-2 text-sm text-white/60">
                              <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-[#FFD700]" />
                                {new Date(event.event_date).toLocaleDateString(undefined, { 
                                  month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" 
                                })}
                              </div>
                              {event.location && (
                                <div className="flex items-center gap-2">
                                  <MapPin className="w-4 h-4 text-[#FFD700]" />
                                  <span className="line-clamp-1">{event.location}</span>
                                </div>
                              )}
                            </div>
                            
                            <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                              <div className="flex items-center gap-2 text-sm">
                                <Ticket className="w-4 h-4 text-white/40" />
                                <span className="text-white/60">
                                  {(event.max_attendees ?? 0) - event.remaining} / {event.max_attendees ?? "∞"}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 text-[#FFD700] text-sm font-medium">
                                View <ArrowRight className="w-4 h-4" />
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </section>
                  )}

                  {pastEvents.length > 0 && (
                    <section>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-white/60">Past Events</h3>
                        <Badge variant="outline" className="border-white/20 text-white/60">
                          {pastEvents.length} events
                        </Badge>
                      </div>
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {pastEvents.map((event, i) => (
                          <motion.div
                            key={event.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="group rounded-2xl bg-white/5 border border-white/5 p-5 hover:border-white/10 transition-all opacity-70 hover:opacity-100 cursor-pointer"
                            onClick={() => router.push(`/events/${event.id}`)}
                          >
                            <div className="flex items-start justify-between mb-3">
                              <Badge variant="secondary" className="text-[10px] bg-white/10 text-white/60">
                                {event.event_type}
                              </Badge>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteEvent(event.id);
                                }}
                                disabled={actionLoading === event.id}
                                className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                                title="Delete event"
                              >
                                {actionLoading === event.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Trash2 className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                            <h4 className="font-medium text-white/80 mb-2 line-clamp-1">{event.title}</h4>
                            <div className="flex items-center gap-2 text-sm text-white/50">
                              <Calendar className="w-4 h-4" />
                              {new Date(event.event_date).toLocaleDateString(undefined, { 
                                month: "short", day: "numeric" 
                              })}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </section>
                  )}
                </>
              )}
            </motion.div>
          )}

          {activeTab === "members" && (
            <motion.div
              key="members"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {/* Join Requests */}
              {memberRequests.length > 0 && (
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      Join Requests
                      <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-xs font-bold">
                        {memberRequests.length}
                      </span>
                    </h3>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    {memberRequests.map((req, i) => (
                      <motion.div
                        key={req.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="rounded-2xl glass-card border border-white/10 p-5 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center">
                            <span className="text-lg font-bold text-[#FFD700]">
                              {req.user.firstName?.[0] || req.user.username?.[0] || "U"}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-white">{req.user.firstName} {req.user.lastName}</p>
                            <p className="text-sm text-white/50">@{req.user.username || req.user.id.slice(0, 8)}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleMemberAction(req.id, "approve")}
                            disabled={actionLoading === req.id}
                            className="bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border-0"
                          >
                            {actionLoading === req.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleMemberAction(req.id, "reject")}
                            disabled={actionLoading === req.id}
                            className="border-white/10 text-white/60 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}

              {/* Current Members */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Current Members</h3>
                  <Badge variant="outline" className="border-[#FFD700]/50 text-[#FFD700]">
                    {members.length} members
                  </Badge>
                </div>
                {members.length === 0 ? (
                  <div className="rounded-3xl glass-card p-16 text-center border-dashed border-white/20">
                    <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center mx-auto mb-6">
                      <Users className="h-10 w-10 text-[#FFD700]" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No members yet</h3>
                    <p className="text-white/60">Members will appear here once they join your organization</p>
                  </div>
                ) : (
                  <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {members.map((member, i) => (
                      <motion.div
                        key={member.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className="rounded-2xl glass-card border border-white/10 p-4 flex items-center gap-4"
                      >
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center shrink-0">
                          <span className="text-lg font-bold text-[#FFD700]">
                            {member.user.firstName?.[0] || member.user.username?.[0] || "U"}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-white truncate">{member.user.firstName} {member.user.lastName}</p>
                          <p className="text-sm text-white/50 truncate">@{member.user.username || member.user.id.slice(0, 8)}</p>
                        </div>
                        <Badge className={cn(
                          "text-[10px] font-bold",
                          member.role === "OWNER" 
                            ? "bg-[#FFD700]/20 text-[#FFD700] border-[#FFD700]/30"
                            : "bg-white/10 text-white/60 border-white/20"
                        )}>
                          {member.role}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                )}
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
