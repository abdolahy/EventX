# Project Status

Updated: 2026-04-06

## Overall

Core platform is functional with backend/frontend integration, database-backed workflows, and active moderation + reporting paths.

## Feature Status Matrix

| Area | Status | Notes |
|---|---|---|
| Auth (JWT) | Complete | register/login/refresh/me active |
| Users | Complete | profile + interests + admin user actions |
| Organizations | Complete | approval workflow for organizers |
| Events | Complete | CRUD + publish/cancel lifecycle |
| Bookings | Complete | event booking + status transitions |
| Comments | Complete | tree listing, replies, votes, delete/edit |
| Comment moderation | Complete | Python CLI invocation on create |
| Moderation penalties | Complete | custom 7-step ladder implemented |
| Deleted comments audit | Complete | `deleted_comments` table and writes |
| Direct messages | Complete | encrypted-at-rest payload fields |
| Reports | Complete | comments/messages/users report APIs |
| Report admin notifications | Complete | message/user reports fan out to super-admins |
| Notifications | Complete | list/unread/read/read-all |
| Uploads | Complete | upload/delete API |
| Chat websocket | Partial | join/message works; booking check + moderation TODO |
| Recommendation subsystem | Partial | standalone Django service, not compose-integrated |

## Recent Completed Work

1. Replaced moderation HTTP dependency with direct Python CLI invocation.
2. Added `deleted_comments` Prisma model + migration.
3. Implemented requested moderation offense ladder:
   - warning, warning, 2.5m timeout, 1h timeout, 2d timeout, comment-ban, site-ban.
4. Updated comments tests to cover moderated deletion and ladder behavior.
5. Kept direct-message encryption-at-rest and report escalation active.

## Operational Validation Snapshot

- `prisma generate`: pass
- backend build: pass
- `comments.service.spec.ts`: pass (19 tests)

## Open Items

1. Replace mocked booking check in chat room join flow.
2. Add chat-level moderation integration (currently TODO in gateway).
3. Decide final integration strategy for recommendation subsystem.
4. Expand integration tests across multi-module flows.
