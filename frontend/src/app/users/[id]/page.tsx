"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  eventsApi,
  usersApi,
  type BackendEvent,
  type PublicUserProfile,
} from "@/lib/api";
import { Navbar, Footer } from "@/components/landing";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Loader2,
  UserRound,
} from "lucide-react";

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
  const userId = params.id as string;

  const [profile, setProfile] = useState<PublicUserProfile | null>(null);
  const [events, setEvents] = useState<ProfileEvent[]>([]);
  const [loading, setLoading] = useState(true);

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

  const formatEventDate = (value: string) => {
    return new Date(value).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 flex items-center justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 px-4">
          <div className="container mx-auto max-w-3xl text-center">
            <p className="text-sm text-muted-foreground">User profile not found.</p>
            <Button variant="ghost" className="mt-4" onClick={() => router.push("/events")}> 
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>

            <section className="mt-4 rounded-xl border border-border bg-card p-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center text-lg font-semibold">
                  {initials}
                </div>
                <div className="min-w-0">
                  <h1 className="text-2xl font-bold tracking-tight truncate">
                    {profile.firstName} {profile.lastName}
                  </h1>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    {profile.username && <span>@{profile.username}</span>}
                    {profile.isOrganizer && (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <BadgeCheck className="w-4 h-4" /> Organizer
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarDays className="w-4 h-4" />
                Joined {formatDate(profile.createdAt)}
              </div>

              <div className="mt-6">
                <h2 className="text-sm font-semibold mb-2 flex items-center gap-2">
                  <UserRound className="w-4 h-4" /> Interests
                </h2>
                {profile.interests.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {profile.interests.map((entry) => (
                      <span
                        key={entry.id}
                        className="text-xs px-2.5 py-1 rounded-full bg-muted text-muted-foreground"
                      >
                        {entry.interest.name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No interests added yet.</p>
                )}
              </div>
            </section>

            <section className="mt-6 rounded-xl border border-border bg-card p-6">
              <h2 className="text-base font-semibold mb-4">Hosted Events</h2>

              {!profile.isOrganizer ? (
                <p className="text-sm text-muted-foreground">This user is not an organizer yet.</p>
              ) : events.length === 0 ? (
                <p className="text-sm text-muted-foreground">No published events yet.</p>
              ) : (
                <div className="space-y-2">
                  {events.map((event) => (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() => router.push(`/events/${event.id}`)}
                      className="w-full text-left rounded-lg border border-border px-3 py-2 hover:bg-muted/50 transition-colors"
                    >
                      <p className="text-sm font-medium truncate">{event.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {formatEventDate(event.startTime)}
                        {event.location ? ` · ${event.location}` : ""}
                        {` · ${event.type}`}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
