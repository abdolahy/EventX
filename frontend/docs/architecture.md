# Evento Frontend Documentation

> **Project**: ft_transcendence (Event Management Platform)  
> **Framework**: Next.js 16 + React 19 + TypeScript  
> **Styling**: Tailwind CSS v4 + Custom Design System  
> **Evaluation Context**: 42 School Final Project

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Tech Stack & Dependencies](#2-tech-stack--dependencies)
3. [Project Structure](#3-project-structure)
4. [Design System](#4-design-system)
5. [Authentication Flow](#5-authentication-flow)
6. [API Layer](#6-api-layer)
7. [State Management](#7-state-management)
8. [Key Features Explained](#8-key-features-explained)
9. [Routing Structure](#9-routing-structure)
10. [Component Architecture](#10-component-architecture)
11. [Evaluation Talking Points](#11-evaluation-talking-points)

---

## 1. Architecture Overview

The frontend follows a **modern React architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────────┐
│                        PRESENTATION LAYER                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │   shadcn/ui   │  │ Humble Design│  │   Landing Page       │  │
│  │  (app pages)  │  │  (marketing) │  │   Components         │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│                        STATE MANAGEMENT                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │ React Context│  │TanStack Query│  │    Custom Hooks      │  │
│  │   (Auth)     │  │(Server State)│  │   (useFriendships)   │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│                          API LAYER                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │ api/client   │  │ Domain APIs  │  │    Type Definitions  │  │
│  │ (fetch+JWT)  │  │(events,auth) │  │    (Backend Types)   │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Core Principles

- **"Humble Design"**: A custom dark-themed design system with purple/blue accents
- **Dual UI Modes**: Marketing pages use "Humble" components; app pages use shadcn/ui
- **Client-Side Rendering**: All pages use `"use client"` for simplicity
- **Token-Based Auth**: JWT access/refresh tokens stored in localStorage

---

## 2. Tech Stack & Dependencies

### Core Framework
| Package | Version | Purpose |
|---------|---------|---------|
| `next` | 16.2.1 | React framework with App Router |
| `react` | 19.2.4 | UI library |
| `typescript` | ^5 | Type safety |
| `tailwindcss` | v4 | Utility-first CSS |

### State Management
| Package | Purpose |
|---------|---------|
| `@tanstack/react-query` | Server state caching, synchronization |
| `react-hook-form` | Form state management |
| `zod` | Schema validation |

### UI & Animation
| Package | Purpose |
|---------|---------|
| `radix-ui` | Headless UI primitives (shadcn foundation) |
| `framer-motion` | Animations |
| `lucide-react` | Icon library |
| `class-variance-authority` | Component variant management |
| `sonner` | Toast notifications |

### Communication
| Package | Purpose |
|---------|---------|
| `socket.io-client` | Real-time messaging |

---

## 3. Project Structure

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── page.tsx           # Landing page (marketing)
│   │   ├── layout.tsx         # Root layout with Providers
│   │   ├── globals.css        # Global styles + CSS variables
│   │   ├── events/            # Event browsing (/events)
│   │   ├── dashboard/         # User dashboards
│   │   │   ├── page.tsx       # Router (redirects based on role)
│   │   │   ├── org/           # Organizer dashboard
│   │   │   └── bookings/      # User bookings
│   │   ├── profile/           # User profiles
│   │   ├── messages/          # Direct messaging
│   │   ├── organizations/     # Organization management
│   │   └── admin/             # Admin panel
│   │
│   ├── components/
│   │   ├── ui/               # shadcn/ui components (button, card, etc.)
│   │   ├── humble/           # "Humble Design" components (landing page)
│   │   ├── landing/          # Navbar, Footer, navigation
│   │   ├── SignupModal.tsx   # Auth modals
│   │   ├── LoginModal.tsx
│   │   └── ErrorBoundary.tsx # Error handling
│   │
│   ├── contexts/
│   │   └── AuthContext.tsx   # Global auth state (user, signOut, loading)
│   │
│   ├── hooks/
│   │   ├── useFriendships.ts # Friendship management logic
│   │   └── useOutsideClick.ts # Click-outside detection
│   │
│   ├── lib/
│   │   ├── api/              # API layer
│   │   │   ├── client.ts     # HTTP client with JWT handling
│   │   │   ├── types.ts      # Backend type definitions
│   │   │   ├── auth.ts       # Auth endpoints
│   │   │   ├── events.ts     # Events endpoints
│   │   │   ├── bookings.ts   # Booking endpoints
│   │   │   ├── messages.ts   # Messaging endpoints
│   │   │   └── ...           # Other domains
│   │   ├── utils.ts          # Utility functions (cn helper)
│   │   └── logger.ts         # Debug logging
│   │
│   ├── providers/
│   │   └── Providers.tsx     # App-wide provider tree
│   │
│   └── UI/                   # Design tokens (humble design system)
│       ├── tokens/           # Colors, spacing, typography
│       ├── components/       # Humble design components
│       └── icons/            # Icon registry
│
├── public/                   # Static assets
├── components.json           # shadcn/ui configuration
├── next.config.ts           # Next.js configuration
└── package.json
```

---

## 4. Design System

### Two Visual Languages

**1. "Humble Design" (Marketing Pages)**
- Used on: Landing page (`/`), auth modals
- Characteristics: Dark premium aesthetic, serif headings, glassmorphism
- CSS Variables defined in `globals.css`:
  ```css
  --color-bg: #080c14;           /* Deep dark background */
  --color-accent: #6c7ee1;       /* Primary purple */
  --color-accent-strong: #9b8ff4; /* Bright purple */
  --font-heading: "Playfair Display"; /* Serif for impact */
  ```

**2. shadcn/ui (Application Pages)**
- Used on: `/events`, `/dashboard`, `/profile`, etc.
- Characteristics: Clean, accessible, Radix UI primitives
- Theme: Dark mode with purple accents

### CSS Architecture

```css
/* globals.css - Key Concepts */

/* 1. Tailwind v4 with CSS imports */
@import "tailwindcss";
@import "tw-animate-css";

/* 2. CSS Variables for theming */
:root {
  --color-bg: #080c14;
  --color-surface: #0f1623;
  --color-accent: #6c7ee1;
  /* ... */
}

/* 3. Utility classes for common patterns */
.glass-card { /* Glassmorphism effect */ }
.gradient-text { /* Gradient text */ }
.surface { /* Elevated surface styling */ }
```

---

## 5. Authentication Flow

### Token Management

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│   Login     │────▶│  Backend     │────▶│  JWT Tokens     │
│   (42 API)  │     │  /auth/login │     │  (access/refresh│
└─────────────┘     └──────────────┘     └─────────────────┘
                                                  │
                                                  ▼
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│  Authenticated     │  API Calls   │◀────│  localStorage   │
│  Routes     │     │  with Bearer │     │  (tokens)       │
└─────────────┘     └──────────────┘     └─────────────────┘
```

### Key Files

**`src/contexts/AuthContext.tsx`**
- Provides: `user`, `loading`, `signOut()`, `refreshUser()`, `isBanned`
- On mount: calls `authApi.me()` to validate stored token
- On signOut: clears tokens + query cache

**`src/lib/api/client.ts`**
- `apiFetch()`: Wrapper around fetch with automatic token refresh
- On 401: attempts token refresh, retries original request
- `setTokens()` / `clearTokens()`: localStorage management

### Flow Explanation

1. **Login**: OAuth with 42 API → backend validates → returns JWT pair
2. **Storage**: Tokens saved to localStorage
3. **API Calls**: `Authorization: Bearer <accessToken>` header attached automatically
4. **Token Expiry**: Client detects 401 → calls `/auth/refresh` → retries request
5. **Logout**: `signOut()` clears tokens and cache

---

## 6. API Layer

### Architecture

```typescript
// Barrel export pattern (@/lib/api/index.ts)
export * from "./client";
export * from "./types";
export * from "./auth";
export * from "./events";
// ... etc
```

### Domain APIs

Each domain has its own file with typed functions:

```typescript
// src/lib/api/events.ts
export const eventsApi = {
  getEvents: (params) => apiFetch<EventResponse>(`/events?${params}`),
  getEvent: (id) => apiFetch<BackendEvent>(`/events/${id}`),
  createEvent: (data) => apiFetch<BackendEvent>("/events", { method: "POST", body: JSON.stringify(data) }),
  // ...
};
```

### Error Handling

```typescript
// ApiError class includes HTTP status
throw new ApiError(message, status);

// Special handling for:
// - 401 → trigger token refresh
// - Network errors → show "API unreachable" message
// - Timeouts → 12s default timeout with AbortController
```

### Type Safety

```typescript
// src/lib/api/types.ts
export interface BackendEvent {
  id: string;
  title: string;
  type: "PUBLIC" | "PRIVATE";
  status: "DRAFT" | "PUBLISHED" | "CANCELLED" | "COMPLETED";
  // ... mirrors Prisma models from backend
}
```

---

## 7. State Management

### Two-Layer Approach

| Layer | Technology | Purpose | Persistence |
|-------|-----------|---------|-------------|
| Server State | TanStack Query | API data, caching, background updates | In-memory |
| Client State | React Context | Auth user, UI state | localStorage (tokens only) |

### TanStack Query Configuration

```typescript
// src/providers/Providers.tsx
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        // Don't retry auth errors
        if (error.status === 401 || error.status === 403) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
    },
  },
});
```

### Custom Hooks Pattern

```typescript
// Example: useFriendships.ts
export function useFriendships(targetUserId?: string) {
  const [friends, setFriends] = useState<Friend[]>([]);
  
  // Poll every 8 seconds for real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      loadFriends();
      loadPendingRequests();
    }, 8000);
    return () => clearInterval(interval);
  }, []);
  
  return { friends, sendFriendRequest, acceptFriendRequest, ... };
}
```

---

## 8. Key Features Explained

### 8.1 Events System

**Pages:**
- `/events` - Public event browse (search, filter, infinite scroll)
- `/events/[id]` - Event detail with booking
- `/dashboard/org` - Organizer event management

**Features:**
- Category filtering (All / For You / Public / Private)
- Keyword search
- Infinite scroll pagination
- Shareable URLs with query params
- Booking with capacity tracking

### 8.2 User Roles

| Role | Capabilities |
|------|-------------|
| `USER` | Browse events, book tickets, messaging |
| `ORGANIZER` | Create/manage events, organization profile |
| `SUPER_ADMIN` | Admin panel, user management, moderation |

**Dashboard Router** (`/dashboard/page.tsx`):
```typescript
if (user?.role === "SUPER_ADMIN") → /events
if (user?.isOrganizer) → /dashboard/org
else → /events
```

### 8.3 Messaging System

- Real-time via Socket.IO
- Direct messages between friends
- Conversation list with unread counts
- Message persistence via backend

### 8.4 Organizations

- Users can apply to become organizers
- Organization profiles with approval workflow
- Member management (ADMIN/MEMBER roles)
- Event association with organizations

### 8.5 Friends System

- Friend requests (send/accept/reject)
- Real-time presence (online/offline)
- Required for messaging (can't message non-friends)

---

## 9. Routing Structure

```
/                          Landing page (marketing)
/events                    Browse events
/events/[id]               Event detail
/dashboard                 Role-based redirect
/dashboard/org             Organizer dashboard
/dashboard/bookings        User's bookings
/profile                   Own profile
/profile/[id]              Other user's profile
/messages                  Direct messaging
/organizations             Organization browse
/organizations/[id]         Organization detail
/admin                     Admin panel (SUPER_ADMIN only)
/onboarding                New user onboarding
/auth/42/callback          OAuth callback
```

---

## 10. Component Architecture

### Component Categories

```
components/
├── ui/              # shadcn/ui (app components)
│   ├── button.tsx
│   ├── card.tsx
│   ├── input.tsx
│   └── ...
├── humble/          # Marketing design system
│   ├── ui/
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   └── icons.tsx
│   └── video-background.tsx
├── landing/         # Shared layout
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   └── NavbarLoggedIn.tsx
└── [feature].tsx    # Feature-specific components
```

### Button Component Example

```typescript
// Uses class-variance-authority for variants
const buttonVariants = cva(
  "base-styles...",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        outline: "border-border bg-background",
        // ...
      },
      size: {
        default: "h-8 px-2.5",
        sm: "h-7 text-[0.8rem]",
        lg: "h-9",
      },
    },
  }
);
```

---

## 11. Evaluation Talking Points

### Architecture Decisions

**Q: Why Next.js App Router with "use client" everywhere?**
> We use Next.js 16 App Router for future-proofing and features like nested layouts, but opted for client-side rendering to simplify the architecture. Given our JWT-based auth that requires localStorage, SSR would add complexity without significant benefits for this use case.

**Q: Why two design systems?**
> The "Humble Design" creates a premium marketing experience with glassmorphism and serif typography. shadcn/ui provides accessible, consistent components for the application. This separation keeps marketing flexible while ensuring app UI remains functional.

**Q: How does auth work?**
> JWT tokens stored in localStorage. Access token sent with every request. On 401, client automatically calls `/auth/refresh` with the refresh token. If refresh fails, user is redirected to login. Token refresh is transparent to the user.

**Q: State management approach?**
> TanStack Query for server state (caching, background updates, deduplication). React Context only for auth user (global, rarely changes). Custom hooks for complex feature logic (friendships with polling).

**Q: How do you handle real-time features?**
> Socket.IO for messaging. REST API for everything else. Friendship presence polled every 8 seconds (pragmatic balance between real-time feel and server load).

### Code Quality Points

- **Type Safety**: All API responses typed, TypeScript strict mode enabled
- **Error Boundaries**: `ErrorBoundary` component catches render errors
- **Loading States**: Consistent skeletons and spinners
- **Accessibility**: Radix UI primitives provide keyboard navigation, ARIA labels
- **Responsive**: Mobile-first Tailwind CSS

### Security Considerations

- XSS: React's default escaping, no dangerousSetInnerHTML
- CSRF: Not needed (JWT in header, not cookies)
- Auth: Automatic token refresh, clear on logout
- Input: Zod validation on all forms

### Performance Optimizations

- Image optimization via Next.js Image component
- Code splitting by route (automatic with App Router)
- Query caching reduces API calls
- Prefetching on links for instant navigation

---

## Quick Reference Commands

```bash
# Development
cd frontend && npm run dev          # Runs on :8080

# Build
npm run build                       # Production build

# Testing
npm run smoke:console               # Console smoke tests
```

---

## File Map for Deep Dives

| Topic | Key Files |
|-------|-----------|
| Auth | `src/contexts/AuthContext.tsx`, `src/lib/api/client.ts` |
| API | `src/lib/api/client.ts`, `src/lib/api/types.ts` |
| Events | `src/app/events/page.tsx`, `src/app/events/_hooks/useEventsList.ts` |
| Styling | `src/app/globals.css`, `src/UI/tokens/colors.ts` |
| Components | `src/components/ui/button.tsx` (shadcn pattern) |
| Layout | `src/app/layout.tsx`, `src/providers/Providers.tsx` |

---

*Documentation generated for 42 evaluation. Understand the architecture, don't just memorize paths.*
