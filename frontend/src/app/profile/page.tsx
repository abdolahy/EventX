"use client";

// Signed-in user's own profile page.
//
// Editable: username, first/last name, interests. Read-only: email,
// account type, a quick activity summary (recent events, bookings).
// Organization accounts get redirected to /dashboard/org instead of
// seeing this page — it's strictly for regular user accounts.

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar, Footer } from "@/components/landing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { usersApi, eventsApi, bookingsApi, profileApi, getImageUrl, hasCustomAvatar } from "@/lib/api";
import type { BackendEvent, BackendBooking } from "@/lib/api";
import { toast } from "sonner";
import {
  ArrowLeft, Loader2, Save, UserRound, Mail, AtSign,
  Sparkles, Shield, Calendar, ChevronRight, Ticket, Building2, Upload
} from "lucide-react";
import { motion } from "framer-motion";

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, refreshUser } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isPrivate, setIsPrivate] = useState(false);
  const [hostedEvents, setHostedEvents] = useState<BackendEvent[]>([]);
  const [attendedEvents, setAttendedEvents] = useState<BackendBooking[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.push("/login");
      return;
    }

    let cancelled = false;

    const loadProfile = async () => {
      setProfileLoading(true);
      try {
        const me = await usersApi.me();
        if (cancelled) return;

        setFirstName(me.firstName ?? "");
        setLastName(me.lastName ?? "");
        setUsername(me.username ?? "");
        setEmail(me.email ?? "");
        setAvatarUrl(getImageUrl(me.avatarUrl ?? null));
        setIsPrivate(me.isPrivate ?? false);
      } catch (err: unknown) {
        if (!cancelled) {
          toast.error(err instanceof Error ? err.message : "Failed to load profile");
        }
      } finally {
        if (!cancelled) {
          setProfileLoading(false);
        }
      }
    };

    const loadUserEvents = async () => {
      if (!user) return;
      setEventsLoading(true);
      try {
        if (user.isOrganizer) {
          // Load hosted events for organizers
          const events = await eventsApi.listByOrganizer(user.id);
          if (!cancelled) setHostedEvents(events);
        } else {
          // Load attended events for regular users
          const bookings = await bookingsApi.listByUser(user.id);
          if (!cancelled) setAttendedEvents(bookings);
        }
      } catch {
        // Silently fail - events are optional
      } finally {
        if (!cancelled) setEventsLoading(false);
      }
    };

    void loadProfile();
    void loadUserEvents();

    return () => {
      cancelled = true;
    };
  }, [loading, user, router]);

  const handleSave = async () => {
    if (!user) return;

    const payload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: username.trim() || undefined,
      isPrivate,
    };

    if (!payload.firstName || !payload.lastName) {
      toast.error("First and last name are required");
      return;
    }

    setSaving(true);
    try {
      await usersApi.updateProfile(payload);
      await refreshUser();
      toast.success("Profile updated");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedMimes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedMimes.includes(file.type)) {
      toast.error("Only JPEG, PNG, WebP, and GIF images are allowed");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File too large. Maximum size is 5MB");
      return;
    }

    setUploading(true);
    try {
      const result = await profileApi.uploadAvatar(file);
      setAvatarUrl(getImageUrl(result.avatarUrl));
      await refreshUser();
      toast.success("Profile picture updated");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to upload profile picture");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (loading || profileLoading) {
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

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-3xl">
          {/* Hero Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => router.back()}
              className="mb-6 border-white/20 text-white hover:bg-white/10 rounded-full px-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>

            <div className="flex items-start gap-4">
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="group relative h-20 w-20 rounded-2xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center shadow-lg shadow-[var(--color-accent)]/20 overflow-hidden focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                  aria-label="Change profile picture"
                >
                  {hasCustomAvatar(avatarUrl) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatarUrl ?? undefined} alt="avatar" className="h-full w-full object-cover" />
                  ) : (
                    <UserRound className="h-10 w-10 text-[var(--color-accent-contrast)]" />
                  )}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    {uploading ? (
                      <Loader2 className="h-6 w-6 text-white animate-spin" />
                    ) : (
                      <Upload className="h-6 w-6 text-white" />
                    )}
                  </div>
                </button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="border-white/20 text-white hover:bg-white/10 text-xs"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-3 h-3 mr-1" />
                      Change Photo
                    </>
                  )}
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">My Profile</h1>
                <p className="text-white/60 mt-1">Manage your account details and public information</p>
              </div>
            </div>
          </motion.div>

          {/* Profile Form */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-3xl glass-card border border-white/10 p-8"
          >
            {/* Section Header */}
            <div className="flex items-center gap-2 text-[var(--color-accent)] mb-6">
              <Sparkles className="w-5 h-5" />
              <span className="text-sm font-semibold uppercase tracking-wide">Personal Information</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Email */}
              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-white/80 flex items-center gap-2 mb-2">
                  <Mail className="w-4 h-4 text-[var(--color-accent)]" />
                  Email Address
                </label>
                <Input 
                  value={email} 
                  disabled 
                  className="bg-white/5 border-white/10 text-white/50 rounded-xl h-12" 
                />
                <p className="text-xs text-white/40 mt-1">Email cannot be changed</p>
              </div>

              {/* First Name */}
              <div>
                <label className="text-sm font-medium text-white/80 mb-2 block">
                  First Name <span className="text-[var(--color-accent-strong)]">*</span>
                </label>
                <Input
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12 focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/20"
                  maxLength={100}
                  placeholder="Your first name"
                />
              </div>

              {/* Last Name */}
              <div>
                <label className="text-sm font-medium text-white/80 mb-2 block">
                  Last Name <span className="text-[var(--color-accent-strong)]">*</span>
                </label>
                <Input
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12 focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/20"
                  maxLength={100}
                  placeholder="Your last name"
                />
              </div>

              {/* Username */}
              <div className="sm:col-span-2">
                <label className="text-sm font-medium text-white/80 flex items-center gap-2 mb-2">
                  <AtSign className="w-4 h-4 text-[var(--color-accent)]" />
                  Username <span className="text-white/40">(Optional)</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40">@</span>
                  <Input
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12 pl-10 focus:border-[var(--color-accent)] focus:ring-[var(--color-accent)]/20"
                    maxLength={30}
                    placeholder="username"
                  />
                </div>
                <p className="text-xs text-white/40 mt-1">This will be your public display name</p>
              </div>

              {/* Privacy Toggle */}
              <div className="sm:col-span-2 mt-4">
                <label className="text-sm font-medium text-white/80 flex items-center gap-2 mb-3">
                  <Shield className="w-4 h-4 text-[var(--color-accent)]" />
                  Profile Privacy
                </label>
                <div className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex-1">
                    <p className="text-sm text-white font-medium">
                      {isPrivate ? "Private Profile" : "Public Profile"}
                    </p>
                    <p className="text-xs text-white/50 mt-1">
                      {isPrivate
                        ? "Only your friends can view your full profile and events"
                        : "Anyone can view your profile, events, and send you messages"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsPrivate(!isPrivate)}
                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                      isPrivate ? "bg-[var(--color-accent)]" : "bg-white/20"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                        isPrivate ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-white/50">
                <Shield className="w-4 h-4" />
                <span>Your information is securely stored</span>
              </div>
              
              <Button 
                onClick={() => void handleSave()} 
                disabled={saving}
                className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold rounded-full px-8 h-12 group"
              >
                {saving ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    Save Changes
                    <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </Button>
            </div>
          </motion.section>

          {/* Account Info Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6 rounded-3xl glass-card border border-white/10 p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-[var(--color-accent)]" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Account Information</h3>
                <p className="text-xs text-white/50">Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="border-[var(--color-accent)]/50 text-[var(--color-accent)]">
                {user?.role === "ADMIN" || user?.role === "SUPER_ADMIN" ? "Admin" : user?.isOrganizer ? "Organizer" : "Regular User"}
              </Badge>
              {user?.isOrganizer && (
                <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                  Active Organizer
                </Badge>
              )}
            </div>
          </motion.div>

          {/* Hosted Events - Only for Organizers */}
          {user?.isOrganizer && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-6 rounded-3xl glass-card border border-white/10 p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Hosted Events</h3>
                  <p className="text-xs text-white/50">
                    {eventsLoading ? "Loading..." : `${hostedEvents.length} events created`}
                  </p>
                </div>
              </div>
              
              {!eventsLoading && hostedEvents.length === 0 ? (
                <p className="text-white/40 text-sm">No events created yet. Go to your dashboard to create your first event!</p>
              ) : (
                <div className="space-y-3">
                  {hostedEvents.slice(0, 3).map((event) => (
                    <div key={event.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                      <div>
                        <p className="text-white font-medium text-sm">{event.title}</p>
                        <p className="text-white/40 text-xs">{new Date(event.startTime).toLocaleDateString()}</p>
                      </div>
                      <Badge variant="outline" className={event.status === "PUBLISHED" ? "border-emerald-500/50 text-emerald-400" : "border-amber-500/50 text-amber-400"}>
                        {event.status}
                      </Badge>
                    </div>
                  ))}
                  {hostedEvents.length > 3 && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => router.push("/dashboard/org")}
                      className="w-full border-white/20 text-white hover:bg-white/10"
                    >
                      View all {hostedEvents.length} events
                    </Button>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* Attended Events - Only for Regular Users */}
          {!user?.isOrganizer && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-6 rounded-3xl glass-card border border-white/10 p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center">
                  <Ticket className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Attended Events</h3>
                  <p className="text-xs text-white/50">
                    {eventsLoading ? "Loading..." : `${attendedEvents.length} bookings`}
                  </p>
                </div>
              </div>
              
              {!eventsLoading && attendedEvents.length === 0 ? (
                <p className="text-white/40 text-sm">No events attended yet. Browse events to start booking!</p>
              ) : (
                <div className="space-y-3">
                  {attendedEvents.slice(0, 3).map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                      <div>
                        <p className="text-white font-medium text-sm">Event ID: {booking.eventId.slice(0, 8)}...</p>
                        <p className="text-white/40 text-xs">{new Date(booking.createdAt).toLocaleDateString()}</p>
                      </div>
                      <Badge variant="outline" className={booking.status === "CONFIRMED" ? "border-emerald-500/50 text-emerald-400" : booking.status === "PENDING" ? "border-amber-500/50 text-amber-400" : "border-red-500/50 text-red-400"}>
                        {booking.status}
                      </Badge>
                    </div>
                  ))}
                  {attendedEvents.length > 3 && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => router.push("/dashboard/bookings")}
                      className="w-full border-white/20 text-white hover:bg-white/10"
                    >
                      View all {attendedEvents.length} bookings
                    </Button>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
