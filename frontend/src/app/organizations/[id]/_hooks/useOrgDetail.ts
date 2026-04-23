"use client";

// Data + actions for the public org detail page.
//
// Fetches the org profile, its events, and its members in parallel,
// and — if the visitor is logged in — their membership status. Owns
// the "request to join" and "admin cancel event" handlers that mutate
// the local snapshot optimistically.

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  organizationsApi,
  eventsApi,
  type OrganizationProfile,
  type BackendEvent,
  type PublicUserProfile,
} from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

export interface OrgDetail extends OrganizationProfile {
  events: BackendEvent[];
  members: PublicUserProfile[];
  isMember?: boolean;
  membershipStatus?: "PENDING" | "APPROVED" | null;
}

export function useOrgDetail() {
  const params = useParams();
  const id = params.id as string;
  const { user, loading: authLoading } = useAuth();

  const [org, setOrg] = useState<OrgDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [cancellingEventId, setCancellingEventId] = useState<string | null>(null);

  useEffect(() => {
    // Wait for auth to settle so we know whether to resolve membership.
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
            const mine = memberships.find((m) => m.organizationId === id);
            if (mine) {
              isMember = mine.status === "APPROVED";
              membershipStatus = mine.status as "PENDING" | "APPROVED";
            }
          } catch {
            // non-fatal — treat visitor as non-member
          }
        }

        if (!cancelled) {
          setOrg({
            ...orgData,
            events: orgEvents,
            members: orgMembers.map((m) => m.user),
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
    setJoining(true);
    try {
      await organizationsApi.requestJoin(id);
      toast.success("Join request sent! Waiting for approval.");
      setOrg((prev) => (prev ? { ...prev, membershipStatus: "PENDING" } : null));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to join organization");
    } finally {
      setJoining(false);
    }
  };

  const handleLeave = async () => {
    if (!window.confirm("Are you sure you want to leave this organization?")) return;
    setLeaving(true);
    try {
      await organizationsApi.leave(id);
      toast.success("You have left the organization");
      setOrg((prev) =>
        prev
          ? { ...prev, membershipStatus: null, isMember: false, memberCount: (prev.memberCount ?? 0) - 1 }
          : null,
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to leave organization");
    } finally {
      setLeaving(false);
    }
  };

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

  const isOwner = !!user && user.id === org?.userId;
  const isAdmin = user?.role === "SUPER_ADMIN";
  const upcomingEvents = org?.events.filter((e) => new Date(e.startTime) >= new Date()) ?? [];
  const pastEvents = org?.events.filter((e) => new Date(e.startTime) < new Date()) ?? [];

  return {
    id,
    user,
    authLoading,
    org,
    loading,
    joining,
    leaving,
    cancellingEventId,
    isOwner,
    isAdmin,
    upcomingEvents,
    pastEvents,
    handleJoin,
    handleLeave,
    handleAdminCancelEvent,
  };
}
