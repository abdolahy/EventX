# Frontend Architecture Guide

> A comprehensive guide to how the Evento frontend works, written for future-you who vibecoded it and needs a refresher.

---

## Quick Overview

**What is this?** A Next.js 16 + React 19 event platform frontend. Users browse events, book spots, chat, and join organizations. Organizers create/manage events. Admins approve organizations.

**Tech stack:**
- **Framework:** Next.js 16 (App Router)
- **UI:** Tailwind CSS + shadcn/ui primitives + custom Design System (`@/UI`)
- **State:** TanStack Query (server state) + React Context (auth)
- **Forms:** react-hook-form + zod validation
- **Animations:** Framer Motion
- **Icons:** Lucide React (via `@/UI/icons`)

---

## Directory Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx          # Root layout (wraps everything in Providers)
│   ├── page.tsx            # Landing page ("/")
│   ├── globals.css         # Tailwind + CSS variables (two design systems)
│   ├── events/             # Public event browsing
│   ├── dashboard/          # User/org dashboards
│   ├── admin/              # Admin panel (org approval only)
│   ├── login/, signup/     # Auth flows
│   ├── messages/           # DM inbox
│   ├── profile/            # User profile
│   └── organizations/      # Org pages
│
├── UI/                     # Internal Design System ("DS")
│   ├── index.ts            # Public barrel — import from here
│   ├── tokens/             # colors, shadows, spacing, typography, icons
│   ├── components/         # DSButton, DSCard, DSInput, etc.
│   └── icons/              # DSIcon + iconRegistry (Lucide wrappers)
│
├── components/
│   ├── ui/                 # shadcn/ui primitives (don't edit directly)
│   ├── landing/            # Navbar, Footer for marketing pages
│   ├── humble/             # "Humble" design variant (landing page only)
│   ├── admin/              # Admin-specific components
│   └── *.tsx               # Shared components (EventCard, modals, etc.)
│
├── lib/
│   ├── api/                # API client modules
│   │   ├── client.ts       # Core fetch wrapper (auth, refresh, retry)
│   │   ├── types.ts        # Backend response types (BackendEvent, etc.)
│   │   ├── auth.ts         # authApi (login, register, me)
│   │   ├── events.ts       # eventsApi (list, create, publish, etc.)
│   │   ├── bookings.ts     # bookingsApi
│   │   └── ...             # organizations, messages, admin, etc.
│   └── utils.ts            # cn() helper for classnames
│
├── contexts/
│   └── AuthContext.tsx     # Global auth state (user, loading, signOut)
│
└── providers/
    └── Providers.tsx       # Provider tree (QueryClient, Auth, Tooltip, Toaster)
```

---

## How the App Boots

1. **`app/layout.tsx`** — minimal shell, sets `<html lang="en" data-theme="dark">`, imports `globals.css`, wraps children in `<Providers>`.

2. **`providers/Providers.tsx`** — the real provider stack:
   ```
   ErrorBoundary
     └─ QueryClientProvider (TanStack Query)
          └─ AuthProvider (checks localStorage token, calls /auth/me)
               └─ TooltipProvider
                    └─ {children}
                    └─ <Toaster /> (sonner)
   ```

3. **`contexts/AuthContext.tsx`** — on mount, checks `localStorage.accessToken`. If present, calls `authApi.me()` to hydrate `user`. Exposes:
   - `user` — current BackendUser or null
   - `loading` — true until initial auth check completes
   - `signOut()` — clears tokens + query cache
   - `isBanned` — derived from user.isBanned

---

## API Layer (`lib/api/`)

### The Client (`client.ts`)

All API calls go through `apiFetch<T>(path, options)`. It handles:

1. **Base URL fallback** — tries `NEXT_PUBLIC_API_URL`, then same-origin `/api/v1`
2. **Auth header** — injects `Authorization: Bearer <accessToken>` from localStorage
3. **Auto-refresh** — on 401, exchanges refreshToken for new tokens and retries once
4. **Timeout** — 12s abort to prevent hung requests
5. **Error messages** — extracts `message` from JSON error bodies

### Domain Modules

Each file exports an `*Api` object with typed methods:

| Module | Key Methods |
|--------|-------------|
| `authApi` | `register()`, `login()`, `me()`, `refresh()` |
| `eventsApi` | `list()`, `get(id)`, `create()`, `publish()`, `cancel()`, `getRecommendations()` |
| `bookingsApi` | `create()`, `listByUser()`, `cancel()` |
| `organizationsApi` | `get()`, `listMembers()`, `requestMembership()`, `approveMember()` |
| `messagesApi` | `listConversations()`, `getThread()`, `send()` |
| `adminApi` | `listOrganizations()`, `approveOrg()`, `rejectOrg()` |

### Types (`types.ts`)

Backend response shapes prefixed with `Backend*`:
- `BackendUser`, `BackendEvent`, `BackendBooking`, `BackendComment`
- `OrganizationProfile`, `DirectMessage`, `BackendNotification`

---

## Two Design Systems

The frontend has **two visual languages**:

### 1. Humble Design (Landing Page Only)

Used on `/` (marketing page). Warm, dark, serif-heavy aesthetic.

- **CSS variables:** `--color-bg`, `--color-accent`, `--font-heading` (Playfair Display)
- **Components:** `@/components/humble/ui/*` — `HumbleButton`, `HumbleCard`
- **Video background:** `@/components/humble/video-background.tsx`

### 2. DS (Design System) — Rest of App

Modern, component-driven system under `@/UI/`.

- **Tokens:** `dsColors`, `dsShadows`, `dsTypography`, `dsSpacing`, `dsIconSizes`
- **Components:** `DSButton`, `DSCard`, `DSInput`, `DSBadge`, `DSLoader`, etc.
- **Icons:** `<DSIcon name="calendar" size="md" tone="muted" />`

**Import from the barrel:**
```tsx
import { DSButton, DSCard, dsColors } from "@/UI";
```

The DS wraps shadcn/ui primitives (`@/components/ui/*`) with opinionated defaults. Don't edit shadcn files directly.

---

## Key Pages & Flows

### Landing (`/`)
- Marketing page with video background, countdown, feature cards
- Uses Humble design components
- CTAs open `<SignupModal>` or link to `/events`

### Events (`/events`)
- Public browse page with search, category tabs, tag filters
- "For You" tab = recommendation endpoint (requires auth)
- Each card links to `/events/[id]`

### Event Detail (`/events/[id]`)
- Event info, booking button, comments section
- Sub-routes: `/book`, `/chat`, `/attendees`, `/edit`

### Dashboard (`/dashboard`)
- Router page — redirects based on user role:
  - Organizers → `/dashboard/org`
  - Regular users → `/events` (or `/dashboard/bookings`)

### Org Dashboard (`/dashboard/org`)
- Event management (create, edit, publish, cancel)
- Member management

### Admin (`/admin`)
- Standalone auth (not tied to main user auth)
- Single responsibility: approve/reject organization signups
- No moderation features (intentionally removed)

### Auth Pages
- `/login` — email/password login
- `/signup` → `/signup/user` or `/signup/organization`
- `/onboarding` — post-signup interest selection

---

## Authentication Flow

```
┌─────────────┐     POST /auth/login      ┌─────────────┐
│  LoginForm  │ ─────────────────────────▶│   Backend   │
└─────────────┘                           └─────────────┘
                                                 │
                    { accessToken, refreshToken, user }
                                                 │
                                                 ▼
┌─────────────────────────────────────────────────────────┐
│  localStorage.setItem("accessToken", ...)               │
│  localStorage.setItem("refreshToken", ...)              │
│  AuthContext.setUser(user)                              │
└─────────────────────────────────────────────────────────┘
                                                 │
                                                 ▼
┌─────────────────────────────────────────────────────────┐
│  Subsequent requests: Authorization: Bearer <token>     │
│  On 401: client.ts auto-refreshes and retries           │
└─────────────────────────────────────────────────────────┘
```

---

## Styling Approach

### Tailwind CSS 4
- Config in `globals.css` (no `tailwind.config.js`)
- Dark mode via `.dark` class on `<html>`

### CSS Variables
Two sets coexist in `:root`:
1. **Humble tokens:** `--color-bg`, `--color-accent`, `--font-heading`
2. **shadcn/DS tokens:** `--background`, `--foreground`, `--primary`, etc.

### Component Styling
- Use `cn()` from `@/lib/utils` to merge classnames
- DS components accept `className` prop for overrides
- Prefer DS tokens over hardcoded colors

---

## Data Fetching Patterns

### TanStack Query (Recommended)
```tsx
const { data, isLoading } = useQuery({
  queryKey: ["events"],
  queryFn: () => eventsApi.list(),
});
```

### Direct Fetch (Used in Some Pages)
```tsx
useEffect(() => {
  eventsApi.list().then(setEvents);
}, []);
```

Both work; Query gives caching, refetching, and devtools.

---

## Error Handling

1. **API errors** — `apiFetch` throws with server message or generic "Request failed"
2. **Network errors** — shows hint: "Start the web stack with `make up-web`..."
3. **Component errors** — caught by `<ErrorBoundary>` in Providers
4. **Toast notifications** — `toast.error()` / `toast.success()` via sonner

---

## Environment Variables

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1   # Backend API
NEXT_PUBLIC_WS_URL=http://localhost:4000           # WebSocket (if used)
```

The client falls back to same-origin `/api/v1` if the configured URL fails.

---

## Common Tasks

### Add a New Page
1. Create `app/your-route/page.tsx`
2. Use `"use client"` if it needs hooks/interactivity
3. Import DS components from `@/UI`

### Add a New API Endpoint
1. Add method to appropriate `lib/api/*.ts` file
2. Define response type in `lib/api/types.ts`
3. Re-export from `lib/api/index.ts` if needed

### Add a New DS Component
1. Create `UI/components/[category]/DSYourComponent.tsx`
2. Export from category barrel (`UI/components/[category]/index.ts`)
3. It auto-exports via `UI/components/index.ts` → `UI/index.ts`

### Add a New Icon
1. Import from `lucide-react` in `UI/icons/iconRegistry.ts`
2. Add to the `iconRegistry` object (keep alphabetized)
3. Use via `<DSIcon name="yourIcon" />`

---

## Gotchas & Tips

1. **Two design systems** — Humble is landing-only. Don't mix them.

2. **Auth loading state** — Always check `loading` before assuming `user` is null:
   ```tsx
   const { user, loading } = useAuth();
   if (loading) return <DSLoader />;
   if (!user) return <Redirect to="/login" />;
   ```

3. **Admin is separate** — Admin auth uses its own localStorage key, not the main user tokens.

4. **shadcn primitives** — Don't edit `components/ui/*` directly. Wrap in DS components.

5. **CSS variable naming** — Humble uses `--color-*`, shadcn uses `--background`, `--primary`, etc.

6. **Type safety** — Backend types are in `lib/api/types.ts`. Update them when the API changes.

---

## Scripts

```bash
npm run dev        # Start dev server on :8080
npm run build      # Production build
npm run start      # Start production server
npm run lint       # ESLint
npx tsc --noEmit   # Type-check without emitting
```

---

## File Naming Conventions

- **Pages:** `page.tsx` (Next.js convention)
- **DS Components:** `DS*.tsx` (e.g., `DSButton.tsx`)
- **API modules:** lowercase (e.g., `events.ts`, `auth.ts`)
- **Types:** PascalCase with `Backend` prefix for API types

---

## Quick Reference: Import Paths

```tsx
// Design System
import { DSButton, DSCard, DSIcon } from "@/UI";

// API
import { eventsApi, authApi, type BackendEvent } from "@/lib/api";

// Auth
import { useAuth } from "@/contexts/AuthContext";

// Utils
import { cn } from "@/lib/utils";

// shadcn primitives (rarely needed directly)
import { Button } from "@/components/ui/button";
```

---

*Last updated: April 2026*
