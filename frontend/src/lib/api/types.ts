// Shared type definitions that describe the shape of responses from
// the Evento backend. These types are intentionally close to the
// backend's Prisma models (prefixed "Backend*") so that a schema change
// shows up as a compile error in every consumer at once.

export interface BackendUser {
  id: string;
  email: string;
  username?: string | null;
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  role: string;
  isOrganizer: boolean;
  isBanned?: boolean;
  isPrivate?: boolean;
  onboardingCompleted?: boolean;
  createdAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: BackendUser;
}

export interface InterestOption {
  id: string;
  name: string;
}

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
  organizer?: {
    id: string;
    firstName: string;
    lastName: string;
    username?: string | null;
    organizationProfile?: { id: string };
  };
  tags?: { tag: string }[];
  createdAt: string;
}

export interface BackendBooking {
  id: string;
  userId: string;
  eventId: string;
  status: string;
  createdAt: string;
}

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
  avatarUrl?: string | null;
  isOrganizer: boolean;
  role?: string;
  isBanned?: boolean;
  createdAt: string;
  interests: Array<{
    id: string;
    interest: {
      id: string;
      name: string;
    };
  }>;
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

export interface DirectMessageUser {
  id: string;
  firstName: string;
  lastName: string;
  username: string | null;
  avatarUrl?: string | null;
  role?: string;
  isOnline?: boolean;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
  isRead?: boolean;
  conversationId?: string;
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

export interface BackendComment {
  id: string;
  eventId: string;
  userId: string | null;
  username: string;
  firstName?: string | null;
  lastName?: string | null;
  avatarUrl?: string | null;
  role?: string;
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
