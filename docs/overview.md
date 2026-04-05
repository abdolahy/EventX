# Project Overview

This repository implements a full-stack event-management platform comprising several micro-services. The stack is container-ready via **docker-compose** and can also be developed locally with individual service commands.

## Services

| # | Name | Path | Tech | Port | Status |
|---|------|------|------|------|--------|
| 1 | **Backend API** | `backend/` | NestJS + Prisma (PostgreSQL) | 4000 | ✅ Integrated |
| 2 | **Frontend** | `frontend/` | Next.js 16 (React 19) | 3000 | ✅ Integrated |
| 3 | **Moderation Service** | `moderation/` | Python 3 + FastAPI | 5000 | 🟡 TODO integrate |
| 4 | **Recommendation System** | `backend/recommendation_system/` | Django 4 | 8000 | 🔴 Not wired |
| 5 | **Database** | external | PostgreSQL 15 (via Docker) | 5432 | ✅ |

## Data Flow

```mermaid
flowchart LR
  FE[Next.js Frontend] -- REST/WS --> BE[NestJS Backend]
  BE -- Prisma --> DB[(PostgreSQL)]
  BE -- REST --> MOD[Moderation Service]
  BE -- REST --> REC[Recommendation System]
```

* **Authentication**: JWT, handled in backend `src/auth`.
* **Real-time Chat**: Socket.IO gateway in backend `src/chat`.
* **File Uploads**: Multer middleware, stored in `backend/public/`.

## Development

```bash
# Run everything (needs Docker)
docker compose up --build

# Or run individually
cd backend   && npm run dev     # http://localhost:4000
cd frontend  && npm run dev     # http://localhost:3000
cd moderation && uvicorn moderation.main:app --reload  # http://localhost:5000
```

### Useful NPM Scripts (`backend/package.json`)

- `npm run dev` — watch mode
- `npm run db:migrate` — apply Prisma migrations
- `npm run lint` — ESLint with auto-fix

### Diagnostics

Run comprehensive static checks:

```bash
./run_diagnostics.sh
```

Outputs include TypeScript, ESLint, Flake8 and dependency errors.

## Open Issues

See `docs/diagnostics_report.md` for the latest scan results.

*Moderation & Recommendation services still need to be wired into the main API.*
