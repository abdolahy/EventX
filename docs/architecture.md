# EventX — Complete Project Explanation Guide

This document explains **everything** about the EventX project: how it works and what each part does.

---

## 1. What Is EventX?

EventX is an **event management platform** for university students. Think of it like Eventbrite but for campus events.

- **Students** can browse events, book spots, comment, and chat
- **Organizers** can create and manage events, approve bookings
- **Admins** can manage organizations and ban users

---

## 2. Architecture — The Big Picture

```
                        ┌──────────────────────────────────────┐
                        │          NGINX (port 8443)           │
                        │     TLS termination + routing        │
                        │  Self-signed SSL certificate (HTTPS) │
                        └───┬──────────┬──────────┬────────────┘
                            │          │          │
        https://localhost:8443/    /api/*    /socket.io/*
                            │          │          │
                            ▼          ▼          ▼
                    ┌──────────┐ ┌──────────┐ ┌──────────┐
                    │ Frontend │ │ Backend  │ │   Chat   │
                    │ Next.js  │ │ NestJS   │ │  NestJS  │
                    │ :8443   │ │ :4000    │ │  :4001   │
                    └──────────┘ └────┬─────┘ └────┬─────┘
                                      │            │
                            ┌─────────┼────────────┼──────────┐
                            │         │            │          │
                            ▼         ▼            ▼          ▼
                    ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐
                    │PostgreSQL│ │  Redis   │ │Moderation│ │Recommendation│
                    │  :5432   │ │  :6379   │ │ FastAPI  │ │   Django     │
                    │          │ │          │ │  :5000   │ │   :8000      │
                    └──────────┘ └──────────┘ └──────────┘ └──────────────┘
```

**9 Docker containers** total. Only Nginx is exposed to the outside world (ports 8443/8080). All other services talk to each other on an internal Docker network.

---

## 3. How HTTPS Works

- **Nginx** is the reverse proxy sitting in front of everything
- It has a **self-signed SSL certificate** generated at build time using OpenSSL
- All external traffic goes through `https://localhost:8443`
- HTTP requests on port 8080 get **301 redirected** to HTTPS
- Internal traffic between containers stays plain HTTP (this is normal — they're on an isolated Docker network, not the internet)

**Routing rules in Nginx:**
| URL Path | Goes To |
|----------|---------|
| `/` | Frontend (Next.js on port 3000) |
| `/api/*` | Backend (NestJS on port 4000) |
| `/socket.io/*` | Chat (WebSocket on port 4001) |
| `/recommendations/*` | Recommendation (Django on port 8000) |

---

## 4. How Authentication Works (JWT)

### What is JWT?

JWT (JSON Web Token) is a way to prove "who you are" without the server storing session data. It's a signed token that contains your user info.

### The Flow

```
1. User sends email + password to POST /api/v1/auth/login
2. Backend verifies password (bcrypt hash comparison)
3. Backend creates two tokens:
   - Access Token  (expires in 15 minutes) — used for every API call
   - Refresh Token (expires in 7 days) — used to get a new access token
4. Frontend stores both tokens in localStorage
5. Every API call includes: Authorization: Bearer <accessToken>
6. When access token expires, frontend calls POST /api/v1/auth/refresh
   with the refresh token to get fresh tokens
```

### What's Inside the JWT Token?

```json
{
  "sub": "user-uuid-here",       // User ID
  "email": "user@example.com",   // User email
  "role": "USER",                // USER or SUPER_ADMIN
  "isOrganizer": false,          // Can this user create events?
  "iat": 1712345678,             // Issued at (timestamp)
  "exp": 1712346578              // Expires at (timestamp)
}
```

This payload is **signed** with the `JWT_SECRET` from `.env`. The server can verify it hasn't been tampered with.

### How the Backend Validates Tokens

File: `backend/src/auth/strategies/jwt.strategy.ts`
- Uses Passport.js `ExtractJwt.fromAuthHeaderAsBearerToken()` to read the `Authorization: Bearer xxx` header
- Verifies the signature using `JWT_SECRET`
- Checks if the token is expired
- Looks up the user in the database to confirm they still exist and aren't banned

### Password Security

- Passwords are hashed with **bcrypt** (12 salt rounds) before storage
- The original password is **never stored** — only the hash
- Login compares the submitted password against the hash using `bcrypt.compare()`

---

## 5. The Database (PostgreSQL + Prisma)

### What is Prisma?

Prisma is an **ORM** (Object-Relational Mapper). Instead of writing raw SQL, you write TypeScript-like queries:

```typescript
// Find a user by email
const user = await prisma.user.findUnique({ where: { email: "test@test.com" } });

// Create a booking inside a transaction
await prisma.$transaction(async (tx) => {
  await tx.event.update({ ... });
  await tx.booking.create({ ... });
});
```

The schema is defined in `backend/prisma/schema.prisma`. Prisma generates TypeScript types from it, so you get autocompletion and type checking.

### Database Models (16 tables)

| Model | What It Stores |
|-------|---------------|
| **User** | Accounts (email, hashed password, role, moderation score, ban status) |
| **OrganizationProfile** | Organizer details (name, description, approval status) |
| **OrganizationMembership** | Users who join an organization (PENDING/APPROVED/REJECTED) |
| **Interest** | Tag categories (sports, music, technology) |
| **UserInterest** | Which interests a user selected (many-to-many join table) |
| **Event** | Events (title, description, time, capacity, status, organizer) |
| **EventTag** | Tags on events (free-text, e.g. "sports", "workshop") |
| **Booking** | User → Event reservations (PENDING → CONFIRMED or CANCELLED) |
| **Notification** | In-app notifications (booking confirmed, event published, etc.) |
| **EventChatMessage** | Real-time chat messages in event rooms |
| **EventComment** | Threaded comments on events (supports parent→reply chains) |
| **CommentVote** | Upvotes/downvotes on comments (+1 or -1 per user) |
| **DeletedComment** | Audit trail for soft-deleted comments |
| **DirectMessage** | Encrypted user-to-user DMs (AES encrypted) |
| **Report** | User-filed reports on comments/messages/users |

### Key Relationships

```
User ──1:N──► Event (organizer creates events)
User ──1:N──► Booking (user books events)
Event ──1:N──► Booking (event has many bookings)
User ──1:1──► OrganizationProfile (organizer has one org)
Event ──1:N──► EventComment (event has many comments)
EventComment ──1:N──► EventComment (self-referencing: parent/replies)
EventComment ──1:N──► CommentVote (comment has many votes)
User ──N:M──► Interest (via UserInterest join table)
```

---

## 6. Backend Modules — What Each One Does

The backend is built with **NestJS**, a modular TypeScript framework. Each module is a folder under `backend/src/`:

### Auth (`/api/v1/auth`)

| Endpoint | What It Does |
|----------|-------------|
| `POST /register` | Create account (hashes password, creates org profile if organizer) |
| `POST /login` | Verify email+password, return JWT tokens |
| `POST /refresh` | Exchange refresh token for new access+refresh tokens |
| `GET /me` | Get current user from the JWT token |

### Users (`/api/v1/users`)

| Endpoint | What It Does |
|----------|-------------|
| `GET /me` | Get your own full profile |
| `PATCH /me` | Update your profile (name, username, avatar) |
| `GET /:id` | View any user's public profile |
| `POST /me/interests` | Set your interest tags |

### Events (`/api/v1/events`)

| Endpoint | What It Does |
|----------|-------------|
| `POST /` | Create a new event (organizer only, org must be approved) |
| `GET /` | List published events (paginated, filterable by tag/type) |
| `GET /:id` | Get single event details |
| `PATCH /:id` | Update event (title, description, status, capacity) |
| `DELETE /:id` | Delete an event |
| `GET /organizer/:id` | List events by a specific organizer |

**Event statuses:** `DRAFT` → `PUBLISHED` → `COMPLETED` or `CANCELLED`

Only `PUBLISHED` events are visible to regular users. Events start as `DRAFT`.

### Bookings (`/api/v1/bookings`)

| Endpoint | What It Does |
|----------|-------------|
| `POST /events/:id` | Book a spot at an event (creates PENDING booking) |
| `GET /events/:id` | List all bookings for an event |
| `GET /user/:id` | List all bookings for a user |
| `PATCH /:id/confirm` | Organizer confirms a pending booking |
| `PATCH /:id/cancel` | Cancel a booking (restores capacity) |

**Booking flow:**
```
User clicks "Book" → PENDING booking created → capacity decremented
Organizer clicks "Confirm" → status changes to CONFIRMED
Organizer clicks "Cancel" → status changes to CANCELLED, capacity restored
```

**Capacity is tracked atomically** using Prisma transactions — if the event has 50 spots and 50 people book, the 51st gets "Event is full". Duplicate bookings are prevented by a unique constraint on `(eventId, userId)`.

### Comments (`/api/v1/comments`)

| Endpoint | What It Does |
|----------|-------------|
| `POST /` | Create a comment on an event (auto-moderated by ML) |
| `PATCH /:id` | Edit your own comment |
| `DELETE /:id` | Soft-delete your own comment |
| `POST /:id/vote` | Upvote (+1) or downvote (-1) a comment |
| `GET /events/:id/comments` | List threaded comments for an event (paginated) |

**How comment moderation works:**
```
1. User posts comment "you are an idiot"
2. Backend sends HTTP POST to moderation service: { text: "you are an idiot" }
3. Moderation service runs ML model → returns { flagged: true, reason: "..." }
4. Backend auto-deletes the comment and decreases user's moderationScore
5. Penalties escalate:
   - 1st offense: warning
   - 3rd: 2.5 min comment timeout
   - 4th: 60 min timeout
   - 5th: 2-day ban
   - 6th+: 100-year ban (permanent)
```

### Messages (`/api/v1/messages`)

| Endpoint | What It Does |
|----------|-------------|
| `POST /` | Send an encrypted DM to another user |
| `GET /conversation` | Get message history between two users |
| `GET /inbox/:userId` | Get list of conversations with latest message |

**Encryption:** Messages are encrypted with **AES-256-CBC** before storage. Each message has:
- `contentEncrypted` — the encrypted text
- `encryptionIv` — initialization vector (random per message)
- `encryptionMac` — HMAC for integrity verification

The encryption key is derived from `JWT_SECRET` using SHA-256. Messages are decrypted when read.

### Notifications (`/api/v1/notifications`)

| Endpoint | What It Does |
|----------|-------------|
| `GET /` | List your notifications (paginated, newest first) |
| `GET /unread-count` | Get count of unread notifications |
| `PATCH /:id/read` | Mark one notification as read |
| `PATCH /read-all` | Mark all as read |

**Notification types:** `BOOKING_CONFIRMED`, `BOOKING_CANCELLED`, `EVENT_PUBLISHED`, `EVENT_CANCELLED`, `EVENT_REMINDER`, `MEMBERSHIP_APPROVED`, `COMMENT_DELETED`, `GENERAL`

There's also a **cron job** that sends `EVENT_REMINDER` notifications for events starting within 24 hours.

### Organizations (`/api/v1/organizations`)

| Endpoint | What It Does |
|----------|-------------|
| `GET /` | List approved organizations |
| `GET /me` | Get your own organization profile |
| `PATCH /me` | Update your organization (name, description) |
| `POST /:id/join` | Request to join an organization |
| `PATCH /members/:id/review` | Approve/reject a membership request |

**Organization flow:**
```
User signs up as organizer → Org created with PENDING status
Admin approves org → Status becomes APPROVED, user gets isOrganizer=true
Now the user can create events
```

### Reports (`/api/v1/reports`)

| Endpoint | What It Does |
|----------|-------------|
| `POST /comments/:id` | Report a comment |
| `POST /messages/:id` | Report a DM |
| `POST /users/:id` | Report a user |

Reports store: reporter ID, target type, target ID, reason, status (`OPEN` → `REVIEWED` → `RESOLVED`). Duplicate reports from the same user are prevented.

### Recommendations (`/api/v1/recommendations`)

| Endpoint | What It Does |
|----------|-------------|
| `GET /events` | Get all events from recommendation service |
| `POST /login` | Login to recommendation session |
| `GET /` | Get personalized ML recommendations |
| `POST /events/:id/action` | Record user action (view/like/dislike/attend) |
| `POST /preferences` | Update preference segments |

The backend **proxies these calls over HTTP** to the Django recommendation service running on port 8000. This is an inter-service HTTP call — a key microservices pattern.

### Admin (`/api/v1/admin`)

| Endpoint | What It Does |
|----------|-------------|
| `POST /login` | Authenticate with admin username+password |
| `GET /list` | List admin usernames |
| `POST /verify` | Check if a username is an admin |
| `GET /organizations` | List ALL organizations (any status) |
| `PATCH /organizations/:id/review` | Approve or reject an org |
| `PATCH /organizations/:id/ban` | Ban an org + the user |

**Admin auth is separate from user auth.** Admins are defined in the `SUPER_ADMINS` env var (`username:password` pairs). They access `/admin` on the frontend. Logging in returns a JWT, and every other admin route requires a `SUPER_ADMIN` token. The `x-admin-username` header is only used for audit logging.

---

## 7. The Chat Service (WebSocket)

The chat service is a **separate NestJS app** running on port 4001 with its own Prisma client but sharing the same database.

**How it works:**
```
1. User opens an event page → frontend connects to WebSocket via Socket.IO
2. Client emits "join_event" with { eventId, userId }
3. Server joins the client to room "event:<eventId>"
4. Server sends back chat_history (past messages)
5. When user sends a message:
   - Client emits "send_message" with { eventId, userId, username, content }
   - Server calls moderation service (HTTP POST to moderation:5000/api/moderate)
   - If flagged → server emits "message_blocked" back to sender only
   - If clean → server saves to DB and broadcasts "new_message" to entire room
```

---

## 8. Moderation Microservice (Python/FastAPI)

A **standalone Python service** using scikit-learn machine learning.

### How the ML Model Works

1. **Training data**: CSV file with labeled tweets (hate speech, offensive, clean)
2. **Text preprocessing**: Normalizes lookalike characters (e.g., `@` → `a`, `$` → `s`, `0` → `o`)
3. **TF-IDF Vectorizer**: Converts text into numerical feature vectors based on word frequency
4. **Logistic Regression**: Binary classifier trained on the vectorized text
5. **Prediction**: New text → vectorize → classify → "flagged" or "clean"

### API

| Endpoint | Method | What It Does |
|----------|--------|-------------|
| `/health` | GET | Returns `{"status": "ok"}` — used by Docker healthcheck |
| `/api/moderate` | POST | Input: `{"text": "..."}` → Output: `{"flagged": true/false, "reason": "..."}` |
| `/api/feedback` | POST | Submit correction when model was wrong (for retraining) |

The model files (`model.pkl`, `vectorizer.pkl`) are pre-trained pickle files loaded at startup.

---

## 9. Recommendation Microservice (Python/Django)

A **standalone Django service** that recommends events based on user preferences and history.

### How It Works

1. Events and users are stored as JSON files (not in PostgreSQL)
2. When a user views/likes/dislikes events, those actions are recorded
3. The recommendation engine:
   - Builds a **preference vector** from the user's segment preferences
   - Scores each event based on category match, user history, and diversity
   - Returns a ranked list of recommended events
4. Uses **scikit-learn** for the scoring algorithm

### Seed Data

On first startup, `seed_data.py` generates 200 sample events and 5 sample users with random preferences, so the service can work immediately.

---

## 10. The Frontend (Next.js)

### Tech Stack
- **Next.js 16** with App Router (file-based routing)
- **React 19** for UI components
- **TailwindCSS 4** for styling
- **shadcn/ui** + Radix UI for component library (buttons, dialogs, inputs, etc.)
- **Framer Motion** for animations
- **React Hook Form + Zod** for form validation

### Key Pages

| Route | What It Shows |
|-------|-------------|
| `/` | Landing page (hero, features, categories) |
| `/login` | Login form |
| `/signup` | Registration (student or organizer) |
| `/dashboard` | User dashboard (upcoming events, bookings) |
| `/events` | Browse all published events |
| `/events/[id]` | Event detail (info, comments, booking button, chat) |
| `/messages` | Direct messages inbox + conversations |
| `/profile` | Edit your profile |
| `/users/[id]` | Public user profile |
| `/admin` | Admin panel (org management) |

### How API Calls Work

All API calls go through `frontend/src/lib/api.ts`:
```
Frontend → https://localhost:8443/api/v1/... → Nginx → Backend:4000
```

The `apiFetch()` function:
1. Reads the access token from localStorage
2. Adds `Authorization: Bearer <token>` header
3. Makes the fetch request through Nginx
4. If 401 (expired), tries to refresh the token automatically

---

## 11. Docker & Docker Compose

### Services (9 containers)

| Service | Image/Build | Port | Role |
|---------|------------|------|------|
| **postgres** | `postgres:16-alpine` | 5432 (internal) | Main database |
| **redis** | `redis:7-alpine` | 6379 (internal) | Session cache |
| **moderation** | `./moderation` | 5000 (internal) | ML text moderation |
| **recommendation** | `./recommendation` | 8000 (internal) | ML event recommendations |
| **backend** | `./backend` | 4000 (internal) | REST API |
| **frontend** | `./frontend` | 3000 (internal) | Web UI |
| **chat** | `./chat` | 4001 (internal) | WebSocket |
| **nginx** | `./nginx` | 8443, 8080 (exposed) | HTTPS reverse proxy |
| **prisma-studio** | `./backend` | 5555 (exposed) | DB admin tool |

### Startup Order (dependency chain)

```
postgres + redis start first (healthcheck: pg_isready / redis-cli ping)
    ↓
moderation starts (healthcheck: wget /health)
    ↓
recommendation starts (healthcheck: wget /api/bootstrap)
    ↓
backend starts (depends on postgres + redis + moderation)
    ↓
frontend starts (depends on backend)
chat starts (depends on postgres + moderation)
    ↓
nginx starts (depends on frontend + backend)
```

### Backend Startup Script (`entrypoint.sh`)

```
1. Run Prisma migrations (creates/updates DB tables)
2. Run seed script if RUN_SEED=true (creates sample users + events)
3. Start NestJS app with `npm run start:dev`
```

---

## 12. Environment Variables Explained

| Variable | What It Does |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret key for signing access tokens (never share this) |
| `JWT_ACCESS_EXPIRY` | How long access tokens last (default: 15m) |
| `JWT_REFRESH_SECRET` | Separate secret for refresh tokens |
| `JWT_REFRESH_EXPIRY` | How long refresh tokens last (default: 7d) |
| `REDIS_HOST` / `REDIS_PORT` | Redis connection for session caching |
| `MODERATION_SERVICE_URL` | URL of the moderation service (`http://moderation:5000`) |
| `RECOMMENDATION_SERVICE_URL` | URL of the recommendation service (`http://recommendation:8000`) |
| `SUPER_ADMINS` | Admin credentials in format `username:password,username2:password2` |
| `RUN_SEED` | If `true`, seeds the database with sample data on startup |

---

## 13. Inter-Service Communication (Microservices)

This is what makes the project a **microservices architecture** rather than a monolith:

### HTTP Calls Between Services

```
Backend ──HTTP POST──► Moderation (moderation:5000/api/moderate)
   When: Every comment is created
   What: Sends { text: "comment content" }
   Gets: { flagged: true/false, reason: "..." }

Chat ──HTTP POST──► Moderation (moderation:5000/api/moderate)
   When: Every chat message is sent
   What: Sends { text: "message content" }
   Gets: { flagged: true/false, reason: "..." }

Backend ──HTTP GET/POST──► Recommendation (recommendation:8000/api/*)
   When: User requests recommendations, logs event actions
   What: Proxies the request with session cookies
   Gets: Personalized event list from ML engine
```

### Why This Is Microservices

1. **Each service runs in its own container** with its own dependencies
2. **Services communicate over HTTP** (REST APIs), not function calls
3. **Services can be developed/deployed independently** — you can update the moderation model without touching the backend
4. **Different tech stacks** — NestJS (TypeScript), FastAPI (Python), Django (Python)
5. **Single responsibility** — moderation only does moderation, recommendation only does recommendations

---

## 14. Security Features

| Feature | How It Works |
|---------|-------------|
| **HTTPS** | Nginx terminates TLS with self-signed cert; all external traffic encrypted |
| **JWT Auth** | Stateless authentication with short-lived access tokens |
| **Password Hashing** | bcrypt with 12 salt rounds (irreversible) |
| **Message Encryption** | AES-256-CBC for DMs with per-message IV and HMAC integrity check |
| **Content Moderation** | ML-based automatic detection of hate speech/offensive content |
| **User Banning** | Admins can ban users; banned users' JWT tokens are rejected |
| **Report System** | Users can report content; duplicate reports prevented |
| **Security Headers** | Nginx adds X-Frame-Options, X-Content-Type-Options, X-XSS-Protection |
| **HTTP→HTTPS Redirect** | Port 8080 returns 301 redirect to HTTPS |

---

## 15. Seeded Test Accounts

When `RUN_SEED=true`, the seed creates demo admins, organizers and members. Set their passwords with `SEED_ADMIN_PASSWORD` and `SEED_USER_PASSWORD` in `.env` before the first start. If they are empty, random passwords are used. Usernames are listed in `backend/prisma/seed.ts`.

**Admin Panel:** `https://localhost:8443/admin`, using an account from `SUPER_ADMINS`.

---

## 16. Quick Reference — How to Demo

1. **Start:** `docker compose up -d` → wait 30s → all services healthy
2. **Access:** `https://localhost:8443` (accept self-signed cert warning)
3. **Login as admin:** an admin from `SUPER_ADMINS` at `/admin`
4. **Create an event:** Go to dashboard → "Create Event" → fill form → Publish
5. **Book an event:** Log in as a seeded member such as `alex_m` → browse events → click "Book"
6. **Test moderation:** Post a comment with offensive text → auto-deleted
7. **Test chat:** Open an event → join chat → send a message
8. **Test DMs:** Go to a user's profile → click "Message"
9. **Admin panel:** `https://localhost:8443/admin` → log in with your admin account
10. **Swagger docs:** `https://localhost:8443/api/docs`
