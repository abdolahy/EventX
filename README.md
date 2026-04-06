# UBook

A full-stack event management platform built as part of the 42 **ft_transcendence** project. UBook lets university students discover, book, and discuss campus events while giving organizers tools to create, manage, and moderate their content.

---

## Features

### Authentication & Users
- **JWT-based auth** with access + refresh tokens
- **User registration** (student) and **organizer registration** (with admin approval)
- **User profiles** with avatar uploads and editable interests
- **Role system** — `USER`, `SUPER_ADMIN`, and organizer flag

### Events
- **Create, edit, publish, and cancel** events (organizers)
- **Public / Private** event types with **Physical / Online** location support
- **Tagging system** for categorization and filtering
- **Capacity management** with remaining-seat tracking
- **Event detail pages** with full info, comments, and booking

### Bookings
- **Book events** with a pending → confirmed → cancelled workflow
- **Organizer dashboard** to manage and review booking requests

### Comments & Replies
- **Threaded comments** on events with nested replies
- **Edit and delete** own comments
- **Upvote / downvote** system
- **AI-powered moderation** — offensive comments are flagged automatically

### Real-Time Chat
- **WebSocket-based event chat** (Socket.IO) for live discussion during events
- Messages are stored and moderated

### Direct Messages
- **Encrypted DMs** between users (AES encryption with IV + MAC)
- **Conversation view** with message history

### Notifications
- **In-app notifications** for booking confirmations, cancellations, and event updates

### Moderation & Reporting
- **Content moderation** via a Python ML model (scikit-learn)
- **Moderation score + offense tracking** per user with automatic timeouts and bans
- **Report system** — users can report comments, messages, or other users
- **Admin panel** for reviewing reports and managing the platform

### Admin Panel
- **Super admin login** (`/admin`) with separate credentials
- **Organization approval** workflow (approve / reject organizer requests)
- **User management** and moderation oversight

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 16, React 19, TypeScript, TailwindCSS 4, shadcn/ui, Radix UI, Framer Motion |
| **Backend** | NestJS 10, TypeScript, Prisma ORM, Passport JWT, Socket.IO |
| **Database** | PostgreSQL 16 |
| **Cache** | Redis 7 |
| **Moderation** | Python 3, Flask, scikit-learn |
| **Infrastructure** | Docker, Docker Compose |

---

## Project Structure

```
ft_transcendence/
├── frontend/            Next.js app (port 3000)
│   └── src/
│       ├── app/         Pages (login, signup, events, dashboard, messages, admin, profile)
│       ├── components/  UI components (shadcn/ui + landing sections)
│       ├── contexts/    Auth context (React Context)
│       ├── lib/         API client, utilities
│       └── providers/   App-wide providers
├── backend/             NestJS app (port 4000)
│   └── src/
│       ├── auth/        JWT auth, guards, strategies
│       ├── users/       User CRUD, profile, interests
│       ├── events/      Event CRUD, filtering, pagination
│       ├── bookings/    Booking lifecycle
│       ├── comments/    Threaded comments, votes, moderation
│       ├── chat/        WebSocket event chat
│       ├── messages/    Encrypted direct messages
│       ├── notifications/ In-app notification system
│       ├── organizations/ Organizer registration + admin approval
│       ├── reports/     User reporting system
│       ├── uploads/     File upload (avatars, images)
│       ├── admin/       Super admin auth + management
│       └── prisma/      Database client module
├── moderation/          Python ML moderation service
├── docker-compose.yml   Service orchestration
├── Makefile             Build & run shortcuts
└── .env.example         Environment template
```

---

## Getting Started

### Prerequisites

- **Docker** >= 20.x
- **Docker Compose** >= 2.x (the `docker compose` plugin)
- **Git**

No local Node.js, npm, or Python installation is required — everything runs inside Docker containers.

### 1. Clone

```bash
git clone https://github.com/0MrBit1/ft_transcendence.git
cd ft_transcendence
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and fill in the placeholder values:

| Variable | How to generate |
|---|---|
| `POSTGRES_PASSWORD` | `openssl rand -hex 16` |
| `DATABASE_URL` | `postgresql://ubook:<password>@postgres:5432/ubook?schema=public` |
| `JWT_SECRET` | `openssl rand -hex 32` |
| `JWT_REFRESH_SECRET` | `openssl rand -hex 32` |
| `SUPER_ADMINS` | `username:password` (comma-separated for multiple) |

All other values can be left at their defaults for development.

### 3. Build & Run

```bash
docker compose build
docker compose up -d
```

On first start the backend container will automatically:
- Generate the Prisma client
- Run database migrations
- Seed the database with sample data (if `RUN_SEED=true`)

### 4. Open the App

| Service | URL |
|---|---|
| **Frontend** | http://localhost:3000 |
| **Backend API** | http://localhost:4000/api/v1 |
| **Swagger Docs** | http://localhost:4000/api/docs |
| **Prisma Studio** | http://localhost:5555 |

### Default Seed Accounts

| Role | Email | Password |
|---|---|---|
| Super Admin | `admin@ubook.com` | `Admin@1234` |
| Organizer | `alice@ubook.com` | `User@1234` |
| User | `bob@ubook.com` | `User@1234` |

---

## Useful Commands

| Command | Description |
|---|---|
| `make up` | Start all containers |
| `make down` | Stop and remove all containers |
| `make restart` | Restart all containers |
| `make docker-build` | Rebuild all Docker images |
| `make up-web` | Start web stack only (postgres, redis, backend, frontend, prisma-studio) |
| `make logs-web` | Tail backend + frontend logs |
| `make studio` | Open Prisma Studio in browser |
| `make clean` | Remove build artifacts |
| `docker compose down -v` | Full reset (stop containers + delete DB volume) |

---

## Database Schema

The database contains 14 models organized around users, events, and communication:

- **User** → has interests, events, bookings, comments, messages, notifications
- **OrganizationProfile** → one-to-one with User (organizer details + approval status)
- **Event** → belongs to organizer, has tags, bookings, comments, chat messages
- **Booking** → links User ↔ Event with status workflow (PENDING → CONFIRMED / CANCELLED)
- **EventComment** → threaded (self-referencing parentId), with votes and moderation
- **EventChatMessage** → real-time chat messages per event
- **DirectMessage** → encrypted DMs between users
- **Notification** → per-user notifications with type and read status
- **Report** → user-filed reports targeting comments, messages, or users

---

## License

This project was created as part of the [42 school](https://42.fr) curriculum.
