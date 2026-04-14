export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://localhost:8443/api/v1";

function getApiBaseCandidates(): string[] {
  const bases = [API_URL];

  if (typeof window !== "undefined") {
    const { protocol, hostname, port } = window.location;
    const samePort = port ? `:${port}` : "";
    const fallback = `${protocol}//${hostname}${samePort}/api/v1`;
    if (!bases.includes(fallback)) {
      bases.push(fallback);
    }
  }

  return bases;
}

async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit,
  timeoutMs = 12000
) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

// ── Token helpers ──────────────────────────────────────────────────
function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
}

function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("refreshToken");
}

export function setTokens(access: string, refresh: string) {
  localStorage.setItem("accessToken", access);
  localStorage.setItem("refreshToken", refresh);
}

export function clearTokens() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
}

// ── Core fetch wrapper ─────────────────────────────────────────────
async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  const token = getAccessToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const bases = getApiBaseCandidates();
  let lastNetworkError: Error | null = null;

  for (const base of bases) {
    try {
      const res = await fetchWithTimeout(`${base}${path}`, {
        ...options,
        headers,
      });

      // Try to refresh token on 401
      if (res.status === 401 && getRefreshToken()) {
        const refreshed = await tryRefresh(base);
        if (refreshed) {
          headers["Authorization"] = `Bearer ${getAccessToken()}`;
          const retry = await fetchWithTimeout(`${base}${path}`, {
            ...options,
            headers,
          });
          if (!retry.ok) {
            const err = await retry.json().catch(() => ({}));
            throw new Error(err.message || `Request failed: ${retry.status}`);
          }

          if (retry.status === 204) return {} as T;
          return retry.json();
        }
      }

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        // Special handling for 404 on events endpoint - likely backend not running
        if (res.status === 404 && path.includes('/events')) {
          throw new Error(
            `Backend not reachable (404). Is the backend server running on port 4000? ` +
            `Try: cd backend && npm run start:dev`
          );
        }
        throw new Error(err.message || `Request failed: ${res.status}`);
      }

      // Handle 204 No Content
      if (res.status === 204) return {} as T;
      return res.json();
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        lastNetworkError = new Error(
          "Request timed out. Please check if backend is reachable on port 4000."
        );
        continue;
      }

      if (error instanceof TypeError) {
        lastNetworkError = new Error(
          "Cannot reach backend API. Please ensure backend is running and accessible."
        );
        continue;
      }

      throw error;
    }
  }

  if (lastNetworkError) {
    throw lastNetworkError;
  }

  throw new Error("Request failed");
}

async function tryRefresh(baseUrl = API_URL): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  try {
    const res = await fetchWithTimeout(`${baseUrl}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!res.ok) {
      clearTokens();
      return false;
    }

    const data = await res.json();
    setTokens(data.accessToken, data.refreshToken);
    return true;
  } catch {
    clearTokens();
    return false;
  }
}

// ── Auth API ───────────────────────────────────────────────────────
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: BackendUser;
}

export interface BackendUser {
  id: string;
  email: string;
  username?: string | null;
  firstName: string;
  lastName: string;
  role: string;
  isOrganizer: boolean;
  isBanned?: boolean;
  onboardingCompleted?: boolean;
  createdAt?: string;
}

export interface InterestOption {
  id: string;
  name: string;
}

export const authApi = {
  register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    username?: string;
    isOrganizer?: boolean;
    organizationName?: string;
    organizationDescription?: string;
  }) {
    return apiFetch<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  login(data: { email: string; password: string }) {
    return apiFetch<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  me() {
    return apiFetch<BackendUser>("/auth/me");
  },

  refresh() {
    const refreshToken = getRefreshToken();
    return apiFetch<AuthResponse>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });
  },
};

// ── Events API ─────────────────────────────────────────────────────
export interface BackendEvent {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  type: "PUBLIC" | "PRIVATE";
  status: "DRAFT" | "PUBLISHED" | "CANCELLED" | "COMPLETED";
  startTime: string;
  endTime: string | null;
  locationType: "ONLINE" | "PHYSICAL";
  location: string | null;
  capacity: number | null;
  remainingCapacity: number | null;
  organizerId: string;
  organizer?: { id: string; firstName: string; lastName: string };
  tags?: { tag: string }[];
  createdAt: string;
}

export const eventsApi = {
  async list() {
    const res = await apiFetch<{ data: BackendEvent[] }>("/events");
    return res.data;
  },

  async listByOrganizer(organizerId: string) {
    const res = await apiFetch<{ data: BackendEvent[] }>(
      `/events/organizer/${organizerId}`
    );
    return res.data;
  },

  async listTags() {
    const res = await apiFetch<{ data: { tag: string; count: number }[] }>("/events/tags");
    return res.data;
  },

  get(id: string) {
    return apiFetch<BackendEvent>(`/events/${id}`);
  },

  create(data: {
    title: string;
    description?: string;
    type: "PUBLIC" | "PRIVATE";
    startTime: string;
    endTime?: string;
    locationType: "ONLINE" | "PHYSICAL";
    location?: string;
    capacity?: number;
    organizerId: string;
    tags?: string[];
  }) {
    return apiFetch<BackendEvent>("/events", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  publish(id: string) {
    return apiFetch<BackendEvent>(`/events/${id}/publish`, {
      method: "PATCH",
    });
  },

  cancel(id: string) {
    return apiFetch<BackendEvent>(`/events/${id}/cancel`, {
      method: "PATCH",
    });
  },

  // Get personalized recommendations from recommendation system
  async getRecommendations() {
    const res = await apiFetch<{ data: BackendEvent[] }>("/recommendations");
    return res.data;
  },

  // Record event action for recommendation system
  recordAction(eventId: string, action: string, duration?: number) {
    return apiFetch(`/recommendations/events/${eventId}/action`, {
      method: "POST",
      body: JSON.stringify({ action, duration }),
    });
  },

  update(id: string, data: Partial<BackendEvent>) {
    return apiFetch<BackendEvent>(`/events/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  remove(id: string) {
    return apiFetch<{ message: string }>(`/events/${id}`, {
      method: "DELETE",
    });
  },
};

// ── Bookings API ───────────────────────────────────────────────────
export interface BackendBooking {
  id: string;
  userId: string;
  eventId: string;
  status: string;
  createdAt: string;
}

export const bookingsApi = {
  book(eventId: string, userId: string) {
    return apiFetch<BackendBooking>(`/bookings/events/${eventId}`, {
      method: "POST",
      body: JSON.stringify({ userId }),
    });
  },

  async listByEvent(eventId: string) {
    const res = await apiFetch<{ data: BackendBooking[] }>(`/bookings/events/${eventId}`);
    return res.data;
  },

  async listByUser(userId: string) {
    const res = await apiFetch<{ data: BackendBooking[] }>(`/bookings/user/${userId}`);
    return res.data;
  },

  confirm(bookingId: string) {
    return apiFetch<BackendBooking>(`/bookings/${bookingId}/confirm`, { method: "PATCH" });
  },

  cancel(bookingId: string) {
    return apiFetch<BackendBooking>(`/bookings/${bookingId}/cancel`, { method: "PATCH" });
  },
};

// ── Users API ──────────────────────────────────────────────────────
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

  updateProfile(data: { username?: string; firstName?: string; lastName?: string }) {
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

export interface OrganizationProfile {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  approvalStatus: "PENDING" | "APPROVED" | "REJECTED";
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  memberCount?: number;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    username: string | null;
  };
}

export interface PublicUserProfile {
  id: string;
  username: string | null;
  firstName: string;
  lastName: string;
  isOrganizer: boolean;
  createdAt: string;
  interests: Array<{
    id: string;
    interest: {
      id: string;
      name: string;
    };
  }>;
}

export interface DirectMessageUser {
  id: string;
  firstName: string;
  lastName: string;
  username: string | null;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  sender: DirectMessageUser;
  receiver: DirectMessageUser;
}

export interface DirectConversationSummary {
  peer: DirectMessageUser;
  lastMessage: {
    id: string;
    senderId: string;
    receiverId: string;
    content: string;
    createdAt: string;
  };
}

export interface BackendNotification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  metadata?: {
    kind?: string;
    fromUserId?: string;
    messageId?: string;
    [key: string]: unknown;
  } | null;
  isRead: boolean;
  createdAt: string;
}

export const messagesApi = {
  send(data: { senderId: string; receiverId: string; content: string }) {
    return apiFetch<DirectMessage>('/messages', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  listConversation(data: { userId: string; otherUserId: string; limit?: number }) {
    const params = new URLSearchParams({
      userId: data.userId,
      otherUserId: data.otherUserId,
    });
    if (data.limit) {
      params.set('limit', String(data.limit));
    }

    return apiFetch<{ data: DirectMessage[] }>(
      `/messages/conversation?${params.toString()}`,
    );
  },

  listInbox(userId: string) {
    return apiFetch<{ data: DirectConversationSummary[] }>(`/messages/inbox/${userId}`);
  },
};

export const reportsApi = {
  reportComment(commentId: string, data: { reporterUserId: string; reason: string }) {
    return apiFetch<{ id: string; alreadyReported: boolean }>(
      `/reports/comments/${commentId}`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    );
  },

  reportMessage(messageId: string, data: { reporterUserId: string; reason: string }) {
    return apiFetch<{ id: string; alreadyReported: boolean }>(
      `/reports/messages/${messageId}`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    );
  },

  reportUser(userId: string, data: { reporterUserId: string; reason: string }) {
    return apiFetch<{ id: string; alreadyReported: boolean }>(`/reports/users/${userId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

export const notificationsApi = {
  list(page?: number, limit?: number) {
    const params = new URLSearchParams();
    if (page) params.set('page', String(page));
    if (limit) params.set('limit', String(limit));

    const queryString = params.toString();
    return apiFetch<BackendNotification[]>(`/notifications${queryString ? `?${queryString}` : ''}`);
  },

  unreadCount() {
    return apiFetch<{ unreadCount: number }>(`/notifications/unread-count`);
  },

  markRead(notificationId: string) {
    return apiFetch<BackendNotification>(
      `/notifications/${notificationId}/read`,
      {
        method: 'PATCH',
      },
    );
  },

  markAllRead() {
    return apiFetch<{ updated: number }>(
      `/notifications/read-all`,
      {
        method: 'PATCH',
      },
    );
  },
};

export interface AdminOrganization extends OrganizationProfile {
  user?: {
    id: string;
    email: string;
    username: string | null;
    firstName: string;
    lastName: string;
    isBanned: boolean;
    createdAt: string;
  };
}

export interface OrganizationMembership {
  id: string;
  organizationId: string;
  userId: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  role: "MEMBER" | "ADMIN";
  createdAt: string;
  organization?: OrganizationProfile;
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    username: string | null;
  };
}

export interface AdminModerationUser extends BackendUser {
  moderationScore: number;
  moderationOffenseCount: number;
  commentTimeoutUntil: string | null;
  commentBanUntil: string | null;
}

export type AdminReportStatus = "OPEN" | "REVIEWED" | "RESOLVED";
export type AdminReportTargetType = "COMMENT" | "MESSAGE" | "USER";

export interface AdminDeletedComment {
  id: string;
  commentId: string;
  userId: string;
  deletedAt: string;
  user: {
    id: string;
    email: string;
    username: string | null;
    firstName: string;
    lastName: string;
  };
  comment: {
    id: string;
    eventId: string;
    userId: string | null;
    username: string;
    content: string;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
    event: {
      id: string;
      title: string;
    };
    user: {
      id: string;
      username: string | null;
      firstName: string;
      lastName: string;
    } | null;
  };
}

export interface AdminFlaggedComment {
  id: string;
  createdAt: string;
  action: string | null;
  reason: string | null;
  offenseCount: number | null;
  timeoutUntil: string | null;
  commentBanUntil: string | null;
  metadataEventId: string | null;
  user: {
    id: string;
    username: string | null;
    firstName: string;
    lastName: string;
    email: string;
  };
  comment: {
    id: string;
    eventId: string;
    userId: string | null;
    username: string;
    content: string;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
    event: {
      id: string;
      title: string;
    };
  } | null;
}

export interface AdminModerationReport {
  id: string;
  reporterUserId: string;
  targetType: AdminReportTargetType;
  targetId: string;
  reason: string;
  status: AdminReportStatus;
  createdAt: string;
  updatedAt: string;
  reporter: {
    id: string;
    username: string | null;
    firstName: string;
    lastName: string;
    email: string;
  };
  target: unknown;
}

export const organizationsApi = {
  listApproved() {
    return apiFetch<OrganizationProfile[]>("/organizations");
  },

  getById(id: string) {
    return apiFetch<OrganizationProfile>(`/organizations/${id}`);
  },

  getMembers(id: string) {
    return apiFetch<Array<{ id: string; role: string; joinedAt: string; user: PublicUserProfile }>>(`/organizations/${id}/members`);
  },

  requestJoin(id: string) {
    return apiFetch<{ id: string; status: string; message: string }>(`/organizations/${id}/join`, {
      method: "POST",
    });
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
    return apiFetch<Array<{ id: string; user: PublicUserProfile; requestedAt: string }>>("/organizations/my/organization/requests");
  },

  approveRequest(membershipId: string) {
    return apiFetch<{ id: string; status: string; message: string }>(`/organizations/memberships/${membershipId}/approve`, {
      method: "PATCH",
    });
  },

  rejectRequest(membershipId: string) {
    return apiFetch<{ message: string }>(`/organizations/memberships/${membershipId}/reject`, {
      method: "PATCH",
    });
  },

  me() {
    return apiFetch<OrganizationProfile>("/organizations/me");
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

  // Organization Chat
  getMyChatRooms() {
    return apiFetch<Array<{ id: string; name: string; description: string | null; memberCount: number; isOwner: boolean }>>("/organizations/my/chat-rooms");
  },

  getOrgMessages(orgId: string) {
    return apiFetch<Array<{ id: string; content: string; createdAt: string; username: string; user: { id: string; firstName: string; lastName: string; username: string | null } }>>(`/organizations/${orgId}/messages`);
  },

  sendOrgMessage(orgId: string, content: string) {
    return apiFetch<{ id: string; content: string; createdAt: string; username: string; user: { id: string; firstName: string; lastName: string; username: string | null } }>(`/organizations/${orgId}/messages`, {
      method: "POST",
      body: JSON.stringify({ content }),
    });
  },
};

export const adminApi = {
  login(username: string, password: string) {
    return apiFetch<{ success: boolean; username: string; message?: string }>(
      "/admin/login",
      {
        method: "POST",
        body: JSON.stringify({ username, password }),
      },
    );
  },

  listOrganizations(adminUsername: string) {
    return apiFetch<AdminOrganization[]>("/admin/organizations", {
      headers: { "x-admin-username": adminUsername },
    });
  },

  getStats(adminUsername: string) {
    return apiFetch<{
      users: { total: number; banned: number };
      organizations: { total: number; pending: number };
      events: { total: number };
      comments: { total: number };
      bookings: { total: number };
    }>("/admin/stats", {
      headers: { "x-admin-username": adminUsername },
    });
  },

  listUsers(adminUsername: string) {
    return apiFetch<BackendUser[]>("/admin/users", {
      headers: { "x-admin-username": adminUsername },
    });
  },

  getUserDetails(id: string, adminUsername: string) {
    return apiFetch<BackendUser & { 
      events: BackendEvent[]; 
      comments: (BackendComment & { event: { id: string; title: string } })[];
      bookings: BackendBooking[];
      _count: { events: number; comments: number; bookings: number };
    }>(`/admin/users/${id}`, {
      headers: { "x-admin-username": adminUsername },
    });
  },

  getOrgDetails(id: string, adminUsername: string) {
    return apiFetch<AdminOrganization & { 
      events: (BackendEvent & { _count: { comments: number; bookings: number } })[];
      comments: (BackendComment & { user: BackendUser; event: { id: string; title: string } })[];
    }>(`/admin/organizations/${id}`, {
      headers: { "x-admin-username": adminUsername },
    });
  },

  banOrganization(id: string, adminUsername: string) {
    return apiFetch<AdminOrganization>(`/admin/organizations/${id}/ban`, {
      method: "PATCH",
      headers: { "x-admin-username": adminUsername },
    });
  },

  unbanOrganization(id: string, adminUsername: string) {
    return apiFetch<AdminOrganization>(`/admin/organizations/${id}/unban`, {
      method: "PATCH",
      headers: { "x-admin-username": adminUsername },
    });
  },

  unbanUser(id: string, adminUsername: string) {
    return apiFetch<{ success: true; user: BackendUser; message: string }>(`/admin/users/${id}/unban`, {
      method: "PATCH",
      headers: { "x-admin-username": adminUsername },
    });
  },

  banUser(id: string, adminUsername: string) {
    return apiFetch<{ success: true; user: BackendUser; message: string }>(`/admin/users/${id}/ban`, {
      method: "PATCH",
      headers: { "x-admin-username": adminUsername },
    });
  },

  listModerationUsers(adminUsername: string, search?: string) {
    const params = new URLSearchParams();
    if (search?.trim()) {
      params.set("search", search.trim());
    }

    const suffix = params.toString() ? `?${params.toString()}` : "";
    return apiFetch<AdminModerationUser[]>(`/admin/moderation/users${suffix}`, {
      headers: { "x-admin-username": adminUsername },
    });
  },

  listDeletedComments(adminUsername: string, page = 1, limit = 20) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    return apiFetch<{
      data: AdminDeletedComment[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    }>(`/admin/moderation/deleted-comments?${params.toString()}`, {
      headers: { "x-admin-username": adminUsername },
    });
  },

  listFlaggedComments(adminUsername: string, limit = 50) {
    const params = new URLSearchParams({ limit: String(limit) });
    return apiFetch<{ data: AdminFlaggedComment[] }>(
      `/admin/moderation/flagged-comments?${params.toString()}`,
      {
        headers: { "x-admin-username": adminUsername },
      },
    );
  },

  listReports(
    adminUsername: string,
    options?: {
      page?: number;
      limit?: number;
      status?: AdminReportStatus;
      targetType?: AdminReportTargetType;
    },
  ) {
    const params = new URLSearchParams({
      page: String(options?.page ?? 1),
      limit: String(options?.limit ?? 20),
    });
    if (options?.status) {
      params.set("status", options.status);
    }
    if (options?.targetType) {
      params.set("targetType", options.targetType);
    }

    return apiFetch<{
      data: AdminModerationReport[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    }>(`/admin/moderation/reports?${params.toString()}`, {
      headers: { "x-admin-username": adminUsername },
    });
  },

  updateReportStatus(
    reportId: string,
    status: AdminReportStatus,
    adminUsername: string,
  ) {
    return apiFetch<AdminModerationReport>(`/admin/moderation/reports/${reportId}/status`, {
      method: "PATCH",
      headers: { "x-admin-username": adminUsername },
      body: JSON.stringify({ status }),
    });
  },

  revertUserModeration(
    userId: string,
    adminUsername: string,
    options?: { resetHistory?: boolean },
  ) {
    return apiFetch<{
      success: true;
      user: AdminModerationUser;
      message: string;
    }>(`/admin/moderation/users/${userId}/revert`, {
      method: "PATCH",
      headers: { "x-admin-username": adminUsername },
      body: JSON.stringify({ resetHistory: Boolean(options?.resetHistory) }),
    });
  },

  restoreDeletedComment(commentId: string, adminUsername: string) {
    return apiFetch<{
      success: true;
      message: string;
    }>(`/admin/moderation/comments/${commentId}/restore`, {
      method: "PATCH",
      headers: { "x-admin-username": adminUsername },
    });
  },

  listApprovedOrganizations(adminUsername: string) {
    return apiFetch<AdminOrganization[]>("/admin/organizations/approved", {
      headers: { "x-admin-username": adminUsername },
    });
  },

  reviewOrganization(id: string, status: "APPROVED" | "REJECTED", adminUsername: string) {
    return apiFetch<AdminOrganization>(`/admin/organizations/${id}/review`, {
      method: "PATCH",
      headers: { "x-admin-username": adminUsername },
      body: JSON.stringify({ status }),
    });
  },

  deleteComment(id: string, adminUsername: string) {
    return apiFetch<{ success: true; message: string }>(`/admin/comments/${id}`, {
      method: "DELETE",
      headers: { "x-admin-username": adminUsername },
    });
  },

  warnUser(id: string, reason: string, adminUsername: string) {
    return apiFetch<{ success: true; message: string }>(`/admin/users/${id}/warn`, {
      method: "POST",
      headers: { "x-admin-username": adminUsername },
      body: JSON.stringify({ reason }),
    });
  },

  getUserActivity(id: string, adminUsername: string) {
    return apiFetch<{
      user: BackendUser & {
        moderationScore: number;
        moderationOffenseCount: number;
        commentTimeoutUntil: string | null;
        commentBanUntil: string | null;
      };
      events: BackendEvent[];
      comments: (BackendComment & { event: { id: string; title: string } })[];
      bookings: BackendBooking[];
      deletedComments: { comment: BackendComment & { event: { id: string; title: string } }; deletedAt: string }[];
      stats: {
        totalEvents: number;
        totalComments: number;
        totalBookings: number;
        deletedCommentCount: number;
      };
    }>(`/admin/users/${id}/activity`, {
      headers: { "x-admin-username": adminUsername },
    });
  },
};

export interface BackendComment {
  id: string;
  eventId: string;
  userId: string | null;
  username: string;
  content: string;
  isDeleted?: boolean;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  moderationAction?: string;
  moderationReason?: string | null;
  voteScore?: number;
  userVote?: number;
  replies?: BackendComment[];
}

export interface CommentsListResponse {
  data: BackendComment[];
  meta: {
    total: number;
    eventId: string;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
  };
}

export const commentsApi = {
  listByEvent(eventId: string, page = 1, limit = 10, userId?: string) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (userId) {
      params.set('userId', userId);
    }

    return apiFetch<CommentsListResponse>(
      `/events/${eventId}/comments?${params.toString()}`
    );
  },

  create(data: {
    eventId: string;
    userId: string;
    content: string;
    parentId?: string;
  }) {
    return apiFetch<BackendComment>("/comments", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  remove(commentId: string, userId: string) {
    const suffix = `?userId=${encodeURIComponent(userId)}`;
    return apiFetch<{ message: string }>(`/comments/${commentId}${suffix}`, {
      method: "DELETE",
    });
  },

  update(commentId: string, data: { userId: string; content: string }) {
    return apiFetch<BackendComment>(`/comments/${commentId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  vote(commentId: string, data: { userId: string; value: -1 | 0 | 1 }) {
    return apiFetch<{ commentId: string; userId: string; userVote: number; voteScore: number }>(
      `/comments/${commentId}/vote`,
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    );
  },
};
