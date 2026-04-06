# Database Documentation

## Source of Truth

- Prisma schema: `backend/prisma/schema.prisma`
- Migration history: `backend/prisma/migrations/`
- DB engine: PostgreSQL

## Core Entities

### Users and Access

- `users`
  - account identity and profile fields,
  - role (`USER` / `SUPER_ADMIN`),
  - organizer flag,
  - moderation state:
    - `moderation_score`,
    - `moderation_offense_count`,
    - `comment_timeout_until`,
    - `comment_ban_until`,
  - platform-level ban: `is_banned`.

- `organization_profiles`
  - organizer profile lifecycle (`PENDING`, `APPROVED`, `REJECTED`),
  - review metadata (`reviewed_by`, `reviewed_at`).

### Events and Participation

- `events`
- `event_tags`
- `bookings`

### Communication

- `event_chat_messages`
- `event_comments`
- `comment_votes`
- `deleted_comments`
  - captures moderation or manual deletions,
  - fields:
    - `comment_id` (unique),
    - `user_id`,
    - `deleted_at`.

### Direct Messaging

- `direct_messages`
  - encrypted payload storage fields:
    - `content_encrypted`,
    - `encryption_iv`,
    - `encryption_mac`.

### Governance and Signals

- `reports`
- `notifications`

## New/Recent Migrations

Relevant recent migrations include:

- `20260406173500_encrypt_direct_messages_payload`
- `20260406202000_add_comment_moderation_penalties`
- `20260406233000_add_deleted_comments_table`

## Migration Workflow

From `backend/`:

```bash
npm run db:migrate
npm run db:generate
```

In Docker runtime (backend entrypoint), deploy-mode migration is used:

```bash
npx prisma migrate deploy
```

## Notes on Data Semantics

- Soft-deleted comments keep a placeholder in `event_comments` for thread continuity.
- `deleted_comments` acts as an audit trail with deletion timestamp.
- Offense-based moderation actions are computed in app logic (not DB triggers).
