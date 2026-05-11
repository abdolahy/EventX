"use client";

// Data + mutation hooks for the org owner dashboard.
//
// Pulls the org profile, its events, its members, and pending join
// requests. Exposes approve/reject, publish, cancel and delete
// handlers. Navigation (login redirect, non-organizer redirect) is
// handled by the page component.

import { useEffect, useState } from "react";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { toast } from "sonner";
import {
  eventsApi,
  organizationsApi,
  type BackendEvent,
  type PublicUserProfile,
} from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { logError } from "@/lib/logger";
import { showNavProgress } from "@/lib/showNavProgress";
import type { OrgEvent } from "../_components/OrgEventCard";
import type { MemberRequest } from "../_components/MemberCards";

export type OrgMember = {
  id: string;
  role: string;
  joinedAt: string;
  user: PublicUserProfile;
};

export type OrgProfile = {
  name: string;
  description: string | null;
  approvalStatus?: string;
};

export function useOrgDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useProgressRouter();

  const [events, setEvents] = useState<OrgEvent[]>([]);
  const [memberRequests, setMemberRequests] = useState<MemberRequest[]>([]);
  const [members, setMembers] = useState<OrgMember[]>([]);
  const [orgProfile, setOrgProfile] = useState<OrgProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      showNavProgress();
      router.push("/login");
      return;
    }
    // Admins and non-organizers don't belong here.
    if (user.role === "SUPER_ADMIN" || !user.isOrganizer) {
      showNavProgress();
      router.push("/dashboard");
      return;
    }

    let cancelled = false;
    const load = async () => {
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
          setOrgProfile({
            name: orgData.name,
            description: orgData.description,
            approvalStatus: orgData.approvalStatus,
          });
        }

        const mapped: OrgEvent[] = (organizerEvents || []).map((e: BackendEvent) => ({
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

        let requests: MemberRequest[] = [];
        let orgMembers: OrgMember[] = [];
        if (orgData) {
          try {
            [requests, orgMembers] = await Promise.all([
              organizationsApi.getMyOrgRequests(),
              organizationsApi.getMembers(orgData.id).catch(() => []),
            ]);
          } catch {
            // Keep the dashboard usable even if the membership panel fails.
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

    void load();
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
        const approved = memberRequests.find((r) => r.id === membershipId);
        if (approved) {
          setMembers((prev) => [
            ...prev,
            {
              id: membershipId,
              role: "MEMBER",
              joinedAt: new Date().toISOString(),
              user: approved.user,
            },
          ]);
        }
      } else {
        await organizationsApi.rejectRequest(membershipId);
        toast.success("Request rejected");
      }
      setMemberRequests((prev) => prev.filter((r) => r.id !== membershipId));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    }
    setActionLoading(null);
  };

  const handleRemoveMember = async (membershipId: string) => {
    if (!window.confirm("Are you sure you want to remove this member from your organization?")) return;
    setActionLoading(membershipId);
    try {
      await organizationsApi.removeMember(membershipId);
      toast.success("Member removed successfully");
      setMembers((prev) => prev.filter((m) => m.id !== membershipId));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove member");
    }
    setActionLoading(null);
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!window.confirm("Are you sure you want to delete this event? This action cannot be undone.")) return;
    setActionLoading(eventId);
    try {
      await eventsApi.remove(eventId);
      toast.success("Event deleted successfully");
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete event");
    }
    setActionLoading(null);
  };

  const handleCancelEvent = async (eventId: string, title: string) => {
    if (!window.confirm(`Are you sure you want to cancel "${title}"? All attendees will be notified.`)) return;
    setActionLoading(eventId);
    try {
      await eventsApi.cancel(eventId);
      setEvents((prev) => prev.map((e) => (e.id === eventId ? { ...e, status: "CANCELLED" } : e)));
      toast.success("Event cancelled. All attendees have been notified.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to cancel event");
    }
    setActionLoading(null);
  };

  const handlePublishEvent = async (eventId: string) => {
    setActionLoading(eventId);
    try {
      await eventsApi.publish(eventId);
      setEvents((prev) => prev.map((e) => (e.id === eventId ? { ...e, status: "PUBLISHED" } : e)));
      toast.success("Event published successfully!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to publish event");
    }
    setActionLoading(null);
  };

  const upcomingEvents = events.filter((e) => new Date(e.event_date) >= new Date());
  const pastEvents = events.filter((e) => new Date(e.event_date) < new Date());

  return {
    user,
    authLoading,
    loading,
    orgProfile,
    events,
    upcomingEvents,
    pastEvents,
    members,
    memberRequests,
    actionLoading,
    handleMemberAction,
    handleRemoveMember,
    handleDeleteEvent,
    handleCancelEvent,
    handlePublishEvent,
  };
}
