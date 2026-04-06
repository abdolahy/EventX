# Frontend Documentation

## Stack

- Framework: Next.js 16 (App Router)
- React: 19
- Styling: Tailwind CSS + shadcn/ui
- Data fetching/caching: TanStack Query
- Animation: Framer Motion
- Notifications: Sonner

## Runtime Configuration

Required env vars in `frontend/.env.local`:

- `NEXT_PUBLIC_API_URL` (example: `http://localhost:4000/api/v1`)
- `NEXT_PUBLIC_WS_URL` (example: `http://localhost:4000`)

## Route Map

Main pages under `frontend/src/app`:

- `/`: landing page
- `/login`: user login
- `/signup`: signup hub
- `/signup/user`: user registration
- `/signup/organization`: organization registration
- `/events`: event listing
- `/events/[id]`: event details, bookings, comments, replies, voting, reporting
- `/messages`: direct messages inbox/conversations
- `/dashboard`: user dashboard
- `/dashboard/org`: organizer dashboard
- `/profile`: current user profile
- `/users/[id]`: public user profile
- `/admin`: admin panel

## API Client Design

`frontend/src/lib/api.ts` is the typed API layer.

Key behavior:

- unified `apiFetch` wrapper with timeout + fallback base URL behavior,
- bearer token injection from local storage,
- automatic refresh token retry on `401`,
- grouped module clients:
  - `authApi`,
  - `eventsApi`,
  - `bookingsApi`,
  - `usersApi`,
  - `organizationsApi`,
  - `messagesApi`,
  - `commentsApi`,
  - `reportsApi`,
  - `notificationsApi`.

## Comments UI Behavior

On `events/[id]` page:

- nested comments and replies are rendered from tree data,
- deleted comments remain visible as placeholders,
- moderation result metadata can be shown to users on create,
- vote score and per-user vote state are tracked client-side using backend response fields.

## Build and Lint

From `frontend/`:

```bash
npm run lint
npm run build
```

Run dev server:

```bash
npm run dev
```
