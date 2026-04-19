"use client";

// Public profile page for any user.
//
// Shows the target user's basic info, their organized events (if any),
// a DM button that takes the viewer into the direct-message thread,
// and a "Report" action that posts into the reports API. The viewer
// can't see their *own* profile here — they'll be redirected to the
// editable `/profile` page instead.

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  eventsApi,
  reportsApi,
  usersApi,
  type BackendEvent,
  type PublicUserProfile,
} from "@/lib/api";
import { useFriendships } from "@/hooks/useFriendships";
import { Navbar, Footer } from "@/components/landing";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarDays,
  Flag,
  Loader2,
  MessageSquare,
  UserRound,
  MapPin,
  Calendar,
  Crown,
  Sparkles,
  UserPlus,
  UserCheck,
  UserX,
  Clock,
} from "lucide-react";
import Image from "next/image";

interface ProfileEvent {
  id: string;
  title: string;
  startTime: string;
  location: string | null;
  type: string;
}

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const userId = params.id as string;

  const [profile, setProfile] = useState<PublicUserProfile | null>(null);
  const [events, setEvents] = useState<ProfileEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [reportingUser, setReportingUser] = useState(false);

  // Friendship functionality
  const {
    friendshipStatus,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
    pendingRequests,
    loading: friendshipLoading,
  } = useFriendships(profile?.id, user?.id);

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      try {
        const profileData = await usersApi.getPublic(userId);
        if (!profileData || cancelled) return;

        setProfile(profileData);

        if (profileData.isOrganizer) {
          const organizerEvents = await eventsApi.listByOrganizer(profileData.id);
          if (!cancelled) {
            const mappedEvents: ProfileEvent[] = organizerEvents.map(
              (event: BackendEvent) => ({
                id: event.id,
                title: event.title,
                startTime: event.startTime,
                location: event.location,
                type: event.type,
              })
            );
            setEvents(mappedEvents);
          }
        } else if (!cancelled) {
          setEvents([]);
        }
      } catch {
        if (!cancelled) {
          setProfile(null);
          setEvents([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (userId) {
      void loadProfile();
    }

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const initials = useMemo(() => {
    if (!profile) return "?";
    const first = profile.firstName?.[0] ?? "";
    const last = profile.lastName?.[0] ?? "";
    return `${first}${last}`.toUpperCase() || "?";
  }, [profile]);

  const formatDate = (value: string) => {
    return new Date(value).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const handleReportUser = async () => {
    if (!user || !profile) {
      router.push("/login");
      return;
    }

    if (user.id === profile.id) {
      return;
    }

    const reason = window.prompt("Why are you reporting this user?");
    if (!reason || !reason.trim()) {
      return;
    }

    setReportingUser(true);
    try {
      const report = await reportsApi.reportUser(profile.id, {
        reporterUserId: user.id,
        reason: reason.trim(),
      });

      if (report.alreadyReported) {
        toast.info("You already reported this user");
      } else {
        toast.success("User reported");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to report user");
    } finally {
      setReportingUser(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)] to-[var(--color-surface-soft)]" />
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 rounded-full blur-[120px]" />
        <Navbar />
        <div className="relative z-10 pt-24 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[var(--color-accent)]" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex flex-col relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)] to-[var(--color-surface-soft)]" />
        <Navbar />
        <main className="flex-1 pt-24 flex items-center justify-center px-4 relative z-10">
          <div className="text-center">
            <div className="h-20 w-20 rounded-full bg-[var(--color-accent)]/10 flex items-center justify-center mx-auto mb-6">
              <UserRound className="h-10 w-10 text-[var(--color-accent)]" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">
              User Not Found
            </h1>
            <p className="text-white/60 mb-8 max-w-md mx-auto">
              This user profile doesn't exist or may have been removed.
            </p>
            <Button 
              onClick={() => router.push("/events")}
              className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold"
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Events
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)] to-[var(--color-surface-soft)]" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[var(--color-accent-strong)]/10 rounded-full blur-[100px]" />
      
      <Navbar />
      <main className="flex-1 pt-20 pb-16 relative z-10">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Back Button */}
          <div className="mb-6">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.back()}
              className="border-white/20 text-white/70 hover:bg-white/10"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>

          {/* Profile Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-3xl border border-white/10 p-8 mb-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-start gap-6">
              {/* Avatar */}
              <div className="shrink-0">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[var(--color-accent)]/30 to-[var(--color-accent-strong)]/30 flex items-center justify-center border border-white/20">
                  {profile.avatarUrl ? (
                    <Image
                      src={profile.avatarUrl}
                      alt={`${profile.firstName} ${profile.lastName} avatar`}
                      width={96}
                      height={96}
                      unoptimized
                      className="h-full w-full rounded-2xl object-cover"
                    />
                  ) : (
                    <span className="text-3xl font-bold text-white">{initials}</span>
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-white">
                    {profile.firstName} {profile.lastName}
                  </h1>
                  {profile.role === "ADMIN" || profile.role === "SUPER_ADMIN" ? (
                    <Badge className="bg-gradient-to-r from-red-500 to-red-600 text-white border-0 font-semibold">
                      <Crown className="w-3 h-3 mr-1" />
                      Admin
                    </Badge>
                  ) : profile.isOrganizer && (
                    <Badge className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] border-0 font-semibold">
                      <Crown className="w-3 h-3 mr-1" />
                      Organizer
                    </Badge>
                  )}
                </div>
                
                {profile.username && (
                  <p className="text-white/50 text-lg mb-4">@{profile.username}</p>
                )}

                <div className="flex flex-wrap items-center gap-4 text-sm text-white/50">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="w-4 h-4 text-[var(--color-accent)]" />
                    Joined {formatDate(profile.createdAt)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[var(--color-accent-strong)]" />
                    {profile.interests.length} interests
                  </span>
                </div>
              </div>

              {/* Actions */}
              {user && user.id !== profile.id && (
                <div className="flex flex-col gap-2 sm:ml-auto">
                  {/* Friend Button - shows based on friendship status */}
                  {friendshipStatus === "none" && (
                    <Button
                      onClick={() => sendFriendRequest(profile.id)}
                      disabled={friendshipLoading}
                      className="bg-gradient-to-r from-[var(--color-success)] to-[var(--color-success)] hover:opacity-90 text-white font-bold"
                    >
                      {friendshipLoading ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <UserPlus className="w-4 h-4 mr-2" />
                      )}
                      Add Friend
                    </Button>
                  )}
                  {friendshipStatus === "pending" && (
                    <Button
                      disabled
                      variant="outline"
                      className="border-[var(--color-warning)]/30 text-[var(--color-warning)] bg-[var(--color-warning)]/10"
                    >
                      <Clock className="w-4 h-4 mr-2" />
                      Request Sent
                    </Button>
                  )}
                  {friendshipStatus === "received_pending" && (
                    <div className="flex gap-2">
                      <Button
                        onClick={() => {
                          const request = pendingRequests.find(
                            (r) => r.requesterId === profile.id
                          );
                          if (request) acceptFriendRequest(request.id);
                        }}
                        disabled={friendshipLoading}
                        className="flex-1 bg-gradient-to-r from-[var(--color-success)] to-[var(--color-success)] hover:opacity-90 text-white font-bold"
                      >
                        {friendshipLoading ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <UserCheck className="w-4 h-4 mr-2" />
                        )}
                        Accept
                      </Button>
                      <Button
                        onClick={() => {
                          const request = pendingRequests.find(
                            (r) => r.requesterId === profile.id
                          );
                          if (request) rejectFriendRequest(request.id);
                        }}
                        disabled={friendshipLoading}
                        variant="outline"
                        className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                      >
                        <UserX className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                  {friendshipStatus === "friends" && (
                    <Button
                      onClick={() => removeFriend(profile.id)}
                      disabled={friendshipLoading}
                      variant="outline"
                      className="border-[var(--color-accent)]/30 text-[var(--color-accent)] hover:bg-[var(--color-accent)]/10"
                    >
                      {friendshipLoading ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <UserCheck className="w-4 h-4 mr-2" />
                      )}
                      Friends
                    </Button>
                  )}
                  <Button
                    onClick={() => router.push(`/messages?userId=${profile.id}`)}
                    className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold"
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Message
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleReportUser}
                    disabled={reportingUser}
                    className="border-white/20 text-white/70 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30"
                  >
                    {reportingUser ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Flag className="w-4 h-4 mr-2" />
                    )}
                    Report
                  </Button>
                </div>
              )}
            </div>

            {/* Interests */}
            {profile.interests.length > 0 && (
              <div className="mt-6 pt-6 border-t border-white/10">
                <h3 className="text-sm font-semibold text-white/70 mb-3 flex items-center gap-2">
                  <UserRound className="w-4 h-4 text-[var(--color-accent)]" />
                  Interests
                </h3>
                <div className="flex flex-wrap gap-2">
                  {profile.interests.map((entry) => (
                    <span
                      key={entry.id}
                      className="px-3 py-1.5 rounded-full bg-white/10 text-white/80 text-sm border border-white/10 hover:border-[var(--color-accent)]/30 transition-colors"
                    >
                      {entry.interest.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Hosted Events */}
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
                <h2 className="text-xl font-bold text-white">Hosted Events</h2>
                <p className="text-sm text-white/50">{events.length} events</p>
              </div>
            </div>

            {!profile.isOrganizer ? (
              <div className="text-center py-8">
                <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                  <UserRound className="w-8 h-8 text-white/30" />
                </div>
                <p className="text-white/50">This user is not an organizer yet</p>
              </div>
            ) : events.length === 0 ? (
              <div className="text-center py-8">
                <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-white/30" />
                </div>
                <p className="text-white/50">No events published yet</p>
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {events.map((event) => (
                  <div
                    key={event.id}
                    onClick={() => router.push(`/events/${event.id}`)}
                    className="bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-colors cursor-pointer border border-white/5 hover:border-[var(--color-accent)]/30"
                  >
                    <h3 className="text-sm font-medium text-white mb-2 line-clamp-1">{event.title}</h3>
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
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
