# Ubook Frontend

Next.js 16 application for browsing campus events, booking spots, and joining event chat.

## Architecture

- Frontend: Next.js App Router
- Backend API: NestJS at `NEXT_PUBLIC_API_URL`
- Auth: Backend JWT access/refresh tokens (stored in localStorage)
- Data source: Backend Prisma/PostgreSQL API (no Supabase runtime client)

## Tech Stack

- Next.js 16
- React 19
- Tailwind CSS
- shadcn/ui
- Framer Motion
- TanStack Query

## Prerequisites

- Node.js 18+
- npm
- Running backend service on port 4000

## Getting Started

1. Install dependencies

```bash
cd frontend
npm install
```

2. Set up environment variables

```bash
cp .env.example .env.local
```

Required variables:

```bash
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_WS_URL=http://localhost:4000
```

3. Run development server

```bash
npm run dev
```

Open http://localhost:3000.

## Available Scripts

- npm run dev: Start development server
- npm run build: Build for production
- npm run start: Start production server
- npm run lint: Run ESLint

## Key Routes

- /: Landing page
- /login: Login
- /signup, /signup/user, /signup/organization: Registration flow
- /events, /events/[id]: Events list and details
- /dashboard: User dashboard
- /dashboard/org: Organizer dashboard
- /admin: Admin login panel
