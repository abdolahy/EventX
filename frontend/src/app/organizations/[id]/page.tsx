"use client";

// Public organization profile page.
//
// Shows the org's header, a grid of its events, and the member list.
// Visitors who aren't a member see a "Request to join" button, pending
// requesters see "Requested", existing members see "Leave". The three
// relations (org, events, members) are fetched in parallel so the
// initial paint is a single waterfall step.

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  organizationsApi,
  eventsApi,
  type OrganizationProfile,
  type BackendEvent,
  type PublicUserProfile,
} from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Building2, Users, ArrowLeft, Calendar, UserPlus, Loader2, CheckCircle, Clock, MapPin, Ban, ShieldCheck } from "lucide-react";
import { Navbar, Footer } from "@/components/landing";
import { motion } from "framer-motion";
import { SignupModal } from "@/components/SignupModal";

interface OrgDetail extends OrganizationProfile {
  events: BackendEvent[];
  members: PublicUserProfile[];
  isMember?: boolean;
  membershipStatus?: "PENDING" | "APPROVED" | null;
}

export default function OrganizationDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [org, setOrg] = useState<OrgDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [cancellingEventId, setCancellingEventId] = useState<string | null>(null);

  useEffect(() => {
    // Wait for auth to finish loading before fetching membership status
    if (authLoading) return;

    let cancelled = false;

    const loadOrg = async () => {
      try {
        const orgData = await organizationsApi.getById(id);

        const [orgEvents, orgMembers] = await Promise.all([
          eventsApi.listByOrganizer(orgData.userId).catch(() => []),
          organizationsApi.getMembers(id).catch(() => []),
        ]);

        let isMember = false;
        let membershipStatus: "PENDING" | "APPROVED" | null = null;
        
        if (user) {
          try {
            const memberships = await organizationsApi.getMyMemberships();
            const myMembership = memberships.find(m => m.organizationId === id);
            if (myMembership) {
              isMember = myMembership.status === "APPROVED";
              membershipStatus = myMembership.status as "PENDING" | "APPROVED";
            }
          } catch {
            // Ignore error
          }
        }

        if (!cancelled) {
          setOrg({
            ...orgData,
            events: orgEvents,
            members: orgMembers.map((member) => member.user),
            isMember,
            membershipStatus,
          });
        }
      } catch {
        toast.error("Failed to load organization");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadOrg();

    return () => {
      cancelled = true;
    };
  }, [id, user, authLoading]);

  const handleJoin = async () => {
    if (!user) {
      setShowSignup(true);
      return;
    }

    setJoining(true);
    try {
      await organizationsApi.requestJoin(id);
      toast.success("Join request sent! Waiting for approval.");
      setOrg(prev => prev ? { ...prev, membershipStatus: "PENDING" } : null);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to join organization");
    } finally {
      setJoining(false);
    }
  };

  const isOwner = user?.id === org?.userId;
  const isAdmin = user?.role === "SUPER_ADMIN";
  const upcomingEvents = org?.events.filter(e => new Date(e.startTime) >= new Date()) || [];
  const pastEvents = org?.events.filter(e => new Date(e.startTime) < new Date()) || [];

  const handleAdminCancelEvent = async (eventId: string, title: string) => {
    if (!window.confirm(`Cancel "${title}"? Attendees will be notified and bookings cancelled.`)) {
      return;
    }
    setCancellingEventId(eventId);
    try {
      await eventsApi.cancel(eventId);
      toast.success("Event cancelled");
      setOrg((prev) =>
        prev
          ? {
              ...prev,
              events: prev.events.map((e) =>
                e.id === eventId ? { ...e, status: "CANCELLED" } : e,
              ),
            }
          : prev,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to cancel event");
    } finally {
      setCancellingEventId(null);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)]/50 to-[var(--color-surface-soft)]/30" />
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 rounded-full blur-[120px]" />
        <Navbar />
        <div className="relative z-10 pt-24 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[var(--color-accent)]" />
        </div>
      </div>
    );
  }

  if (!org) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)]/50 to-[var(--color-surface-soft)]/30" />
        <Navbar />
        <div className="relative z-10 pt-24 text-center">
          <p className="text-white/60">Organization not found</p>
          <Button onClick={() => router.push("/organizations")} className="mt-4">
            Back to Organizations
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)]/50 to-[var(--color-surface-soft)]/30" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[var(--color-accent-strong)]/10 rounded-full blur-[100px]" />
      
      <Navbar />
      <main className="flex-1 pt-20 pb-16 relative z-10">
        <div className="container mx-auto px-4 max-w-5xl">
          {/* Back Button */}
          <div className="mb-6">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/organizations")}
              className="border-white/20 text-white/70 hover:bg-white/10"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Organizations
            </Button>
          </div>

          {/* Org Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-3xl border border-white/10 p-8 mb-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center shrink-0">
                  <Building2 className="w-8 h-8 text-[var(--color-accent)]" />
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-3xl font-bold text-white">{org.name}</h1>
                    {isOwner && (
                      <Badge className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] border-0">
                        Owner
                      </Badge>
                    )}
                    {org.membershipStatus === "APPROVED" && !isOwner && (
                      <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Member
                      </Badge>
                    )}
                    {org.membershipStatus === "PENDING" && (
                      <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                        <Clock className="w-3 h-3 mr-1" />
                        Pending
                      </Badge>
                    )}
                    {isAdmin && !isOwner && (
                      <Badge className="bg-rose-500/20 text-rose-200 border-rose-500/30">
                        <ShieldCheck className="w-3 h-3 mr-1" />
                        Admin view
                      </Badge>
                    )}
                  </div>
                  <p className="text-white/60 max-w-xl">{org.description || "No description available"}</p>
                  <div className="flex items-center gap-4 text-sm text-white/50 mt-4">
                    <span className="flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-[var(--color-accent)]" />
                      {org.memberCount || 0} members
                    </span>
                    <span>Created {new Date(org.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              {/* Join Button */}
              {!user ? (
                <Button
                  onClick={() => setShowSignup(true)}
                  className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Sign Up to Join
                </Button>
              ) : isOwner ? (
                <Button
                  onClick={() => router.push("/dashboard/org")}
                  className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold"
                >
                  Manage Organization
                </Button>
              ) : org.membershipStatus === "APPROVED" ? (
                <Button
                  onClick={() => router.push("/dashboard")}
                  className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold"
                >
                  Go to Dashboard
                </Button>
              ) : org.membershipStatus === "PENDING" ? (
                <Button disabled className="bg-[var(--color-surface)]/80 border border-[var(--color-accent)]/40 text-[var(--color-accent)] opacity-100">
                  <Clock className="w-4 h-4 mr-2" />
                  Pending Approval
                </Button>
              ) : (
                <Button
                  onClick={handleJoin}
                  disabled={joining}
                  className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold"
                >
                  {joining ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <UserPlus className="w-4 h-4 mr-2" />
                  )}
                  Join Organization
                </Button>
              )}
            </div>
          </motion.div>

          {/* Events Section */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Upcoming Events */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card rounded-3xl border border-white/10 p-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Upcoming Events</h2>
                  <p className="text-sm text-white/50">{upcomingEvents.length} events</p>
                </div>
              </div>

              {upcomingEvents.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-white/50">No upcoming events</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {upcomingEvents.slice(0, 5).map((event) => {
                    const cancelled = event.status === "CANCELLED";
                    const canAdminCancel = isAdmin && !cancelled;
                    return (
                      <div
                        key={event.id}
                        className={`bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-colors ${cancelled ? "opacity-60" : ""}`}
                      >
                        <div
                          onClick={() => router.push(`/events/${event.id}`)}
                          className="cursor-pointer"
                        >
                          <h3 className="text-sm font-medium text-white mb-1 flex items-center gap-2">
                            {event.title}
                            {cancelled && (
                              <span className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/30">
                                Cancelled
                              </span>
                            )}
                          </h3>
                          <div className="flex items-center gap-3 text-xs text-white/50">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(event.startTime).toLocaleDateString()}
                            </span>
                            {event.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {event.location}
                              </span>
                            )}
                          </div>
                        </div>
                        {canAdminCancel && (
                          <div className="mt-3 flex items-center justify-end">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation();
                                void handleAdminCancelEvent(event.id, event.title);
                              }}
                              disabled={cancellingEventId === event.id}
                              className="h-7 px-2 text-xs border-rose-500/40 text-rose-200 hover:bg-rose-500/10"
                              title="Cancel as admin"
                            >
                              {cancellingEventId === event.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <>
                                  <Ban className="w-3.5 h-3.5 mr-1" />
                                  Cancel
                                </>
                              )}
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>

            {/* Past Events */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card rounded-3xl border border-white/10 p-6"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-white/60" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Past Events</h2>
                  <p className="text-sm text-white/50">{pastEvents.length} events</p>
                </div>
              </div>

              {pastEvents.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-white/50">No past events</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pastEvents.slice(0, 5).map((event) => (
                    <div
                      key={event.id}
                      onClick={() => router.push(`/events/${event.id}`)}
                      className="bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-colors cursor-pointer opacity-60"
                    >
                      <h3 className="text-sm font-medium text-white mb-1">{event.title}</h3>
                      <p className="text-xs text-white/40">
                        {new Date(event.startTime).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </main>
      <Footer />
      {showSignup && <SignupModal onClose={() => setShowSignup(false)} />}
    </div>
  );
}
