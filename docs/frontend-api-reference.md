# Frontend API Reference

Complete reference for the frontend API layer (`@/lib/api.ts`).

## Core API Infrastructure

### API Base URL Configuration

```typescript
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
```

The API client tries multiple base URLs:
1. Primary: `NEXT_PUBLIC_API_URL` env variable
2. Fallback: `window.location.protocol + window.location.hostname:4000/api/v1`

### Token Management

```typescript
// Storage keys
localStorage.getItem("accessToken");
localStorage.getItem("refreshToken");

// Helper functions
setTokens(access: string, refresh: string);  // Store tokens
clearTokens();                                // Remove tokens
getAccessToken();                              // Get token (client-side only)
getRefreshToken();                             // Get refresh token
```

### Request Flow

```
Component calls api function
    ↓
apiFetch() adds Authorization header
    ↓
Request sent with 12s timeout
    ↓
If 401 → tryRefresh() attempts token refresh
    ↓
If refresh succeeds → retry original request
    ↓
If refresh fails → clearTokens(), throw error
```

---

## Authentication API

### `authApi.register(data)`

Register a new user account.

**Parameters:**
```typescript
{
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username?: string;
  isOrganizer?: boolean;
  organizationName?: string;
  organizationDescription?: string;
}
```

**Returns:** `Promise<AuthResponse>`

```typescript
{
  accessToken: string;
  refreshToken: string;
  user: BackendUser;
}
```

**Usage:**
```tsx
const response = await authApi.register({
  email: "user@example.com",
  password: "securepassword",
  firstName: "John",
  lastName: "Doe",
  isOrganizer: true,
  organizationName: "Tech Events Co"
});

setTokens(response.accessToken, response.refreshToken);
```

---

### `authApi.login(data)`

Authenticate existing user.

**Parameters:**
```typescript
{
  email: string;
  password: string;
}
```

**Returns:** `Promise<AuthResponse>`

**Usage:**
```tsx
const response = await authApi.login({
  email: "user@example.com",
  password: "securepassword"
});

setTokens(response.accessToken, response.refreshToken);
```

---

### `authApi.me()`

Get current authenticated user profile.

**Returns:** `Promise<BackendUser>`

**BackendUser Interface:**
```typescript
{
  id: string;
  email: string;
  username?: string | null;
  firstName: string;
  lastName: string;
  role: string;           // "USER" | "SUPER_ADMIN"
  isOrganizer: boolean;
  isBanned?: boolean;
  avatarUrl: string | null;
  onboardingCompleted?: boolean;
  createdAt?: string;
}
```

**Usage:**
```tsx
const user = await authApi.me();
console.log(user.role, user.isOrganizer);
```

---

### `authApi.refresh()`

Manually refresh tokens.

**Returns:** `Promise<AuthResponse>`

**Note:** Usually auto-called by apiFetch on 401, rarely needed manually.

---

## Events API

### `eventsApi.list()`

Get all published events.

**Returns:** `Promise<BackendEvent[]>`

**BackendEvent Interface:**
```typescript
{
  id: string;
  title: string;
  description: string | null;
  type: "PUBLIC" | "PRIVATE";
  status: "DRAFT" | "PUBLISHED" | "CANCELLED" | "COMPLETED";
  startTime: string;      // ISO date string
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
  };
  tags?: { tag: string }[];
  createdAt: string;
}
```

---

### `eventsApi.listByOrganizer(organizerId)`

Get events by specific organizer.

**Parameters:** `organizerId: string`

**Returns:** `Promise<BackendEvent[]>`

---

### `eventsApi.get(id)`

Get single event details.

**Parameters:** `id: string`

**Returns:** `Promise<BackendEvent>`

---

### `eventsApi.create(data)`

Create new event (requires authentication).

**Parameters:**
```typescript
{
  title: string;
  description?: string;
  type: "PUBLIC" | "PRIVATE";
  startTime: string;      // ISO format
  endTime?: string;
  locationType: "ONLINE" | "PHYSICAL";
  location?: string;
  capacity?: number;
  organizerId: string;
  tags?: string[];
}
```

**Returns:** `Promise<BackendEvent>`

**Usage:**
```tsx
const event = await eventsApi.create({
  title: "Tech Conference 2024",
  type: "PUBLIC",
  startTime: new Date().toISOString(),
  locationType: "PHYSICAL",
  location: "Convention Center",
  capacity: 500,
  organizerId: user.id,
  tags: ["tech", "networking"]
});
```

---

### `eventsApi.publish(id)`

Publish a draft event.

**Parameters:** `id: string`

**Returns:** `Promise<BackendEvent>`

---

### `eventsApi.cancel(id)`

Cancel a published event.

**Parameters:** `id: string`

**Returns:** `Promise<BackendEvent>`

---

### `eventsApi.update(id, data)`

Update event details.

**Parameters:**
- `id: string`
- `data: Partial<BackendEvent>`

**Returns:** `Promise<BackendEvent>`

---

### `eventsApi.remove(id)`

Delete event (only DRAFT or CANCELLED).

**Parameters:** `id: string`

**Returns:** `Promise<{ message: string }>`

---

## Bookings API

### `bookingsApi.list()`

List all bookings (admin/organizer).

**Returns:** `Promise<BackendBooking[]>`

**BackendBooking Interface:**
```typescript
{
  id: string;
  userId: string;
  eventId: string;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  createdAt: string;
}
```

---

### `bookingsApi.listByEvent(eventId)`

Get bookings for specific event.

**Parameters:** `eventId: string`

**Returns:** `Promise<BackendBooking[]>`

---

### `bookingsApi.listByUser(userId)`

Get user's bookings.

**Parameters:** `userId: string`

**Returns:** `Promise<BackendBooking[]>`

---

### `bookingsApi.get(id)`

Get single booking.

**Parameters:** `id: string`

**Returns:** `Promise<BackendBooking>`

---

### `bookingsApi.book(eventId, userId)`

Create booking request.

**Parameters:**
- `eventId: string`
- `userId: string`

**Returns:** `Promise<BackendBooking>`

---

### `bookingsApi.confirm(id)`

Confirm pending booking (organizer action).

**Parameters:** `id: string`

**Returns:** `Promise<BackendBooking>`

---

### `bookingsApi.cancel(id)`

Cancel booking.

**Parameters:** `id: string`

**Returns:** `Promise<BackendBooking>`

---

## Users API

### `usersApi.get(id)`

Get user by ID.

**Parameters:** `id: string`

**Returns:** `Promise<BackendUser>`

---

### `usersApi.search(query)`

Search users by name/email.

**Parameters:** `query: string`

**Returns:** `Promise<BackendUser[]>`

---

### `usersApi.update(data)`

Update current user profile.

**Parameters:**
```typescript
{
  firstName?: string;
  lastName?: string;
  username?: string;
  avatarUrl?: string;
  interests?: string[];
}
```

**Returns:** `Promise<BackendUser>`

---

## Messages API

### `messagesApi.getConversation(userId)`

Get conversation between current user and another.

**Parameters:** `userId: string`

**Returns:** `Promise<BackendMessage[]>`

**BackendMessage Interface:**
```typescript
{
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
}
```

---

### `messagesApi.send(data)`

Send direct message.

**Parameters:**
```typescript
{
  receiverId: string;
  content: string;
}
```

**Returns:** `Promise<BackendMessage>`

---

### `messagesApi.getInbox()`

Get inbox summary (conversations list).

**Returns:** `Promise<InboxItem[]>`

```typescript
{
  userId: string;
  username: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}
```

---

## Notifications API

### `notificationsApi.list(params)`

Get user notifications.

**Parameters:**
```typescript
{
  userId: string;
  page?: number;
  limit?: number;
}
```

**Returns:** `Promise<{ data: BackendNotification[] }>`

**BackendNotification Interface:**
```typescript
{
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  metadata?: Record<string, unknown>;
  createdAt: string;
}
```

---

### `notificationsApi.unreadCount(userId)`

Get unread notification count.

**Parameters:** `userId: string`

**Returns:** `Promise<{ unreadCount: number }>`

---

### `notificationsApi.markAsRead(notificationId)`

Mark single notification as read.

**Parameters:** `notificationId: string`

**Returns:** `Promise<void>`

---

### `notificationsApi.markAllAsRead(userId)`

Mark all notifications as read.

**Parameters:** `userId: string`

**Returns:** `Promise<void>`

---

## Organizations API

### `organizationsApi.list()`

List all approved organizations.

**Returns:** `Promise<OrganizationProfile[]>`

**OrganizationProfile Interface:**
```typescript
{
  id: string;
  userId: string;
  name: string;
  description: string | null;
  approvalStatus: "PENDING" | "APPROVED" | "REJECTED";
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  user: BackendUser;
}
```

---

### `organizationsApi.get(id)`

Get organization by ID.

**Parameters:** `id: string`

**Returns:** `Promise<OrganizationProfile>`

---

### `organizationsApi.join(id)`

Request to join organization.

**Parameters:** `id: string`

**Returns:** `Promise<{ message: string }>`

---

### `organizationsApi.leave(id)`

Leave organization.

**Parameters:** `id: string`

**Returns:** `Promise<{ message: string }>`

---

### `organizationsApi.me()`

Get current user's organization profile.

**Returns:** `Promise<OrganizationProfile>`

---

### `organizationsApi.updateMine(data)`

Update organization profile.

**Parameters:**
```typescript
{
  name?: string;
  description?: string;
}
```

**Returns:** `Promise<OrganizationProfile>`

---

### `organizationsApi.approveRequest(membershipId)`

Approve membership request.

**Parameters:** `membershipId: string`

**Returns:** `Promise<{ id: string; status: string; message: string }>`

---

### `organizationsApi.rejectRequest(membershipId)`

Reject membership request.

**Parameters:** `membershipId: string`

**Returns:** `Promise<{ message: string }>`

---

## Comments API

### `commentsApi.listByEvent(eventId, page?, limit?, userId?)`

Get comments for an event.

**Parameters:**
- `eventId: string`
- `page?: number` (default: 1)
- `limit?: number` (default: 10)
- `userId?: string` (for voting context)

**Returns:** `Promise<CommentsListResponse>`

**CommentsListResponse:**
```typescript
{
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
```

**BackendComment:**
```typescript
{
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
  userVote?: number;  // -1, 0, or 1
  replies?: BackendComment[];
}
```

---

### `commentsApi.create(data)`

Post a comment.

**Parameters:**
```typescript
{
  eventId: string;
  userId: string;
  content: string;
  parentId?: string;  // For replies
}
```

**Returns:** `Promise<BackendComment>`

---

### `commentsApi.vote(commentId, data)`

Vote on a comment.

**Parameters:**
- `commentId: string`
- `data: { userId: string; value: -1 | 0 | 1 }`

**Returns:** `Promise<{ commentId: string; userId: string; userVote: number; voteScore: number }>`

---

### `commentsApi.update(commentId, data)`

Edit comment.

**Parameters:**
- `commentId: string`
- `data: { userId: string; content: string }`

**Returns:** `Promise<BackendComment>`

---

### `commentsApi.remove(commentId, userId)`

Delete comment.

**Parameters:**
- `commentId: string`
- `userId: string`

**Returns:** `Promise<{ message: string }>`

---

## Reports API

### `reportsApi.create(data)`

Report content (comment, message, or user).

**Parameters:**
```typescript
{
  targetType: "COMMENT" | "MESSAGE" | "USER";
  targetId: string;
  reason: string;
}
```

**Returns:** `Promise<Report>`

**Report Interface:**
```typescript
{
  id: string;
  reporterUserId: string;
  targetType: "COMMENT" | "MESSAGE" | "USER";
  targetId: string;
  reason: string;
  status: "OPEN" | "REVIEWED" | "RESOLVED";
  createdAt: string;
}
```

---

## Admin API

**Note:** All admin endpoints require `x-admin-username` header.

### `adminApi.getStats(adminUsername)`

Get platform statistics.

**Parameters:** `adminUsername: string`

**Returns:** `Promise<StatsResponse>`

```typescript
{
  users: { total: number; banned: number };
  organizations: { total: number; pending: number };
  events: { total: number };
  comments: { total: number };
  bookings: { total: number };
}
```

---

### `adminApi.listUsers(adminUsername)`

List all users.

**Parameters:** `adminUsername: string`

**Returns:** `Promise<BackendUser[]>`

---

### `adminApi.getUserDetails(id, adminUsername)`

Get detailed user info with activity.

**Parameters:**
- `id: string`
- `adminUsername: string`

**Returns:** `Promise<UserDetailsResponse>`

---

### `adminApi.listOrganizations(adminUsername)`

List all organizations.

**Parameters:** `adminUsername: string`

**Returns:** `Promise<AdminOrganization[]>`

---

### `adminApi.reviewOrganization(id, status, adminUsername)`

Approve or reject organization.

**Parameters:**
- `id: string`
- `status: "APPROVED" | "REJECTED"`
- `adminUsername: string`

**Returns:** `Promise<AdminOrganization>`

---

### `adminApi.banOrganization(id, adminUsername)`

Ban an organization.

**Parameters:**
- `id: string`
- `adminUsername: string`

**Returns:** `Promise<AdminOrganization>`

---

### `adminApi.unbanOrganization(id, adminUsername)`

Unban an organization.

**Parameters:**
- `id: string`
- `adminUsername: string`

**Returns:** `Promise<AdminOrganization>`

---

### `adminApi.unbanUser(id, adminUsername)`

Unban a user.

**Parameters:**
- `id: string`
- `adminUsername: string`

**Returns:** `Promise<{ success: true; user: BackendUser; message: string }>`

---

### `adminApi.deleteComment(id, adminUsername)`

Delete any comment as admin.

**Parameters:**
- `id: string`
- `adminUsername: string`

**Returns:** `Promise<{ success: true; message: string }>`

---

## Error Handling

All API functions throw errors with descriptive messages:

```typescript
try {
  const events = await eventsApi.list();
} catch (error) {
  if (error instanceof Error) {
    // "Request timed out. Please check if backend is reachable on port 4000."
    // "Cannot reach backend API. Please ensure backend is running and accessible."
    // "Request failed: 403" (backend error with message)
    console.error(error.message);
  }
}
```

---

## Usage with React Query

Recommended pattern for data fetching:

```tsx
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { eventsApi } from "@/lib/api";

// Read data
function useEvents() {
  return useQuery({
    queryKey: ["events"],
    queryFn: () => eventsApi.list(),
  });
}

// Write data
function useCreateEvent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: eventsApi.create,
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
  });
}
```

---

## Usage with Auth Context

```tsx
import { useAuth } from "@/contexts/AuthContext";
import { eventsApi } from "@/lib/api";

function CreateEventButton() {
  const { user } = useAuth();
  
  const handleCreate = async () => {
    if (!user) {
      // Redirect to login
      return;
    }
    
    const event = await eventsApi.create({
      title: "My Event",
      organizerId: user.id,
      // ...
    });
  };
  
  return <button onClick={handleCreate}>Create Event</button>;
}
```
