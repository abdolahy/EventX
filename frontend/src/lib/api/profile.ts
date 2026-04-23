import { API_URL, apiFetch } from "./client";
import type { BackendUser } from "./types";

export interface UserProfile extends BackendUser {
  stats?: {
    eventsCreated: number;
    bookingsTotal: number;
    commentsTotal?: number;
  };
}

export function getStaticFileBase(): string {
  return API_URL.replace(/\/api\/v1\/?$/, "");
}

export function getImageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("data:")) return path;
  return `${getStaticFileBase()}${path}`;
}

/**
 * Check if avatar is auto-generated (data URL) vs user-uploaded (file path)
 * Returns true if user has uploaded a custom profile picture
 */
export function hasCustomAvatar(avatarUrl: string | null | undefined): boolean {
  if (!avatarUrl) return false;
  // Auto-generated avatars are data URLs (SVG), uploaded ones are file paths or http URLs
  return !avatarUrl.startsWith("data:image");
}

export const profileApi = {
  getProfile() {
    return apiFetch<UserProfile>("/profile");
  },

  updateProfile(data: { firstName?: string; lastName?: string; isPrivate?: boolean }) {
    return apiFetch<UserProfile>("/profile", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async uploadAvatar(file: File) {
    const formData = new FormData();
    formData.append("file", file);

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("accessToken")
        : null;
    if (!token) throw new Error("Not authenticated");

    const response = await fetch(`${API_URL}/profile/avatar`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

    const text = await response.text();
    if (!response.ok) {
      throw new Error(text || `Upload failed: ${response.status}`);
    }
    return JSON.parse(text) as {
      message: string;
      avatarUrl: string;
      user: UserProfile;
    };
  },

  removeAvatar() {
    return apiFetch<{ message: string; user: UserProfile }>(
      "/profile/avatar/remove",
      { method: "PATCH" },
    );
  },
};
