# Frontend Architecture Documentation

## Overview

The UBook frontend is a **Next.js 16** application built with **React 19**, **TypeScript**, and **Tailwind CSS 4**. It follows a modern React architecture with server-side rendering (SSR) capabilities, client-side state management, and a comprehensive API integration layer.

## Tech Stack

| Technology | Purpose |
|------------|---------|
| **Next.js 16.2.1** | React framework with App Router |
| **React 19.2.4** | UI library |
| **TypeScript 5** | Type safety |
| **Tailwind CSS 4** | Utility-first styling |
| **TanStack Query** | Server state management |
| **Zod** | Schema validation |
| **React Hook Form** | Form handling |
| **shadcn/ui** | UI component library |
| **Radix UI** | Headless UI primitives |
| **Lucide React** | Icon library |
| **Sonner** | Toast notifications |
| **Framer Motion** | Animations |
| **Socket.io Client** | Real-time chat |

---

## Project Structure

```
frontend/
├── src/
│   ├── app/              # Next.js App Router pages
│   ├── components/       # React components
│   │   ├── landing/      # Landing page sections
│   │   └── ui/           # shadcn/ui components
│   ├── contexts/         # React contexts
│   ├── lib/              # Utilities & API
│   └── providers/        # App providers
├── public/               # Static assets
└── package.json
```

---

## Core Architecture Patterns

### 1. Provider Pattern (@/providers/Providers.tsx)

The application uses a centralized provider pattern to wrap the app with all necessary contexts:

```tsx
// Hierarchical provider structure:
QueryClientProvider    // Server state caching
  └── AuthProvider     // Authentication state
      └── TooltipProvider  // UI tooltips
          └── Toaster    // Notifications
```

**Why this matters**: This pattern ensures all child components have access to authentication, data fetching, and UI utilities without prop drilling.

### 2. Authentication Context (@/contexts/AuthContext.tsx)

Manages user authentication state across the application:

**Key Features:**
- Stores user object with role, ban status, organizer status
- Auto-refreshes user on mount (checks localStorage token)
- Provides `signOut()` to clear tokens and state
- Handles banned users with `isBanned` flag

**Usage in components:**
```tsx
const { user, loading, signOut, isBanned } = useAuth();

// Conditional rendering based on auth
{user && <DashboardLink />}

// Check organizer status
{user?.isOrganizer && <CreateEventButton />}
```

### 3. API Layer (@/lib/api.ts)

**Centralized API client with:**
- Automatic token management (access/refresh tokens)
- Request timeout handling (12s default)
- 401 auto-retry with token refresh
- TypeScript interfaces for all backend types
- Multiple API base candidates (env var + window.location fallback)

**API Structure:**
```
apiFetch()              # Core fetch wrapper with retry logic
├── authApi            # Login, register, refresh, me
├── eventsApi          # CRUD operations for events
├── bookingsApi        # Event bookings
├── usersApi           # User profiles & search
├── messagesApi        # Direct messages
├── notificationsApi   # User notifications
├── organizationsApi   # Organization management
├── commentsApi        # Event comments & voting
├── reportsApi         # Content reporting
└── adminApi           # Admin dashboard operations
```

**Token Flow:**
1. On app load, `AuthContext` checks localStorage for `accessToken`
2. All API calls automatically include `Authorization: Bearer <token>`
3. On 401 response, `tryRefresh()` attempts to get new tokens
4. If refresh fails, user is signed out and tokens cleared

---

## Routing Structure (App Router)

| Route | Purpose | Auth Required |
|-------|---------|---------------|
| `/` | Landing page | No |
| `/events` | Event discovery | No |
| `/events/[id]` | Event details | No |
| `/login` | User login | No |
| `/signup` | User registration | No |
| `/dashboard` | User dashboard | Yes |
| `/dashboard/events/create` | Create event | Yes (Organizer) |
| `/dashboard/events/[id]` | Manage event | Yes (Organizer) |
| `/dashboard/org` | Organization dashboard | Yes (Organizer) |
| `/messages` | Direct messages | Yes |
| `/messages/[id]` | Conversation | Yes |
| `/profile` | User profile | Yes |
| `/users/[id]` | Public profile | No |
| `/organizations` | Browse organizations | No |
| `/admin` | Admin dashboard | Yes (Admin) |

---

## Component Architecture

### Landing Components (@/components/landing/)

**Navbar.tsx** - Main navigation with:
- Conditional links based on auth state
- Notification bell with real-time unread count
- Mobile responsive menu
- Auto-refreshes notifications every 8 seconds

**HeroSection.tsx** - Homepage hero

**FeaturesSection.tsx** - Featured events display

**CategoriesSection.tsx** - Event categories

**CTASection.tsx** - Call-to-action

**Footer.tsx** - Site footer

### UI Components (@/components/ui/)

Built on **shadcn/ui** + **Radix UI** primitives:
- `button.tsx` - Button variants (primary, secondary, ghost, etc.)
- `card.tsx` - Card containers
- `input.tsx` - Form inputs
- `select.tsx` - Dropdown selects
- `dialog.tsx` - Modal dialogs
- `toast.tsx` - Toast notifications
- `tooltip.tsx` - Tooltips
- And 15+ more...

**Usage pattern:**
```tsx
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

<Button variant="default" size="lg">Click me</Button>
```

---

## Data Fetching Patterns

### Server Components (Default)

Most pages use Next.js App Router with server components for initial data:

```tsx
// Server component - data fetched on server
export default async function EventsPage() {
  const events = await eventsApi.list(); // Fetches on server
  return <EventList events={events} />;
}
```

### Client Components ("use client")

Interactive components use TanStack Query for client-side data:

```tsx
"use client";
import { useQuery } from "@tanstack/react-query";

function EventDetails({ id }: { id: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ["event", id],
    queryFn: () => eventsApi.get(id),
  });
  
  if (isLoading) return <Skeleton />;
  return <EventCard event={data} />;
}
```

### Form Handling with React Hook Form

```tsx
const eventSchema = z.object({
  title: z.string().min(3),
  type: z.enum(["PUBLIC", "PRIVATE"]),
  // ... more fields
});

const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(eventSchema),
});

<form onSubmit={handleSubmit(onSubmit)}>
  <Input {...register("title")} />
  {errors.title && <Error>{errors.title.message}</Error>}
</form>
```

---

## Styling Architecture

### Tailwind CSS 4 Configuration

- **Utility-first**: All styling via Tailwind classes
- **CSS Variables**: Font families via CSS variables
- **Dark mode**: Support via `next-themes`
- **Custom animations**: Framer Motion for complex animations

### Common Patterns

```tsx
// Container
className="min-h-full flex flex-col"

// Card
className="bg-white dark:bg-gray-900 rounded-lg shadow-md"

// Button variants (via shadcn)
<Button variant="default|secondary|ghost|outline" size="sm|md|lg">

// Responsive
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"

// Typography
className="text-2xl font-bold text-gray-900"
```

---

## Key Features Implementation

### 1. Authentication Flow

1. **Login**: `authApi.login()` → stores tokens in localStorage → `AuthContext.refreshUser()`
2. **Token Refresh**: On 401, `tryRefresh()` exchanges refresh token for new access token
3. **Logout**: `signOut()` clears localStorage + resets context state
4. **Protected Routes**: Components check `user` from `useAuth()` and redirect if null

### 2. Event Management

**Create Event** (`/dashboard/events/create`):
- Form with React Hook Form + Zod validation
- Tag management (add/remove)
- Location type toggle (ONLINE/PHYSICAL)
- Submits to `eventsApi.create()`

**Event Status Workflow**:
- `DRAFT` → `PUBLISHED` (via `eventsApi.publish()`)
- `PUBLISHED` → `CANCELLED` (via `eventsApi.cancel()`)

### 3. Real-time Chat

Uses **Socket.io Client** for event chat rooms:

```tsx
import { io } from "socket.io-client";

const socket = io("http://localhost:4001", {
  auth: { token: accessToken }
});

socket.emit("join_event", eventId);
socket.on("message", (msg) => addMessage(msg));
socket.emit("send_message", { eventId, content });
```

### 4. Notifications

- Fetches every 8 seconds via `setInterval`
- Displays unread count badge on bell icon
- Dropdown panel with notification list
- Mark as read functionality

### 5. Comments & Voting

- Nested comment threads with replies
- Upvote/downvote system
- Real-time moderation (content filtered)

---

## Environment Variables

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
```

**Important**: Only `NEXT_PUBLIC_` prefixed variables are available in browser. Backend URLs must be public for client-side API calls.

---

## Development Workflow

### Run Development Server
```bash
cd frontend
npm run dev        # Starts on http://localhost:3000
```

### Build for Production
```bash
npm run build      # Creates optimized production build
npm run start      # Starts production server
```

### Key Files for Understanding

1. **Entry Point**: `src/app/layout.tsx` - Root layout with Providers
2. **API Client**: `src/lib/api.ts` - All API interactions
3. **Auth State**: `src/contexts/AuthContext.tsx` - Authentication logic
4. **Homepage**: `src/app/page.tsx` - Landing page composition

---

## Common Tasks

### Adding a New API Endpoint

1. Add interface type in `src/lib/api.ts`
2. Add API function to appropriate API object
3. Use in component with `useQuery` or direct call

### Adding a New Page

1. Create folder in `src/app/[route]/`
2. Add `page.tsx` with component
3. Add `layout.tsx` if custom layout needed
4. Update Navbar links if needed

### Adding a New Component

1. Create in `src/components/[category]/ComponentName.tsx`
2. Export from `src/components/[category]/index.ts` if shared
3. Use shadcn/ui primitives for consistency

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Cannot reach backend" | Check backend running on port 4000 |
| 401 errors | Token expired, should auto-refresh. If persistent, sign out/in |
| Hydration errors | Ensure `suppressHydrationWarning` on html element |
| Build errors | Check all imports use `@/` alias, not relative paths |

---

## Next Steps for Extension

1. **Add new feature**: Create route in `app/`, API in `lib/api.ts`, use `useAuth()` for auth checks
2. **Style changes**: Modify `globals.css` or use Tailwind classes
3. **Add component**: Use `npx shadcn add [component]` for UI primitives
4. **API changes**: Update interfaces in `lib/api.ts` to match backend
