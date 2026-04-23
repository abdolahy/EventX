# Evento Backend Deep Dive

This document explains how the backend in this repository actually works, using the current source code in:

- `backend/` for the main NestJS API
- `chat/` for the separate NestJS chat/direct-message service

It is meant to be a code-reading guide, not a marketing summary.

---

## 1. What This Backend Is

The backend is not a single process. It is mainly:

1. A **main NestJS API** in `backend/`
2. A separate **NestJS chat service** in `chat/`
3. A **PostgreSQL database** accessed through Prisma
4. External helper services:
   - a moderation service
   - a recommendation service
   - monitoring via Prometheus/Grafana

The main backend owns the business domains:

- auth
- users and profile
- organizations
- events
- bookings
- comments
- friends
- notifications
- reports
- recommendations proxy/persistence
- uploads
- admin tooling
- metrics

The chat service owns:

- event room chat over WebSocket
- direct-message conversations
- message persistence for DMs

---

## 2. How NestJS Works In This Repo

NestJS is a TypeScript framework built around a few core ideas.

### Modules

A module groups related code. In Nest, `@Module()` tells the framework:

- what controllers belong to that feature
- what services/providers it exposes
- what other modules it imports

Example from this repo:

- `AuthModule` groups auth controller, auth service, JWT strategies, and Passport/JWT setup.
- `UsersModule` groups `UsersController` and `UsersService`.
- `AppModule` is the root module that imports every feature module.

### Controllers

Controllers define HTTP endpoints. A controller receives the request, extracts parameters/body/query/header values, and delegates real work to a service.

Example:

- `EventsController` maps routes like `GET /events`, `POST /events`, `PATCH /events/:id`
- `UsersController` maps routes like `GET /users/me`, `PATCH /users/me`

The controller should stay relatively thin. In this repo, most business logic lives in services.

### Services

Services are plain classes decorated with `@Injectable()`. Nest creates them through dependency injection and lets controllers or other services consume them.

Example:

- `EventsService` handles visibility logic, create/update/cancel flow, and notification dispatch.
- `CommentsService` handles moderation, tree building, voting, deletion, and penalties.

### Dependency Injection

Nest constructs classes for you. If a service needs another service, you inject it in the constructor.

Example:

- `CommentsService` injects `PrismaService`, `ConfigService`, and `NotificationsService`
- `AuthService` injects `UsersService`, `JwtService`, and `ConfigService`

This is why features are easy to compose without manually wiring objects everywhere.

### Decorators

Nest uses decorators heavily:

- `@Controller('events')` defines a route prefix
- `@Get()`, `@Post()`, `@Patch()`, `@Delete()` define endpoints
- `@UseGuards(...)` attaches auth/authorization logic
- `@Body()`, `@Param()`, `@Query()`, `@Headers()` read request data
- `@Injectable()` marks a class as DI-managed
- `@Module()` defines feature wiring

This repo also has custom decorators:

- `@CurrentUser()` extracts `req.user`
- `@Roles(...)` stores role metadata
- `@Public()` marks routes that bypass `JwtAuthGuard`

### Guards

Guards decide whether a request may continue.

This backend uses:

- `JwtAuthGuard`: validates Bearer tokens unless the route is marked `@Public()`
- `OptionalJwtAuthGuard`: tries JWT auth but allows anonymous access
- `RolesGuard`: checks `user.role` against `@Roles(...)`
- `OrganizerGuard`: allows organizers and super admins
- `Guard42`: Passport guard for 42 OAuth

### Pipes and DTO validation

In `backend/src/main.ts`, the app installs a global `ValidationPipe` with:

- `whitelist: true`
- `forbidNonWhitelisted: true`
- `transform: true`
- implicit conversion enabled

That means DTO classes are important. They define the expected request shape, and Nest validates/transforms incoming payloads before the controller runs.

### Middleware

Middleware runs before the controller.

This repo uses:

- `MetricsMiddleware` to measure all HTTP requests
- `OAuthIntentMiddleware` exists, but it is not actively wired into a module in the current code

### Schedulers

`ScheduleModule.forRoot()` enables cron jobs. Here it is used in `NotificationsService` to send hourly event reminders for events starting within the next 24 hours.

### WebSockets

Nest also supports WebSocket gateways.

This repo has:

- `NotificationsGateway` in the main backend
- `ChatGateway` in the chat service

Gateways let the backend push data to connected clients without waiting for a new HTTP request.

### Microservices

Both Nest apps call `connectMicroservice(...)` with TCP transport.

Important detail: in the current codebase, the main backend mainly communicates with the chat service over HTTP, not through Nest message patterns. The TCP microservice listeners are bootstrapped, but the visible application logic is mostly HTTP + WebSocket driven.

---

## 3. Main Backend Boot Flow

File: `backend/src/main.ts`

When the backend starts:

1. `NestFactory.create(AppModule)` creates the main app
2. `ConfigService` reads env vars
3. a TCP microservice listener is attached on `BACKEND_MS_HOST/BACKEND_MS_PORT`
4. `helmet` is enabled
5. CORS is enabled for all origins
6. a global route prefix `api/v1` is applied, except `/metrics`
7. the global `ValidationPipe` is installed
8. Swagger docs are generated and exposed at `/api/docs`
9. all microservices are started
10. the HTTP server listens on `PORT` or `4000`

This means almost every API route is actually under:

`/api/v1/...`

Examples:

- `/api/v1/auth/login`
- `/api/v1/events`
- `/api/v1/profile`

The one notable exception is:

- `/metrics`

---

## 4. Root Module Layout

File: `backend/src/app.module.ts`

`AppModule` imports the entire backend graph:

- `ConfigModule`
- `ScheduleModule`
- `ServeStaticModule`
- `PrismaModule`
- `AuthModule`
- `UsersModule`
- `AdminModule`
- `OrganizationsModule`
- `EventsModule`
- `BookingsModule`
- `CommentsModule`
- `NotificationsModule`
- `ReportsModule`
- `RecommendationsModule`
- `UploadsModule`
- `ProfileModule`
- `FriendsModule`
- `MetricsModule`

Important platform behavior configured here:

- static files under `backend/public` are served from `/`
- `/api/*` is excluded from static serving
- uploaded images become reachable through URLs like `/uploads/<filename>`

---

## 5. Prisma and Database Access

Files:

- `backend/src/prisma/prisma.service.ts`
- `backend/prisma/schema.prisma`

### PrismaService

`PrismaService` extends `PrismaClient` and hooks into Nest lifecycle:

- `onModuleInit()` calls `$connect()`
- `onModuleDestroy()` calls `$disconnect()`

So Prisma becomes a reusable singleton provider across the app.

### Main database domains

The schema models these areas:

- **identity**: `User`
- **organizations**: `OrganizationProfile`, `OrganizationMembership`, `OrganizationMessage`
- **interests**: `Interest`, `UserInterest`
- **events**: `Event`, `EventTag`
- **bookings**: `Booking`
- **recommendation state**: `UserRecommendationProfile`, `UserEventInteraction`
- **notifications**: `Notification`
- **chat/social**: `EventChatMessage`, `Conversation`, `DirectMessage`, `Friendship`
- **comments/moderation**: `EventComment`, `DeletedComment`, `CommentVote`, `Report`

### Important schema design decisions

- UUID string IDs are used everywhere
- enums drive most workflow states
- `Conversation` stores `user1Id` and `user2Id` with a unique pair
- `Booking` is unique on `(eventId, userId)`
- `Friendship` is unique on `(requesterId, receiverId)`
- `Report` is unique on `(reporterUserId, targetType, targetId)`
- comments are soft-deleted via `isDeleted` plus a `DeletedComment` audit record
- event capacity is denormalized with `remainingCapacity`

---

## 6. Auth Module

Files:

- `backend/src/auth/auth.module.ts`
- `backend/src/auth/auth.controller.ts`
- `backend/src/auth/auth.service.ts`
- `backend/src/auth/strategies/*`
- `backend/src/auth/guards/*`

### What it does

The auth layer supports:

- email/password registration
- email-or-username login
- refresh-token rotation
- current-user lookup
- 42 OAuth login

### JWT flow in this repo

`AuthService.generateTokens()` signs:

- an access token with `JWT_SECRET`
- a refresh token with `JWT_REFRESH_SECRET`

Payload fields:

- `sub`
- `email`
- `role`
- `isOrganizer`
- `tokenType`

### Strategies

- `JwtStrategy` reads Bearer tokens and validates the user through `AuthService.validateUser()`
- `JwtRefreshStrategy` validates refresh tokens from the request body field `refreshToken`
- `Strategy42` handles 42 OAuth and creates/links a local user

### Guards

- `JwtAuthGuard` respects `@Public()`
- `OptionalJwtAuthGuard` allows anonymous viewers but still attaches `req.user` when a valid token exists
- `RolesGuard` checks `@Roles(...)`
- `OrganizerGuard` checks `user.isOrganizer` or `SUPER_ADMIN`

### Important behavior

- banned users fail validation in `AuthService.validateUser()`
- organizer signup can automatically create an `OrganizationProfile`
- OAuth users may have `password = null`
- if OAuth user logs in with password, auth rejects them and tells them to use OAuth

---

## 7. Users and Profile

Files:

- `backend/src/users/*`
- `backend/src/profile/*`

These are two related but separate modules.

### Users module responsibilities

`UsersService` handles:

- user creation
- lookup by id/email/username/provider
- public profile lookup
- interest selection
- admin user listing and moderation flags
- organizer / ban role toggles

### Startup logic in UsersService

`UsersService` implements `OnModuleInit` and does two boot-time tasks:

1. backfills missing avatar URLs
2. ensures a set of hard-coded admin users exist and have `SUPER_ADMIN`

That means some data is auto-created during app startup.

### Public vs private profile logic

`getPublicProfile()`:

- hides private profiles from non-owners and non-admins
- still allows owner or `SUPER_ADMIN`
- includes organizer events and summary stats

### Interests and recommendation linkage

`updateInterests()` does more than save user interests:

- deletes old `UserInterest` rows
- creates the new rows
- maps interest names into `preferredSegments`
- upserts `UserRecommendationProfile`
- marks onboarding as completed

So onboarding data is also recommendation data.

### Profile module responsibilities

The profile module is a more user-centric private view:

- returns private profile details with counters
- updates private profile fields
- updates/removes avatar images

`ProfileService` enriches the response with:

- event count
- booking count
- comment count

---

## 8. Organizations Module

Files:

- `backend/src/organizations/organizations.controller.ts`
- `backend/src/organizations/organizations.service.ts`

### Core responsibilities

- list approved organizations
- fetch an organization by id
- update the current organizer's organization
- review pending organizations
- handle join requests and memberships
- expose organization chat/messages

### Ownership model

An organizer owns one `OrganizationProfile` through `userId`.

Other users join through `OrganizationMembership`.

Membership status values are stored as strings:

- `PENDING`
- `APPROVED`
- `REJECTED`

### Membership flow

1. user calls `POST /organizations/:id/join`
2. backend checks the org exists and is approved
3. duplicate memberships are rejected
4. a `PENDING` membership is created
5. organizer can approve or reject
6. approved users receive `MEMBERSHIP_APPROVED` notification

### Organization review flow

Admins can review an organization:

- `APPROVED` keeps or grants organizer status
- `REJECTED` removes organizer status

`OrganizationsService.review()` also notifies the user on approval.

### Organization chat

The controller also contains organization message endpoints.

Messages are stored in `OrganizationMessage`, not in the separate chat service.

Access rules:

- super admins can read/send
- org owner can read/send
- approved members can read/send

This is a good example of how the repo mixes patterns:

- event room chat and DMs are delegated to `chat/`
- organization chat stays inside the main backend and database

---

## 9. Events Module

Files:

- `backend/src/events/events.controller.ts`
- `backend/src/events/events.service.ts`

### Core responsibilities

- create events
- list/filter events
- enforce public/private visibility
- publish/cancel/delete events
- admin cancellation

### Event visibility

The key method is `buildVisibilityClause()`.

Rules:

- super admins can see everything
- anonymous users see only `PUBLIC`
- authenticated users see:
  - all `PUBLIC`
  - their own events
  - `PRIVATE` events from organizations where they are approved members

This logic is reused for listing and organizer-specific queries.

### Private event access

`findOne()` checks:

- if the event is private
- whether the viewer is the organizer, a super admin, or an approved organization member

If not, it throws `NotFoundException` instead of `ForbiddenException`, which hides the event's existence.

### Cancellation behavior

When an event is cancelled:

- the event status becomes `CANCELLED`
- confirmed/pending bookings are mass-cancelled
- notifications are sent to affected users

Admin cancellation also sends a direct notification to the organizer.

### Important implementation note

`EventsService.create()` currently creates events with `status: 'PUBLISHED'`.

So while the code still has publish endpoints and `DRAFT` in the schema, creation currently publishes immediately.

That is an implementation detail worth knowing if someone expects a draft-first workflow.

---

## 10. Bookings Module

Files:

- `backend/src/bookings/bookings.controller.ts`
- `backend/src/bookings/bookings.service.ts`

### Core responsibilities

- create bookings
- list bookings by event/user
- confirm bookings
- cancel bookings
- update capacity safely

### Capacity handling

`book()` wraps the operation in a Prisma transaction:

1. load the event
2. reject non-published events
3. reject if full
4. decrement `remainingCapacity`
5. create or revive the booking

If the event has no capacity limit, the capacity checks are skipped.

### Important implementation note

Despite some controller summaries mentioning `PENDING`, the current implementation creates bookings as `CONFIRMED` immediately.

Also, if a cancelled booking exists for the same user/event pair, the service revives it as `CONFIRMED`.

### Notifications

On successful booking:

- a `BOOKING_CONFIRMED` notification is created

On cancellation:

- capacity is incremented back
- a `BOOKING_CANCELLED` notification is created

---

## 11. Comments Module

Files:

- `backend/src/comments/comments.controller.ts`
- `backend/src/comments/comments.service.ts`

This is one of the richest modules in the backend.

### Core responsibilities

- create comments and replies
- build nested comment trees
- edit comments
- vote on comments
- soft-delete comments
- integrate ML moderation
- apply escalating moderation penalties

### Comment tree model

Comments are stored flat in the database with `parentId`.

`findByEvent()`:

1. fetches root comments
2. fetches replies
3. groups replies by parent
4. calculates vote totals
5. calculates the requesting user's vote
6. recursively builds a tree

Deleted comments are not removed from the tree. Their content is replaced with the placeholder `"Delete comment"`.

### Moderation flow

When a comment is created or edited:

1. the service checks whether the user is currently allowed to comment
2. it sends content to `MODERATION_SERVICE_URL/api/moderate`
3. if moderation says flagged:
   - the comment is marked deleted
   - a `DeletedComment` audit row is created
   - the user's moderation counters are updated
   - a notification is sent describing the action

If moderation is unavailable, the code degrades gracefully and allows the comment.

### Escalation rules

The repo currently applies:

- 1st and 2nd offense: warning
- 3rd offense: short timeout
- 4th offense: longer timeout
- 5th offense: 2-day timeout
- 6th offense: very long comment ban
- 7th offense and above: full site ban

The exact numbers are encoded in constants near the top of `comments.service.ts`.

### Voting

Votes are stored in `CommentVote` with values like:

- `1`
- `-1`
- `0` is treated as removing your vote

The service uses `upsert()` so each user has one vote row per comment.

### Important implementation notes

- `DELETE /comments/:id` uses `OptionalJwtAuthGuard`, then falls back to `query.userId` if there is no authenticated user. That is unusual and worth reviewing if you want stricter auth semantics.
- soft deletion preserves structure, which is good for nested threads.

---

## 12. Notifications Module

Files:

- `backend/src/notifications/notifications.controller.ts`
- `backend/src/notifications/notifications.service.ts`
- `backend/src/notifications/notifications.gateway.ts`

### Core responsibilities

- store notification rows
- list and mark notifications as read
- push real-time notification events over WebSocket
- schedule event reminders

### Real-time path

`NotificationsService.create()`:

1. inserts a row into `Notification`
2. calls `NotificationsGateway.sendToUser(...)`
3. the gateway emits `new_notification` to the user's room

### WebSocket auth

The gateway accepts JWTs from:

- `handshake.auth.token`
- `Authorization: Bearer ...`
- query `token`

It verifies the token with `JWT_SECRET`, extracts `sub`, then joins the socket to:

`user:<userId>`

So notifications are room-based by user id.

### Scheduled reminders

Every hour, `sendEventReminders()`:

- finds published events starting between 23 and 24 hours from now
- finds confirmed bookings
- checks whether a reminder already exists for that event/user
- creates `EVENT_REMINDER` notifications if needed

### Important implementation note

`listByUser()` computes pagination metadata and unread counts internally, but currently returns only the notifications array, not a `{ data, meta }` object.

That matters if someone expects the method to expose the counts it already calculates.

---

## 13. Reports Module

Files:

- `backend/src/reports/reports.controller.ts`
- `backend/src/reports/reports.service.ts`

### What it does

Users can report:

- comments
- direct messages
- users

### Flow

For each report:

1. validate the reporter exists
2. validate the target exists
3. normalize the reason
4. create the report unless the reporter already reported that same target

For message and user reports, the service also notifies all super admins via notifications.

### Deduplication

Reports are deduplicated by:

- reporter
- target type
- target id

This prevents the same user from spamming repeated reports for the same target.

---

## 14. Friends and Direct Messages

Files:

- `backend/src/friends/*`
- `chat/src/*`

This area spans both Nest applications.

### Friends module in the main backend

Responsibilities:

- send friend requests
- accept/reject requests
- list pending requests
- list friends
- remove friends
- heartbeat-based online presence

`OnlinePresenceService` is simple in-memory state:

- `ping(userId)` records last seen time
- a user is online if seen within 45 seconds

This means online presence is:

- process-local
- memory-only
- reset on restart

### Direct messages architecture

The main backend does not store DM logic itself. Instead:

- `DirectMessagesController` validates the caller
- `DirectMessagesService` checks friendship
- then it proxies requests to the separate `chat` service over HTTP

That gives a separation between:

- social rules in `backend/`
- message persistence and live transport in `chat/`

### Chat service responsibilities

The `chat/` app handles:

- event room WebSocket chat
- DM room WebSocket chat
- DM conversation persistence
- unread counts
- read receipts
- soft delete of sent DMs by replacing content with `[Message deleted]`

### Conversation model

`ChatService.createOrGetConversation()` sorts the two user ids alphabetically before saving. That prevents duplicate conversations for the same pair.

### Moderation in chat

`ChatGateway` checks moderation before saving:

- event chat messages
- direct messages

If moderation is down, the gateway allows the message through.

---

## 15. Recommendations Module

Files:

- `backend/src/recommendations/recommendations.controller.ts`
- `backend/src/recommendations/recommendations.service.ts`

### What it does

This module is half proxy, half local persistence.

It:

- calls the external recommendation service
- persists preference segments locally
- persists user-event interactions locally
- computes a local ranking fallback from tags and interactions

### Interaction persistence

For authenticated users, event actions like:

- `view`
- `like`
- `dislike`
- `save`
- `dismiss`
- `attend`

are mirrored into `UserEventInteraction`.

This means the main backend still owns a usable recommendation signal history even if the external recommendation service is unavailable.

### Fallback ranking

If the external recommendation response does not directly return usable events, the controller:

1. extracts recommendation ids if present
2. merges those with user interest segments
3. fetches published events locally
4. scores them using:
   - tag matches
   - recommendation priority
   - like/dislike/save/dismiss history
   - view duration
   - attendance
5. filters private events based on organization membership

So the backend has its own lightweight ranking layer on top of the external recommender.

### Important implementation note

`RecommendationsService.eventAction()` currently persists locally and returns success without actually forwarding the action to the external recommendation service. The response explicitly says:

`mirroredToRecommendationService: false`

---

## 16. Uploads Module

Files:

- `backend/src/uploads/uploads.module.ts`
- `backend/src/uploads/uploads.controller.ts`
- `backend/src/uploads/uploads.service.ts`

### What it does

- accepts image uploads through Multer
- stores files on disk under `backend/public/uploads`
- returns public URLs
- updates user avatars
- deletes old avatars when replaced

### Storage config

Multer is configured with:

- `diskStorage`
- random UUID filename
- original extension preserved
- MIME allowlist:
  - jpeg
  - png
  - webp
  - gif
- max size 5 MB

Because static serving is enabled in `AppModule`, files become accessible from `/uploads/<filename>`.

---

## 17. Metrics Module

Files:

- `backend/src/metrics/metrics.module.ts`
- `backend/src/metrics/metrics.middleware.ts`
- `backend/src/metrics/metrics.controller.ts`

### What it does

This module exposes Prometheus metrics.

Middleware records:

- total HTTP requests
- request duration histogram
- active in-flight requests

It also enables `prom-client` default Node metrics with the prefix:

`evento_backend_`

### Route behavior

- `/metrics` is excluded from the global `api/v1` prefix
- the middleware skips self-measuring `/metrics`

This is the endpoint Prometheus should scrape.

---

## 18. Admin Module

Files:

- `backend/src/admin/admin.controller.ts`
- `backend/src/admin/admin.service.ts`

### What it does

This is an operations/moderation control surface for super admins.

It supports:

- admin login
- admin username list / verification
- site stats
- user list/detail/ban/unban
- organization list/detail/review/ban/unban
- moderation user list
- deleted comment review
- flagged comment review
- report review and status updates
- reverting user moderation state
- restoring deleted comments
- deleting comments as admin

### Admin identity model

`AdminService` reads `SUPER_ADMINS` from env and parses `username:password` pairs.

So admin authorization depends on two layers:

1. the username must be present in env config
2. the corresponding database user must exist and have `SUPER_ADMIN`

### Important implementation note

Most admin routes are marked `@Public()` and rely on the custom header:

`x-admin-username`

to authorize actions through `requireAdmin(...)`.

That means:

- the admin module does not consistently use `JwtAuthGuard`
- `/admin/login` returns JWTs, but most admin routes do not consume them

This is one of the most important architectural quirks in the repo and should be understood before extending the admin area.

### Moderation feedback loop

When an admin restores a moderated comment, the controller may call the moderation service feedback endpoint with:

- the restored text
- an original result of `ko`

That acts as a human-correction signal for the moderation system.

---

## 19. How Request Flow Usually Looks

For a typical authenticated HTTP endpoint:

1. request reaches a controller route
2. global `ValidationPipe` validates DTO/query/params
3. guards run
4. if JWT auth is used, Passport strategy validates the token
5. controller extracts `@CurrentUser()`, params, body, query
6. controller calls a service
7. service uses Prisma and/or other services
8. the result is returned as JSON

For a real-time flow:

1. client connects to a WebSocket gateway
2. gateway authenticates or groups sockets
3. incoming events are handled by gateway methods
4. gateway may call a service and persist data
5. gateway emits events to a room or user channel

---

## 20. Current Architectural Strengths

- clear feature-module structure
- business logic mostly lives in services, not controllers
- Prisma schema is rich and expressive
- optional-auth pattern is used where public/private visibility depends on the viewer
- notifications are both persisted and pushed in real time
- recommendation and moderation failures degrade gracefully instead of crashing user flows
- chat is split out into its own service, which keeps the main backend smaller

---

## 21. Current Architectural Caveats

These are not guesses. They come directly from the current code.

- event creation currently publishes immediately even though the model still supports drafts
- booking creation currently confirms immediately even though some route docs mention pending approval
- admin routes mostly use `@Public()` plus `x-admin-username` instead of JWT guard enforcement
- notification list currently drops pagination metadata before returning
- online presence is in-memory only, so it is not shared across instances and disappears on restart
- organization chat lives in the main backend while event chat and DMs live in the chat service, so messaging is split across two patterns
- comment deletion allows a `userId` query fallback when no authenticated user is attached

---

## 22. File Map For Fast Study

If you want to read the backend in the right order, this is a good path:

1. `backend/src/main.ts`
2. `backend/src/app.module.ts`
3. `backend/src/prisma/prisma.service.ts`
4. `backend/prisma/schema.prisma`
5. `backend/src/auth/*`
6. `backend/src/users/*`
7. `backend/src/events/*`
8. `backend/src/bookings/*`
9. `backend/src/comments/*`
10. `backend/src/organizations/*`
11. `backend/src/notifications/*`
12. `backend/src/friends/*`
13. `backend/src/recommendations/*`
14. `backend/src/admin/*`
15. `chat/src/*`

---

## 23. Short Mental Model

If you need one compact way to explain the backend:

Evento uses a modular NestJS backend where controllers expose HTTP routes, services hold business rules, guards protect routes, Prisma handles PostgreSQL access, and WebSocket gateways deliver real-time notifications and chat. The main backend owns platform rules like auth, events, comments, organizations, moderation, and notifications, while a second NestJS chat service handles event-room chat and direct-message persistence. Recommendation and moderation are integrated as external services, but the backend keeps enough local state to continue working when those services are unavailable.
