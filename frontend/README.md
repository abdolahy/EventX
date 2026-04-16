# Frontend

Next.js 16 app with React 19, Tailwind CSS, shadcn/ui, and Framer Motion.

## Running

The frontend runs inside Docker via `make re` from the project root. It builds in production mode and serves on port 3000 (proxied through nginx).

## Key Routes

- `/` — Landing page
- `/login`, `/signup` — Authentication
- `/events`, `/events/[id]` — Browse and view events
- `/dashboard` — User dashboard
- `/dashboard/org` — Organizer dashboard
- `/messages` — Direct and org chat
- `/admin` — Admin panel
