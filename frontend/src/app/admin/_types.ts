import type {
  AdminModerationUser,
  BackendBooking,
  BackendComment,
  BackendEvent,
} from "@/lib/api";

export type Tab = "organizations" | "moderation";
export type OrgFilter = "all" | "pending" | "approved" | "banned";
export type ViewMode = "list" | "org-detail" | "event-detail" | "user-profile";

export type CommentWithEvent = BackendComment & {
  event: { id: string; title: string };
};

export type UserActivity = {
  user: AdminModerationUser & {
    moderationScore: number;
    moderationOffenseCount: number;
    commentTimeoutUntil: string | null;
    commentBanUntil: string | null;
  };
  events: BackendEvent[];
  comments: CommentWithEvent[];
  bookings: BackendBooking[];
  deletedComments: { comment: CommentWithEvent; deletedAt: string }[];
  stats: {
    totalEvents: number;
    totalComments: number;
    totalBookings: number;
    deletedCommentCount: number;
  };
};

export type EventWithCounts = BackendEvent & {
  _count?: { bookings?: number; comments?: number };
};
