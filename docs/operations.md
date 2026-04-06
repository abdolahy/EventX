# Operations Guide

## Local Commands

Top-level Make targets:

- `make install`
- `make build`
- `make up`
- `make down`
- `make up-web`
- `make down-web`
- `make logs-web`

## Docker Services (Current Compose)

From `docker-compose.yml`:

- `postgres`
- `redis`
- `backend`
- `frontend`
- `prisma-studio`

Note: moderation is no longer a standalone container service; backend invokes moderation as a mounted Python CLI program.

## Health Checks

- backend: checks event endpoint via HTTP
- frontend: checks root route via HTTP
- postgres/redis: service-native health commands

## Backend Startup Behavior

`backend/entrypoint.sh`:

1. `prisma generate`
2. `prisma migrate deploy`
3. optional seed (`RUN_SEED=true`)
4. start Nest dev server

## Validation Workflow

Recommended sequence after backend/data-model changes:

```bash
cd backend
DATABASE_URL='postgresql://postgres:postgres@localhost:5432/ft_transcendence' npm run db:generate
npm run build
npm test
```

For frontend changes:

```bash
cd frontend
npm run lint
npm run build
```

## Diagnostics Script

`run_diagnostics.sh` performs:

- backend/frontend dependency installation,
- TypeScript checks,
- lint passes,
- Python dependency installation for moderation + recommendation,
- optional Python lint checks.

Because diagnostics is permissive (`|| true` in several places), always inspect output manually for real failures.
