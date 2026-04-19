"use client";

// Organization owner's dashboard.
//
// Shows the org's events (published + drafts), membership requests
// waiting for approval, the current member roster with leave/kick
// actions, and quick links to create a new event. If the user isn't
// an org owner we bounce them out to the regular dashboard instead.
// Note: Organizations are now auto-approved, no admin approval needed.

import { useEffect, useState } from "react";
import { eventsApi, organizationsApi, type BackendEvent, type PublicUserProfile } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { CalendarDays, Users, Building2, PlusCircle, Calendar } from "lucide-react";
import { Navbar } from "@/components/landing";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { logError } from "@/lib/logger";

import { OrgEventCard, type OrgEvent } from "./_components/OrgEventCard";
import { JoinRequestCard, MemberCard, EmptyMembersState, type MemberRequest } from "./_components/MemberCards";
import { OrgStats } from "./_components/OrgStats";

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
    // SUPER_ADMINs and non-organizers don't have an org profile
    if (user.role === "SUPER_ADMIN" || !user.isOrganizer) { router.push("/dashboard"); return; }

    const loadOrgData = async () => {
      try {
        const [organizerEvents, orgData] = await Promise.all([
          eventsApi.listByOrganizer(user.id).catch(() => []),
          organizationsApi.me().catch((err) => {
            logError("Failed to fetch org profile:", err);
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

  // Show loading while auth is loading OR while redirecting
  if (loading || authLoading || !user?.isOrganizer || user?.role === "SUPER_ADMIN") {
    return (
      <div className="min-h-screen bg-[var(--color-bg)]">
        <Navbar />
        <div className="pt-24 text-center text-white/60">Loading...</div>
      </div>
    );
  }

  // Show create org prompt if org profile is missing.
  if (!orgProfile) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)]">
        <Navbar />
        <main className="container mx-auto px-4 py-8 pt-24 max-w-4xl">
          <div className="rounded-3xl glass-card p-12 text-center">
            <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center mx-auto mb-6">
              <Building2 className="h-10 w-10 text-[var(--color-accent)]" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">
              Create Your Organization
            </h1>
            <p className="text-white/60 mb-6 max-w-md mx-auto">
              Set up your organization profile to start creating and managing events.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="outline" onClick={() => router.push("/")} className="border-white/20 text-white hover:bg-white/10">
                Back to Home
              </Button>
              <Button onClick={() => router.push("/signup/organization")} className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold">
                Create Organization
              </Button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <Navbar />
      <main className="container mx-auto px-4 py-8 pt-24 max-w-6xl">
        {/* Hero Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 rounded-3xl glass-card p-8 md:p-10 relative overflow-hidden"
        >
          {/* Background gradient decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[var(--color-accent)]/10 to-[var(--color-accent-strong)]/10 rounded-full blur-3xl" />
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center shadow-lg shadow-[var(--color-accent)]/20">
                <Building2 className="h-8 w-8 text-[var(--color-accent-contrast)]" />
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
                className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold rounded-full px-6"
              >
                <PlusCircle className="w-4 h-4 mr-2" />
                Create Event
              </Button>
            </div>
          </div>

          <OrgStats events={events} upcomingCount={upcomingEvents.length} memberCount={members.length} />
        </motion.div>

        {/* Modern Tab Navigation */}
        <div className="mb-8">
          <div className="flex p-1 rounded-full bg-white/5 border border-white/10 w-fit">
            <button
              onClick={() => setActiveTab("events")}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all",
                activeTab === "events"
                  ? "bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)]"
                  : "text-white/60 hover:text-white"
              )}
            >
              <CalendarDays className="w-4 h-4" />
              Events
              <Badge variant="secondary" className="ml-1 bg-[var(--color-bg)]/20 text-[var(--color-accent-contrast)] text-[10px]">
                {events.length}
              </Badge>
            </button>
            <button
              onClick={() => setActiveTab("members")}
              className={cn(
                "flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all",
                activeTab === "members"
                  ? "bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)]"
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
                  <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center mx-auto mb-6">
                    <Calendar className="h-10 w-10 text-[var(--color-accent)]" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">No events yet</h3>
                  <p className="text-white/60 mb-6">Create your first event to get started</p>
                  <Button 
                    onClick={() => router.push("/dashboard/events/create")}
                    className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold rounded-full px-8"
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
                        <Badge variant="outline" className="border-[var(--color-accent)]/50 text-[var(--color-accent)]">
                          {upcomingEvents.length} events
                        </Badge>
                      </div>
                      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {upcomingEvents.map((event, i) => (
                          <OrgEventCard
                            key={event.id}
                            event={event}
                            index={i}
                            actionLoading={actionLoading}
                            variant="upcoming"
                            onPublish={handlePublishEvent}
                            onCancel={handleCancelEvent}
                            onDelete={handleDeleteEvent}
                          />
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
                          <OrgEventCard
                            key={event.id}
                            event={event}
                            index={i}
                            actionLoading={actionLoading}
                            variant="past"
                            onPublish={handlePublishEvent}
                            onCancel={handleCancelEvent}
                            onDelete={handleDeleteEvent}
                          />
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
                      <JoinRequestCard
                        key={req.id}
                        request={req}
                        index={i}
                        actionLoading={actionLoading}
                        onAction={handleMemberAction}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Current Members */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Current Members</h3>
                  <Badge variant="outline" className="border-[var(--color-accent)]/50 text-[var(--color-accent)]">
                    {members.length} members
                  </Badge>
                </div>
                {members.length === 0 ? (
                  <EmptyMembersState />
                ) : (
                  <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {members.map((member, i) => (
                      <MemberCard key={member.id} member={member} index={i} />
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
