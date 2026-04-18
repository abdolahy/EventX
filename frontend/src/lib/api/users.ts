// User endpoints: the calling user's own profile (me + updates), the
// public profile of any other user, and the interest taxonomy used by
// onboarding / recommendations.

import { apiFetch } from "./client";
import type {
  BackendUser,
  InterestOption,
  PublicUserProfile,
} from "./types";

export const usersApi = {
  me() {
    return apiFetch<BackendUser>("/users/me");
  },

  listInterests() {
    return apiFetch<InterestOption[]>("/users/interests");
  },

  getPublic(userId: string) {
    return apiFetch<PublicUserProfile>(`/users/${userId}`);
  },

  getPublicByUsername(username: string) {
    return apiFetch<PublicUserProfile & Record<string, unknown>>(
      `/users/public/${username}`,
    );
  },

  updateProfile(data: {
    username?: string;
    firstName?: string;
    lastName?: string;
    isPrivate?: boolean;
  }) {
    return apiFetch<BackendUser>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  updateInterests(data: { interestIds: string[] }) {
    return apiFetch<BackendUser>("/users/me/interests", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },
};
