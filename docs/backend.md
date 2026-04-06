# Backend Documentation

## Stack

- Framework: NestJS 10
- ORM: Prisma Client
- Database: PostgreSQL
- Runtime: Node 20
- API prefix: `/api/v1`
- Swagger: `/api/docs`

## Bootstrap Behavior

`backend/src/main.ts` configures:

- `helmet` with CSP disabled for local compatibility.
- CORS enabled (`origin: *`).
- Global DTO validation (`whitelist`, `transform`, `forbidNonWhitelisted`).
- Swagger docs generation.

## Module Map

Imported modules in `backend/src/app.module.ts`:

- `AuthModule`
- `UsersModule`
- `AdminModule`
- `OrganizationsModule`
- `EventsModule`
- `BookingsModule`
- `CommentsModule`
- `NotificationsModule`
- `MessagesModule`
- `ReportsModule`
- `UploadsModule`
- `Chat` gateway module (WebSocket)

## Authentication and Roles

- JWT access/refresh flow under `auth` module.
- Role checks use guards/decorators (`SUPER_ADMIN`, organizer checks).
- Selected admin endpoints are intentionally public because they are credential-check style APIs (`/admin/login`, `/admin/list`, `/admin/verify`).

## Feature Notes

### Comments and Moderation

`CommentsService` now performs moderation during create:

1. Persists the comment.
2. Invokes Python moderation CLI (`moderation/main.py`) through `execFile`.
3. If flagged:
   - soft deletes the comment (`isDeleted=true`, placeholder content),
   - writes a row to `deleted_comments`,
   - increments user offense counters,
   - applies the custom ladder:
     - offense 1: warning,
     - offense 2: warning,
     - offense 3: timeout 2.5 min,
     - offense 4: timeout 1 hour,
     - offense 5: timeout 2 days,
     - offense 6: comment-ban,
     - offense 7+: site-ban,
   - emits a user notification describing the action.

Moderation runtime env vars:

- `MODERATION_SCRIPT_PATH` (default resolution includes local and Docker mount candidates)
- `MODERATION_PYTHON_BIN` (default `python3`)
- `MODERATION_TIMEOUT_MS` (default `2500`)

### Direct Messages Encryption

`MessagesService` encrypts direct message content at rest using:

- AES-256-CTR for confidentiality,
- HMAC-SHA256 for integrity.

Stored fields:

- `content_encrypted`
- `encryption_iv`
- `encryption_mac`

API responses still return decrypted `content` values.

### Reports Escalation

`ReportsService` handles reports for comments/messages/users.

- Message/user reports notify all `SUPER_ADMIN` users.
- Notification metadata includes target info and reporter context.

## WebSocket Chat

`chat.gateway.ts` currently supports:

- joining event rooms,
- posting/broadcasting event chat messages.

Known backlog items in code comments:

- replace mocked booking check before joining room,
- integrate moderation checks in chat message flow.

## Build and Test

From `backend/`:

```bash
npm run db:generate
npm run build
npm test
```

For the moderation-enabled comments path specifically:

```bash
npm test -- comments.service.spec.ts --runInBand
```
