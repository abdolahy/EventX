# System Overview

## Repository Purpose

ft_transcendence (Ubook) is a full-stack event platform centered on:

- account onboarding,
- event publishing and booking,
- event comments and voting,
- direct messaging,
- moderation and reporting,
- admin and organizer workflows.

## Service Topology

| Service | Path | Tech | Port | State |
|---|---|---|---:|---|
| Frontend | `frontend/` | Next.js 16 + React 19 | 3000 | Active |
| Backend API | `backend/` | NestJS + Prisma | 4000 | Active |
| PostgreSQL | Docker | Postgres 16 | 5432 | Active |
| Redis | Docker | Redis 7 | 6379 | Active |
| Prisma Studio | backend image | Prisma Studio | 5555 | Active |
| Moderation Program | `moderation/` | Python CLI | n/a | Active (invoked by backend) |
| Recommendation System | `backend/recommendation_system/` | Django | 8000 | Standalone / not compose-wired |

## Request Flow

```mermaid
flowchart LR
  FE[Frontend Next.js] -->|REST| BE[Backend NestJS]
  FE -->|Socket.IO| CHAT[Chat Gateway]
  BE -->|Prisma| DB[(PostgreSQL)]
  BE -->|Subprocess call| MOD[Python Moderation CLI]
  BE -->|Read/write| REDIS[(Redis)]
```

## Important Current Behavior

- Direct messages are encrypted at rest.
- Reporting a direct message or user creates admin notifications.
- Comment creation triggers moderation via Python CLI.
- Flagged comments are soft-deleted and recorded in `deleted_comments`.
- Comment moderation penalties follow the requested seven-step offense ladder.

## Documentation Map

For deep details, continue with:

- `docs/backend.md`
- `docs/frontend.md`
- `docs/database.md`
- `docs/moderation.md`
- `docs/api-reference.md`
- `docs/operations.md`
- `docs/diagnostics_report.md`
