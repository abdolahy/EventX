// Organization endpoints. Covers three distinct surfaces:
//   - public browsing: listApproved / getById / getMembers
//   - membership lifecycle: requestJoin / leave / approveRequest / rejectRequest
//   - organization owner self-service: me / updateMine / org-wide chat
// Note: the admin approval flow (listPending / review) is *not* used by
// the trimmed admin panel — that panel uses adminApi.reviewOrganization
// instead — but these methods are kept because `dashboard/org/page.tsx`
// still calls them for the owner's own perspective.

import { apiFetch } from "./client";
import type {
  OrganizationMembership,
  OrganizationProfile,
  PublicUserProfile,
} from "./types";

export const organizationsApi = {
  listApproved() {
    return apiFetch<OrganizationProfile[]>("/organizations");
  },

  getById(id: string) {
    return apiFetch<OrganizationProfile>(`/organizations/${id}`);
  },

  getMembers(id: string) {
    return apiFetch<
      Array<{
        id: string;
        role: string;
        joinedAt: string;
        user: PublicUserProfile;
      }>
    >(`/organizations/${id}/members`);
  },

  requestJoin(id: string) {
    return apiFetch<{ id: string; status: string; message: string }>(
      `/organizations/${id}/join`,
      {
        method: "POST",
      },
    );
  },

  leave(id: string) {
    return apiFetch<{ message: string }>(`/organizations/${id}/leave`, {
      method: "POST",
    });
  },

  getMyMemberships() {
    return apiFetch<OrganizationMembership[]>("/organizations/my/memberships");
  },

  getMyOrgRequests() {
    return apiFetch<
      Array<{ id: string; user: PublicUserProfile; requestedAt: string }>
    >("/organizations/my/organization/requests");
  },

  approveRequest(membershipId: string) {
    return apiFetch<{ id: string; status: string; message: string }>(
      `/organizations/memberships/${membershipId}/approve`,
      {
        method: "PATCH",
      },
    );
  },

  rejectRequest(membershipId: string) {
    return apiFetch<{ message: string }>(
      `/organizations/memberships/${membershipId}/reject`,
      {
        method: "PATCH",
      },
    );
  },

  removeMember(membershipId: string) {
    return apiFetch<{ message: string }>(
      `/organizations/memberships/${membershipId}`,
      {
        method: "DELETE",
      },
    );
  },

  me() {
    return apiFetch<OrganizationProfile | null>("/organizations/me");
  },

  updateMine(data: { name?: string; description?: string }) {
    return apiFetch<OrganizationProfile>("/organizations/me", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  listPending() {
    return apiFetch<OrganizationProfile[]>("/organizations/pending");
  },

  review(id: string, status: "APPROVED" | "REJECTED") {
    return apiFetch<OrganizationProfile>(`/organizations/${id}/review`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  getMyChatRooms() {
    return apiFetch<
      Array<{
        id: string;
        name: string;
        description: string | null;
        memberCount: number;
        isOwner: boolean;
      }>
    >("/organizations/my/chat-rooms");
  },

  getOrgMessages(orgId: string) {
    return apiFetch<
      Array<{
        id: string;
        content: string;
        createdAt: string;
        username: string;
        user: {
          id: string;
          firstName: string;
          lastName: string;
          username: string | null;
        };
      }>
    >(`/organizations/${orgId}/messages`);
  },

  sendOrgMessage(orgId: string, content: string) {
    return apiFetch<{
      id: string;
      content: string;
      createdAt: string;
      username: string;
      user: {
        id: string;
        firstName: string;
        lastName: string;
        username: string | null;
      };
    }>(`/organizations/${orgId}/messages`, {
      method: "POST",
      body: JSON.stringify({ content }),
    });
  },
};
