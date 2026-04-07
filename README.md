# UBook

A full-stack event management platform built as part of the 42 **ft_transcendence** project. UBook lets university students discover, book, and discuss campus events while giving organizers tools to create, manage, and moderate their content.

---

## Table of Contents

- [Architecture](#architecture)
- [Features in Detail](#features-in-detail)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started with Docker](#getting-started-with-docker)
- [Admin Panel](#admin-panel)
- [User Roles & Permissions](#user-roles--permissions)
- [API Reference](#api-reference)
- [Database Schema](#database-schema)
- [Useful Commands](#useful-commands)

---

## Architecture

UBook runs as **5 Docker containers** orchestrated by Docker Compose:

```
┌──────────────┐      ┌──────────────┐
│   Frontend   │◄────►│   Backend    │
│  Next.js 16  │:3000 │  NestJS 10   │:4000
└──────────────┘      └──────┬───────┘
                             │
                    ┌────────┼────────┐
                    ▼        ▼        ▼
              ┌──────────┐ ┌─────┐ ┌────────────┐
              │PostgreSQL│ │Redis│ │ Moderation  │
              │    16    │ │  7  │ │  (Python)   │
              └──────────┘ └─────┘ └────────────┘
```

- **Frontend** — Server-side rendered React app (Next.js) that provides the UI.
- **Backend** — REST API + WebSocket server handling all business logic, auth, and data.
- **PostgreSQL** — Primary data store for users, events, bookings, messages, etc.
- **Redis** — Session caching and real-time pub/sub for WebSocket events.
- **Moderation** — Python script invoked by the backend to run ML-based content moderation on comments and chat messages.
- **Prisma Studio** — Optional browser-based database GUI on port 5555.

---

## Features in Detail

### 1. Authentication & Registration

UBook uses **JWT-based authentication** with short-lived access tokens (15 min) and long-lived refresh tokens (7 days).

- **Student signup** — Register with email, password, first/last name, and optional username. After signup, users go through an onboarding flow to pick interests.
- **Organizer signup** — Same as student but includes an organization name and description. The organization starts in `PENDING` status and must be approved by a super admin before the user can create events.
- **Login** — Email + password. Returns access and refresh tokens stored in `localStorage`.
- **Token refresh** — Automatic silent refresh when the access token expires.

### 2. User Profiles

- **View and edit** first name, last name, username, and avatar.
- **Avatar upload** — Images are uploaded via the `/uploads` endpoint and stored on the server.
- **Interest tags** — Users select interests during onboarding (e.g. sports, music, technology). These are stored as `UserInterest` records.
- **Public profiles** — Any user can view another user's profile at `/users/:id`.

### 3. Events

Organizers (users with `isOrganizer: true`) can create and manage events.

- **Create event** — Set title, description, type (PUBLIC/PRIVATE), location type (PHYSICAL/ONLINE), start/end time, capacity, and tags.
- **Event statuses** — `DRAFT` → `PUBLISHED` → `COMPLETED` or `CANCELLED`. Only published events are visible to regular users.
- **Tags** — Free-text tags for categorization. Stored in `EventTag` table. Users can filter events by tag.
- **Capacity tracking** — `remainingCapacity` is decremented on booking confirmation and incremented on cancellation.
- **Event detail page** — Shows full event info, organizer details, comments section, and booking button.

### 4. Bookings

- **Book an event** — Creates a booking with `PENDING` status.
- **Organizer review** — The event organizer can `CONFIRM` or `CANCEL` each booking.
- **Status workflow** — `PENDING` → `CONFIRMED` or `CANCELLED`.
- **Notifications** — Users receive in-app notifications when their booking status changes.

### 5. Comments & Replies

- **Threaded comments** — Top-level comments on events, with nested reply chains via `parentId`.
- **Edit / Delete** — Users can edit or soft-delete their own comments.
- **Upvote / Downvote** — Each user can vote once per comment (+1 or -1). Vote score is aggregated.
- **AI Moderation** — Every comment is sent to the Python moderation service. If flagged, the comment is marked and the user's `moderationScore` is decreased. Repeated offenses trigger automatic timeouts or bans.

### 6. Real-Time Event Chat

- **WebSocket chat** via Socket.IO — Users can join a live chat room for any event.
- **Messages are persisted** in the `EventChatMessage` table with user info and timestamp.
- **Moderation** — Chat messages are also checked by the moderation service.

### 7. Direct Messages

- **Encrypted DMs** — Messages are encrypted with AES before storage. Each message stores `contentEncrypted`, `encryptionIv`, and `encryptionMac`.
- **Inbox view** — Users see a list of conversations with the most recent message preview.
- **Conversation view** — Full message history between two users, ordered by time.

### 8. Notifications

- **Types** — `BOOKING_CONFIRMED`, `BOOKING_CANCELLED`, `EVENT_PUBLISHED`, `EVENT_CANCELLED`, `GENERAL`.
- **Read/Unread tracking** — Users can mark individual notifications or all as read.
- **Pagination** — Notifications are paginated with unread count.

### 9. Reporting

Users can report inappropriate content:

- **Report a comment** — `POST /reports/comments/:commentId`
- **Report a message** — `POST /reports/messages/:messageId`
- **Report a user** — `POST /reports/users/:userId`

Each report includes a reason and is stored with status `OPEN` → `REVIEWED` → `RESOLVED`. Duplicate reports (same reporter + same target) are prevented.

### 10. Content Moderation

The backend invokes `moderation/main.py` (a Python script using scikit-learn) as a subprocess to classify text content.

- **Automatic scanning** of comments and chat messages.
- **Per-user tracking** — `moderationScore` (starts at 100, decreases on offenses) and `moderationOffenseCount`.
- **Automatic penalties** — `commentTimeoutUntil` (temporary mute) and `commentBanUntil` (longer ban) are set based on offense severity.

---

## Admin Panel

The admin panel is a separate authentication system from the regular user auth. It uses **username + password credentials** defined in the `SUPER_ADMINS` environment variable.

### Accessing the Admin Panel

1. Go to **http://localhost:3000/admin**
2. Log in with the username and password set in your `.env` file:
   ```env
   SUPER_ADMINS=Mr.Bit:password123
   ```

### Current Super Admins

| Username | Password | Status |
|----------|----------|--------|
| **Mr.Bit** | `password123` | ✅ Active |
| **Prizmo** | `password123` | ✅ Active |

### Admin Capabilities

| Action | Description |
|---|---|
| **View all organizations** | See every organization profile regardless of status (pending, approved, rejected, banned) |
| **Approve organization** | Change a pending/rejected org to `APPROVED`, granting the user organizer privileges |
| **Reject organization** | Change a pending org to `REJECTED`, denying organizer access |
| **Ban organization** | Reject the org AND ban the user account entirely (`isBanned: true`) |

### Admin API Endpoints

All admin endpoints require the `x-admin-username` header with a valid admin username.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/admin/login` | Authenticate with username + password |
| `GET` | `/api/v1/admin/list` | Get list of admin usernames |
| `POST` | `/api/v1/admin/verify` | Check if a username is an admin |
| `GET` | `/api/v1/admin/organizations` | List all organizations |
| `PATCH` | `/api/v1/admin/organizations/:id/review` | Approve or reject an org |
| `PATCH` | `/api/v1/admin/organizations/:id/ban` | Ban an org + user |

### Environment Configuration

Set admin credentials in your `.env` file:

```env
# Format: username:password (comma-separated for multiple admins)
SUPER_ADMINS=Mr.Bit:password123,Prizmo:password123
```

**Important**: After changing `SUPER_ADMINS`, you must restart the Docker containers:

```bash
docker compose down
docker compose up -d
```

### Testing Admin Login

```bash
# Check available admins
curl http://localhost:4000/api/v1/admin/list

# Login as admin
curl -X POST http://localhost:4000/api/v1/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username": "Mr.Bit", "password": "password123"}'

# Verify admin status
curl -X POST http://localhost:4000/api/v1/admin/verify \
  -H "Content-Type: application/json" \
  -d '{"username": "Mr.Bit"}'
```

### Troubleshooting

**"Invalid admin credentials" error**

1. Check `.env` file has correct `SUPER_ADMINS` format
2. Ensure containers were restarted after `.env` change
3. Verify no extra spaces or quotes in the env variable

**Format Requirements**

- ✅ Correct: `SUPER_ADMINS=Mr.Bit:password123`
- ❌ Wrong: `SUPER_ADMINS="Mr.Bit:password123"` (no quotes needed)
- ❌ Wrong: `SUPER_ADMINS=Mr.Bit: password123` (no space after colon)

---

## User Roles & Permissions

| Role | Can Register | Can Book Events | Can Create Events | Can Manage Orgs | Admin Panel |
|---|---|---|---|---|---|
| **User** | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Organizer** (approved) | ✅ | ✅ | ✅ | Own org only | ❌ |
| **Super Admin** (DB role) | ✅ | ✅ | ✅ | ✅ | ❌ |
| **Admin** (env-based) | N/A | N/A | N/A | ✅ | ✅ |

- **User** — Default role after registration. Can browse events, book, comment, and message.
- **Organizer** — A user with `isOrganizer: true`. Set automatically when their organization is approved by an admin.
- **Super Admin** — A database-level role (`UserRole.SUPER_ADMIN`). Can approve orgs via JWT-protected endpoints.
- **Admin** — Defined in the `SUPER_ADMINS` env var. Accesses the `/admin` panel with username/password auth. Can manage all organizations.

---

## API Reference

The backend exposes a full REST API documented with Swagger at **http://localhost:4000/api/docs**.

### Key Endpoints

| Module | Base Path | Key Operations |
|---|---|---|
| **Auth** | `/api/v1/auth` | `POST /register`, `POST /login`, `POST /refresh`, `GET /me` |
| **Users** | `/api/v1/users` | `GET /me`, `PATCH /me`, `GET /:id` |
| **Events** | `/api/v1/events` | `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `GET /organizer/:id` |
| **Bookings** | `/api/v1/bookings` | `POST /events/:id`, `GET /events/:id`, `GET /user/:id`, `PATCH /:id/confirm`, `PATCH /:id/cancel` |
| **Comments** | `/api/v1/comments` | `POST /`, `PATCH /:id`, `DELETE /:id`, `POST /:id/vote` |
| **Event Comments** | `/api/v1/events/:id/comments` | `GET /` (paginated, threaded) |
| **Messages** | `/api/v1/messages` | `POST /`, `GET /conversation`, `GET /inbox/:userId` |
| **Notifications** | `/api/v1/notifications` | `GET /`, `GET /unread-count`, `PATCH /:id/read`, `PATCH /read-all` |
| **Organizations** | `/api/v1/organizations` | `GET /` (approved), `GET /me`, `PATCH /me`, `GET /pending`, `PATCH /:id/review` |
| **Reports** | `/api/v1/reports` | `POST /comments/:id`, `POST /messages/:id`, `POST /users/:id` |
| **Uploads** | `/api/v1/uploads` | `POST /avatar` |
| **Admin** | `/api/v1/admin` | `POST /login`, `GET /organizations`, `PATCH /organizations/:id/ban`, `PATCH /organizations/:id/review` |

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | Next.js 16, React 19, TypeScript | Server-rendered React UI |
| **Styling** | TailwindCSS 4, shadcn/ui, Radix UI | Component library + utility CSS |
| **Animations** | Framer Motion | Page transitions and micro-interactions |
| **State** | React Context, TanStack React Query | Auth state + server data caching |
| **Forms** | React Hook Form, Zod | Form management + schema validation |
| **Backend** | NestJS 10, TypeScript | Modular REST API framework |
| **ORM** | Prisma 6 | Type-safe database queries + migrations |
| **Auth** | Passport JWT, bcrypt | Token-based authentication + password hashing |
| **Real-Time** | Socket.IO | WebSocket event chat |
| **Database** | PostgreSQL 16 | Relational data store |
| **Cache** | Redis 7 | Session caching |
| **Moderation** | Python 3, scikit-learn | ML-based content classification |
| **Infrastructure** | Docker, Docker Compose | Containerization + orchestration |

---

## Project Structure

```
ft_transcendence/
├── frontend/                Next.js app (port 3000)
│   └── src/
│       ├── app/             Route-based pages
│       │   ├── admin/       Admin login + org management panel
│       │   ├── dashboard/   User dashboard + organizer dashboard
│       │   ├── events/      Event listing + event detail pages
│       │   ├── login/       Login page
│       │   ├── signup/      User + organization signup flows
│       │   ├── messages/    Direct messages inbox + conversations
│       │   ├── profile/     User profile editing
│       │   └── users/[id]/  Public user profiles
│       ├── components/      UI components
│       │   ├── landing/     Hero, features, categories, CTA, footer
│       │   └── ui/          shadcn/ui primitives (button, input, card, dialog, etc.)
│       ├── contexts/        AuthContext (current user + tokens)
│       ├── lib/             API client (api.ts), utilities
│       └── providers/       ThemeProvider, QueryProvider
├── backend/                 NestJS app (port 4000)
│   ├── prisma/
│   │   ├── schema.prisma    Database schema (14 models)
│   │   ├── seed.ts          Seed script (admin, users, events, bookings)
│   │   └── migrations/      Prisma migration history
│   ├── src/
│   │   ├── admin/           Super admin auth + org management endpoints
│   │   ├── auth/            JWT strategy, guards, register/login/refresh
│   │   ├── bookings/        Booking CRUD + status transitions
│   │   ├── chat/            Socket.IO event chat gateway
│   │   ├── comments/        Threaded comments, votes, moderation integration
│   │   ├── events/          Event CRUD, filtering, pagination
│   │   ├── messages/        Encrypted direct messages
│   │   ├── notifications/   In-app notification system
│   │   ├── organizations/   Org profiles, approval workflow
│   │   ├── prisma/          PrismaService (global DB client)
│   │   ├── reports/         Report filing (comments, messages, users)
│   │   ├── uploads/         Multer-based file upload (avatars)
│   │   └── users/           User CRUD, profile, interests
│   ├── public/              Static HTML test pages (events, bookings, create)
│   ├── entrypoint.sh        Container startup (migrate + seed + start)
│   └── Dockerfile           Backend image definition
├── moderation/              Python moderation service
│   ├── main.py              CLI entry point (invoked as subprocess)
│   └── app.py               Flask HTTP API (optional standalone mode)
├── docker-compose.yml       5 services: postgres, redis, backend, frontend, prisma-studio
├── Makefile                 Shortcuts (make up, make down, make restart, etc.)
├── .env.example             Environment variable template
└── README.md                This file
```

---

## Getting Started with Docker

### Prerequisites

- **Docker** >= 20.x
- **Docker Compose** >= 2.x (the `docker compose` plugin)
- **Git**

No local Node.js, npm, or Python installation is needed — everything runs inside containers.

### Step 1 — Clone

```bash
git clone https://github.com/0MrBit1/ft_transcendence.git
cd ft_transcendence
```

### Step 2 — Create `.env`

```bash
cp .env.example .env
```

Generate secrets and edit `.env`:

```bash
# Generate random secrets
PG_PASS=$(openssl rand -hex 16)
JWT_SEC=$(openssl rand -hex 32)
JWT_REF=$(openssl rand -hex 32)

# Write .env
cat > .env << EOF
PORT=4000
NODE_ENV=development

POSTGRES_DB=ubook
POSTGRES_USER=ubook
POSTGRES_PASSWORD=${PG_PASS}
DATABASE_URL=postgresql://ubook:${PG_PASS}@postgres:5432/ubook?schema=public

JWT_SECRET=${JWT_SEC}
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_SECRET=${JWT_REF}
JWT_REFRESH_EXPIRY=7d

REDIS_HOST=redis
REDIS_PORT=6379

RUN_SEED=true

SUPER_ADMINS=Mr.Bit:password123,Prizmo:password123
EOF
```

### Step 3 — Build & Start

```bash
docker compose build
docker compose up -d
```

Wait ~30 seconds for all services to become healthy, then check:

```bash
docker compose ps
```

You should see all 5 services with `(healthy)` status.

### Step 4 — Open the App

| Service | URL | Description |
|---|---|---|
| **Frontend** | http://localhost:3000 | Main application UI |
| **Backend API** | http://localhost:4000/api/v1 | REST API |
| **Swagger Docs** | http://localhost:4000/api/docs | Interactive API documentation |
| **Prisma Studio** | http://localhost:5555 | Visual database browser |
| **Admin Panel** | http://localhost:3000/admin | Super admin dashboard |

### Step 5 — Login

**As a regular user** — Go to http://localhost:3000/login and use a seed account:
| Email | Password | Role |
|---|---|---|
| `admin@ubook.com` | `Admin@1234` | Super Admin |
| `alice@ubook.com` | `User@1234` | Organizer |
| `bob@ubook.com` | `User@1234` | User (onboarding pending) |

**As an admin** — Go to http://localhost:3000/admin and use:
| Username | Password |
|---|---|
| `Mr.Bit` | `password123` |
| `Prizmo` | `password123` |

### Stopping & Resetting

```bash
# Stop all containers
docker compose down

# Stop and DELETE all data (full reset)
docker compose down -v

# Rebuild after code changes
docker compose up -d --build
```

---

## Database Schema

14 models organized around users, events, and communication:

| Model | Description | Key Relationships |
|---|---|---|
| **User** | Student/organizer/admin accounts | → interests, events, bookings, comments, messages, notifications |
| **OrganizationProfile** | Organizer details + approval status | → User (one-to-one) |
| **Interest** | Tag categories (sports, music, tech) | → UserInterest (many-to-many with User) |
| **UserInterest** | Join table: User ↔ Interest | → User, Interest |
| **Event** | Campus events with capacity + scheduling | → organizer (User), tags, bookings, comments, chat |
| **EventTag** | Free-text tags on events | → Event |
| **Booking** | User ↔ Event reservation | → User, Event; status: PENDING/CONFIRMED/CANCELLED |
| **EventComment** | Threaded comments on events | → Event, User, parent (self-ref), votes |
| **CommentVote** | Upvote/downvote on comments | → EventComment, User |
| **DeletedComment** | Soft-delete audit trail | → EventComment, User |
| **EventChatMessage** | Real-time chat messages | → Event, User |
| **DirectMessage** | Encrypted user-to-user DMs | → sender (User), receiver (User) |
| **Notification** | In-app notification feed | → User |
| **Report** | User-filed content reports | → reporter (User); target: comment/message/user |

---

## Useful Commands

| Command | Description |
|---|---|
| `make up` | Start all containers in background |
| `make down` | Stop and remove all containers |
| `make restart` | Restart all containers |
| `make docker-build` | Rebuild all Docker images |
| `make up-web` | Start web stack only (no moderation) |
| `make logs-web` | Tail backend + frontend logs |
| `make studio` | Open Prisma Studio in browser |
| `make clean` | Remove build artifacts (dist, .next, __pycache__) |
| `docker compose down -v` | Full reset — stops containers + deletes DB volume |
| `docker compose logs -f backend` | Tail backend logs only |
| `docker compose logs -f frontend` | Tail frontend logs only |
| `docker compose exec backend sh` | Shell into backend container |

---

## License

This project was created as part of the [42 school](https://42.fr) curriculum.
