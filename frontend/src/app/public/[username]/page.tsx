"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Navbar, Footer } from "@/components/landing";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usersApi, getImageUrl } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useFriendships } from "@/hooks/useFriendships";
import { toast } from "sonner";
import {
  ArrowLeft,
  Loader2,
  UserRound,
  Mail,
  Calendar,
  Sparkles,
  Heart,
  MapPin,
  Clock,
  Users,
  BookOpen,
  Link as LinkIcon,
  UserPlus,
  UserMinus,
  Clock as ClockIcon,
  CheckCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

interface PublicUserProfile {
  id: string;
  username: string | null;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  displayName: string;
  isOrganizer: boolean;
  createdAt: string;
  stats: {
    eventsCreated: number;
    bookingsTotal: number;
  };
  interests: Array<{
    id: string;
    interest: {
      id: string;
      name: string;
    };
  }>;
  organizationProfile?: {
    id: string;
    name: string;
    description: string | null;
    approvalStatus: string;
  };
  events: Array<{
    id: string;
    title: string;
    description: string;
    startTime: string;
    endTime: string;
    location: string;
    imageUrl: string | null;
    status: string;
    type: string;
    capacity: number;
    _count: {
      bookings: number;
    };
  }>;
}

export default function PublicProfilePage() {
  const params = useParams();
  const username = params.username as string;
  const { user: currentUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<PublicUserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    pendingRequests,
    friends,
    loading: friendsLoading,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
    checkFriendshipStatus,
  } = useFriendships(user?.id, currentUser?.id);

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const profile = await usersApi.getPublicByUsername(username);
        setUser(profile as unknown as PublicUserProfile);
      } catch (err: unknown) {
        const errorMsg =
          err instanceof Error ? err.message : "Failed to load user profile";
        setError(errorMsg);
        toast.error(errorMsg);
      } finally {
        setLoading(false);
      }
    };

    if (username) {
      void loadProfile();
    }
  }, [username]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
        <Navbar />
        <main className="flex-1 pt-32 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-[var(--color-accent)] animate-spin" />
            <p className="text-white/60">Loading profile...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !user) {
    // Check if it's a private profile error
    const isPrivateProfile = error?.toLowerCase().includes('private') || 
                             error?.toLowerCase().includes('forbidden');
    
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 flex items-center justify-center px-4">
          <div className="text-center">
            <div className="h-20 w-20 rounded-full bg-[var(--color-accent)]/10 flex items-center justify-center mx-auto mb-6">
              <UserRound className="h-10 w-10 text-[var(--color-accent)]" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">
              {isPrivateProfile ? "Private Profile" : "User Not Found"}
            </h1>
            <p className="text-white/60 mb-8 max-w-md mx-auto">
              {isPrivateProfile 
                ? "This user has set their profile to private. Only friends can view their profile."
                : (error || "This user profile doesn't exist")}
            </p>
            <Link href="/">
              <Button className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const avatarUrl = getImageUrl(user.avatarUrl);

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Hero Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Link href="/">
              <Button
                variant="outline"
                size="sm"
                className="mb-6 border-white/20 text-white hover:bg-white/10 rounded-full px-4"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Back
              </Button>
            </Link>

            <div className="flex items-start gap-6">
              {/* Avatar */}
              <div className="h-24 w-24 rounded-3xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center shadow-lg shadow-[var(--color-accent)]/20 overflow-hidden flex-shrink-0">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={user.displayName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <UserRound className="h-12 w-12 text-[var(--color-accent-contrast)]" />
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h1 className="text-4xl font-bold text-white">
                      {user.displayName}
                    </h1>
                    <p className="text-white/60 mt-1">
                      {user.isOrganizer ? "Event Organizer" : "Community Member"} •
                      Member since{" "}
                      {new Date(user.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                    {user.username && (
                      <p className="text-[var(--color-accent)] mt-2 flex items-center gap-1">
                        <span>@{user.username}</span>
                      </p>
                    )}
                  </div>

                  {/* Friend Action Button */}
                  {currentUser && currentUser.id !== user.id && (
                    <FriendActionButton
                      targetUserId={user.id}
                      pendingRequests={pendingRequests}
                      friends={friends}
                      loading={friendsLoading}
                      onSendRequest={() => sendFriendRequest(user.id)}
                      onAcceptRequest={(friendshipId) =>
                        acceptFriendRequest(friendshipId)
                      }
                      onRejectRequest={(friendshipId) =>
                        rejectFriendRequest(friendshipId)
                      }
                      onRemoveFriend={() => removeFriend(user.id)}
                    />
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="mb-8 grid grid-cols-2 gap-4"
          >
            <div className="rounded-2xl glass-card border border-white/10 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-white">
                    {user.stats.eventsCreated}
                  </div>
                  <div className="text-xs text-white/50">Events Created</div>
                </div>
                <Sparkles className="w-6 h-6 text-[var(--color-accent)]" />
              </div>
            </div>

            <div className="rounded-2xl glass-card border border-white/10 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-white">
                    {user.stats.bookingsTotal}
                  </div>
                  <div className="text-xs text-white/50">Bookings</div>
                </div>
                <BookOpen className="w-6 h-6 text-emerald-400" />
              </div>
            </div>
          </motion.div>

          {/* Interests */}
          {user.interests.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-8 rounded-3xl glass-card border border-white/10 p-6"
            >
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Heart className="w-5 h-5 text-[var(--color-accent-strong)]" />
                Interests
              </h2>
              <div className="flex flex-wrap gap-2">
                {user.interests.map((userInterest) => (
                  <Badge
                    key={userInterest.id}
                    className="bg-[var(--color-accent)]/10 text-[var(--color-accent)] border-[var(--color-accent)]/30 hover:bg-[var(--color-accent)]/20"
                  >
                    {userInterest.interest.name}
                  </Badge>
                ))}
              </div>
            </motion.section>
          )}

          {/* Organization Profile */}
          {user.organizationProfile && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mb-8 rounded-3xl glass-card border border-white/10 p-6"
            >
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <LinkIcon className="w-5 h-5 text-[var(--color-accent)]" />
                Organization
              </h2>
              <h3 className="text-xl font-semibold text-white mb-2">
                {user.organizationProfile.name}
              </h3>
              <p className="text-white/70 mb-3">
                {user.organizationProfile.description || "No description"}
              </p>
              <Badge
                className={
                  user.organizationProfile.approvalStatus === "APPROVED"
                    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                    : user.organizationProfile.approvalStatus === "REJECTED"
                      ? "bg-red-500/20 text-red-400 border-red-500/30"
                      : "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
                }
              >
                {user.organizationProfile.approvalStatus}
              </Badge>
            </motion.section>
          )}

          {/* Events */}
          {user.events.length > 0 ? (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-[var(--color-accent)]" />
                Events by {user.displayName}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {user.events.map((event) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="rounded-2xl glass-card border border-white/10 overflow-hidden hover:border-[var(--color-accent)]/30 transition-colors group"
                  >
                    {/* Event Image */}
                    {event.imageUrl && (
                      <div className="relative h-40 bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 overflow-hidden">
                        <img
                          src={event.imageUrl}
                          alt={event.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-3 right-3">
                          <Badge
                            className={
                              event.status === "PUBLISHED"
                                ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                                : event.status === "COMPLETED"
                                  ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
                                  : "bg-gray-500/20 text-gray-400 border-gray-500/30"
                            }
                          >
                            {event.status}
                          </Badge>
                        </div>
                      </div>
                    )}

                    <div className="p-4">
                      <h3 className="font-semibold text-white mb-2 line-clamp-2">
                        {event.title}
                      </h3>

                      <div className="space-y-2 mb-4 text-sm text-white/70">
                        <div className="flex items-start gap-2">
                          <Clock className="w-4 h-4 text-[var(--color-accent)] flex-shrink-0 mt-0.5" />
                          <span>
                            {new Date(event.startTime).toLocaleDateString()},{" "}
                            {new Date(event.startTime).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>

                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-[var(--color-accent-strong)] flex-shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{event.location}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                          <span>
                            {event._count.bookings} / {event.capacity} attending
                          </span>
                        </div>
                      </div>

                      <Link href={`/events/${event.id}`}>
                        <Button className="w-full bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-semibold h-10">
                          View Event
                        </Button>
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl glass-card border border-white/10 p-12 text-center"
            >
              <Sparkles className="w-12 h-12 text-white/20 mx-auto mb-4" />
              <p className="text-white/60">
                {user.displayName} hasn't created any events yet.
              </p>
            </motion.div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

interface FriendActionButtonProps {
  targetUserId: string;
  pendingRequests: any[];
  friends: any[];
  loading: boolean;
  onSendRequest: () => Promise<void>;
  onAcceptRequest: (friendshipId: string) => Promise<void>;
  onRejectRequest: (friendshipId: string) => Promise<void>;
  onRemoveFriend: () => Promise<void>;
}

function FriendActionButton({
  targetUserId,
  pendingRequests,
  friends,
  loading,
  onSendRequest,
  onAcceptRequest,
  onRejectRequest,
  onRemoveFriend,
}: FriendActionButtonProps) {
  const [actionLoading, setActionLoading] = useState(false);

  // Check if already friends
  const isFriend = friends.some((f) => f.friend.id === targetUserId);

  // Check if pending request sent
  const sentPending = pendingRequests.find(
    (r) => r.receiverId === targetUserId && r.status === "PENDING"
  );

  // Check if pending request received
  const receivedPending = pendingRequests.find(
    (r) => r.requesterId === targetUserId && r.status === "PENDING"
  );

  const isLoading = loading || actionLoading;

  if (isFriend) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex gap-2"
      >
        <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 flex items-center gap-1">
          <CheckCircle className="w-4 h-4" />
          Friends
        </Badge>
        <Button
          onClick={async () => {
            setActionLoading(true);
            try {
              await onRemoveFriend();
            } finally {
              setActionLoading(false);
            }
          }}
          disabled={isLoading}
          variant="outline"
          className="border-red-500/30 text-red-400 hover:bg-red-500/10"
        >
          <UserMinus className="w-4 h-4 mr-2" />
          {actionLoading ? "Removing..." : "Remove Friend"}
        </Button>
      </motion.div>
    );
  }

  if (sentPending) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 flex items-center gap-1">
          <ClockIcon className="w-4 h-4" />
          Request Pending
        </Badge>
      </motion.div>
    );
  }

  if (receivedPending) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex gap-2"
      >
        <Button
          onClick={async () => {
            setActionLoading(true);
            try {
              await onAcceptRequest(receivedPending.id);
            } finally {
              setActionLoading(false);
            }
          }}
          disabled={isLoading}
          className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:opacity-90"
        >
          <CheckCircle className="w-4 h-4 mr-2" />
          {actionLoading ? "Accepting..." : "Accept Request"}
        </Button>
        <Button
          onClick={async () => {
            setActionLoading(true);
            try {
              await onRejectRequest(receivedPending.id);
            } finally {
              setActionLoading(false);
            }
          }}
          disabled={isLoading}
          variant="outline"
          className="border-red-500/30 text-red-400 hover:bg-red-500/10"
        >
          {actionLoading ? "Rejecting..." : "Reject"}
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <Button
        onClick={async () => {
          setActionLoading(true);
          try {
            await onSendRequest();
          } finally {
            setActionLoading(false);
          }
        }}
        disabled={isLoading}
        className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold"
      >
        <UserPlus className="w-4 h-4 mr-2" />
        {actionLoading ? "Sending..." : "Add Friend"}
      </Button>
    </motion.div>
  );
}
