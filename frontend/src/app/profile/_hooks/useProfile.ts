"use client";

// Profile page data hook.
//
// Owns all state for the /profile screen:
//   - editable form fields (name, username, privacy)
//   - avatar URL (uploaded asynchronously)
//   - the user's recent events/bookings sidebar data
//
// Kept separate from the JSX so the page file stays readable.

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import {
  bookingsApi,
  eventsApi,
  getImageUrl,
  profileApi,
  usersApi,
  type BackendBooking,
  type BackendEvent,
} from "@/lib/api";

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,30}$/;

export function useProfile() {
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
    if (loading || !user) return;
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
      } catch (err) {
        if (!cancelled) {
          toast.error(err instanceof Error ? err.message : "Failed to load profile");
        }
      } finally {
        if (!cancelled) setProfileLoading(false);
      }
    };

    // Organizers see hosted events; regular users see their bookings.
    const loadUserEvents = async () => {
      setEventsLoading(true);
      try {
        if (user.isOrganizer) {
          const events = await eventsApi.listByOrganizer(user.id);
          if (!cancelled) setHostedEvents(events);
        } else {
          const bookings = await bookingsApi.listByUser(user.id);
          if (!cancelled) setAttendedEvents(bookings);
        }
      } catch {
        // Sidebar is optional — swallow errors so the main form still renders.
      } finally {
        if (!cancelled) setEventsLoading(false);
      }
    };

    void loadProfile();
    void loadUserEvents();
    return () => {
      cancelled = true;
    };
  }, [loading, user]);

  const handleSave = async () => {
    if (!user) return;
    const normalizedUsername = username.trim();
    const payload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: normalizedUsername,
      isPrivate,
    };
    if (!payload.firstName || !payload.lastName) {
      toast.error("First and last name are required");
      return;
    }
    if (!normalizedUsername) {
      toast.error("Username is required");
      return;
    }
    if (!USERNAME_PATTERN.test(normalizedUsername)) {
      toast.error("Username must be 3-30 characters and use only letters, numbers, and underscores");
      return;
    }
    setSaving(true);
    try {
      await usersApi.updateProfile(payload);
      await refreshUser();
      toast.success("Profile updated");
    } catch (err) {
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
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to upload profile picture");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return {
    user,
    loading,
    profileLoading,
    saving,
    uploading,
    fileInputRef,
    firstName,
    setFirstName,
    lastName,
    setLastName,
    username,
    setUsername,
    email,
    avatarUrl,
    isPrivate,
    setIsPrivate,
    hostedEvents,
    attendedEvents,
    eventsLoading,
    handleSave,
    handleAvatarUpload,
  };
}
