# Frontend Evaluation Cheat Sheet

> **Quick reference for 42 evaluation** — Know these points cold.

---

## The 30-Second Pitch

> "This is a Next.js 16 event management platform. We use React Context for auth state, TanStack Query for server state caching, and a custom 'Humble Design' system for the marketing pages while shadcn/ui handles the app interface. JWT tokens stored in localStorage with automatic refresh on expiry."

---

## Key Architecture Decisions (They WILL Ask)

### 1. Why Next.js with "use client" everywhere?

**Answer:** App Router gives us nested layouts and future-proofing, but we use client-side rendering because:
- JWT auth requires localStorage (not available server-side)
- Simpler mental model, no hydration mismatches
- Our app is heavily interactive (real-time messaging, polling)

**File:** `src/app/layout.tsx`

---

### 2. How does authentication work?

**The Flow:**
```
1. User clicks "Login with 42"
2. OAuth to 42 API → backend validates → returns JWT pair
3. Tokens stored in localStorage (access + refresh)
4. Every API call includes: Authorization: Bearer <token>
5. On 401: client auto-calls /auth/refresh → retries request
6. On logout: clear tokens + clear query cache
```

**Key Files:**
- `src/lib/api/client.ts` — Token refresh logic (lines 120-145)
- `src/contexts/AuthContext.tsx` — Global auth state

**Critical Code:**
```typescript
// client.ts - Automatic token refresh
if (response.status === 401 && getRefreshToken()) {
  const refreshed = await tryRefresh(base);
  if (refreshed) {
    // Retry original request with new token
    const retry = await fetchWithTimeout(...);
  }
}
```

---

### 3. State Management Strategy

| What | Tool | Why |
|------|------|-----|
| Server data | TanStack Query | Caching, background updates, deduping |
| Auth user | React Context | Global, changes rarely |
| Form state | react-hook-form + zod | Validation, performance |
| Complex features | Custom hooks | Reusable logic (useFriendships) |

**File:** `src/providers/Providers.tsx` — See QueryClient config

---

### 4. Design System - Why Two?

| System | Use Case | Key Traits |
|--------|----------|------------|
| **Humble** | Landing page, marketing | Dark, glassmorphism, serif headings |
| **shadcn/ui** | App pages (/events, /dashboard) | Accessible, Radix primitives |

**CSS Variables (globals.css):**
```css
--color-bg: #080c14;           /* Deep dark */
--color-accent: #6c7ee1;       /* Purple */
--font-heading: "Playfair Display"; /* Serif */
```

---

## Must-Know File Locations

### Auth & API
```
src/contexts/AuthContext.tsx          # Global auth state
src/lib/api/client.ts                 # HTTP client + JWT refresh
src/lib/api/types.ts                  # Backend type definitions
```

### Core UI
```
src/app/layout.tsx                    # Root layout
src/providers/Providers.tsx           # Provider tree
src/app/globals.css                   # Global styles + CSS vars
src/components/ui/button.tsx          # shadcn component pattern
```

### Major Features
```
src/app/events/page.tsx               # Event browsing
src/app/events/_hooks/useEventsList.ts # Events data fetching
src/app/dashboard/page.tsx            # Role-based redirect
src/hooks/useFriendships.ts           # Friends + polling
```

---

## Role-Based Routing (Dashboard)

**File:** `src/app/dashboard/page.tsx`

```typescript
// What happens when user visits /dashboard:
if (user?.role === "SUPER_ADMIN") → /events (they manage via inline)
if (user?.isOrganizer) → /dashboard/org (organizer dashboard)  
else → /events (regular user)
```

**User Roles:**
- `USER` — Browse, book, message
- `ORGANIZER` — Create events, manage org profile
- `SUPER_ADMIN` — Admin panel, user management, moderation

---

## Data Fetching Pattern

**File:** `src/app/events/_hooks/useEventsList.ts`

```typescript
// Standard pattern for server state:
const { data, isLoading, error } = useQuery({
  queryKey: ["events", filters],
  queryFn: () => eventsApi.getEvents(filters),
  staleTime: 30000, // 30s cache
});

// For mutations:
const mutation = useMutation({
  mutationFn: eventsApi.createEvent,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["events"] });
  },
});
```

---

## Friendship System (Complex Feature)

**File:** `src/hooks/useFriendships.ts`

**Features:**
- Send/accept/reject friend requests
- Real-time presence (online/offline)
- Polls every 8 seconds for updates
- Required for messaging (can't DM non-friends)

**Key insight:** Uses optimistic updates for better UX
```typescript
// Optimistic update example
const sendFriendRequest = async (receiverId) => {
  const newRequest = await friendsApi.sendRequest(receiverId);
  setPendingRequests(prev => [...prev, newRequest]); // Immediate UI update
  toast.success("Request sent!");
};
```

---

## API Layer Architecture

**Pattern:** Barrel exports + domain separation

```typescript
// src/lib/api/index.ts — Single import point
export * from "./client";
export * from "./types";
export * from "./events";
export * from "./auth";
// ...

// Usage in component:
import { eventsApi, type BackendEvent } from "@/lib/api";

// Domain API structure:
export const eventsApi = {
  getEvents: (params) => apiFetch(`/events?${params}`),
  getEvent: (id) => apiFetch(`/events/${id}`),
  createEvent: (data) => apiFetch("/events", { method: "POST", body: JSON.stringify(data) }),
};
```

---

## Common Gotchas (Be Ready)

### Q: How do you handle token expiry?
**A:** Transparent refresh in `apiFetch`. On 401, try refresh, retry original request. User never knows.

### Q: Why localStorage not cookies?
**A:** Simpler CSRF story (no cookies to forge), works with our API architecture, no SSR complexity.

### Q: How do you prevent auth-required API calls for logged-out users?
**A:** `hasAccessToken()` check before calling protected endpoints. Prevents 401 noise in console.

**File:** `src/hooks/useFriendships.ts` line 40:
```typescript
const loadFriends = useCallback(async () => {
  if (!hasAccessToken()) return; // Guard for logged-out users
  // ... fetch
}, []);
```

### Q: Error handling strategy?
**A:** 
- ApiError class with HTTP status
- ErrorBoundary for React crashes
- Toast notifications for user feedback
- Special handling: 401→refresh, network error→"API unreachable"

---

## Tech Stack Cheat Sheet

| Category | Library |
|----------|---------|
| Framework | Next.js 16 + React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| Components | shadcn/ui + Radix UI |
| Server State | TanStack Query v5 |
| Forms | react-hook-form + zod |
| Animations | framer-motion |
| Icons | lucide-react |
| Real-time | socket.io-client |

---

## If They Ask to See Code...

**Show these files in this order:**

1. **`src/app/layout.tsx`** — Clean root layout, providers
2. **`src/providers/Providers.tsx`** — Provider tree order matters
3. **`src/contexts/AuthContext.tsx`** — Auth state management
4. **`src/lib/api/client.ts`** — API client with token refresh
5. **`src/lib/api/types.ts`** — Type safety demonstration
6. **`src/app/events/page.tsx`** — Real page using the architecture

---

## Deployment

**Docker:** Multi-stage build in `Dockerfile`
**Ports:** 
- Dev: `0.0.0.0:8080`
- API URL: Auto-detects from `window.location` or uses `NEXT_PUBLIC_API_URL`

---

## Confidence Tips

- **Know the auth flow cold** — draw it if needed
- **Explain WHY, not just WHAT** — "We chose X because Y"
- **Point to actual code** — line numbers show you know the codebase
- **Admit trade-offs** — "We accepted client-side rendering for simplicity"
- **Demo > explain** — Show the live app working

---

*You've got this. Understand the architecture deeply, not just memorize paths.*
