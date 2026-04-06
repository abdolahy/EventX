# Setup Guide

## 1. Prerequisites

- Docker + Docker Compose
- Node.js 20+
- npm
- Python 3.11+

## 2. Environment Files

### Root `.env`

Create `.env` in repo root:

```env
POSTGRES_DB=uniclubs
POSTGRES_USER=uniclubs
POSTGRES_PASSWORD=strong-password
DATABASE_URL=postgresql://uniclubs:strong-password@postgres:5432/uniclubs?schema=public

JWT_SECRET=replace-with-long-random-secret
JWT_REFRESH_SECRET=replace-with-long-random-refresh-secret
MESSAGE_ENCRYPTION_KEY=replace-with-long-random-secret

SUPER_ADMINS=admin1:password1,admin2:password2
```

### Frontend `.env.local`

```bash
cp frontend/.env.example frontend/.env.local
```

Set:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_WS_URL=http://localhost:4000
```

## 3. Start Services

```bash
docker compose up -d --build
```

Check status:

```bash
docker compose ps
```

## 4. Access URLs

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000/api/v1
- Swagger: http://localhost:4000/api/docs
- Prisma Studio: http://localhost:5555

## 5. Common Workflows

### Backend only

```bash
cd backend
DATABASE_URL='postgresql://postgres:postgres@localhost:5432/ft_transcendence' npm run db:generate
npm run build
npm test
```

### Frontend only

```bash
cd frontend
npm install
npm run dev
```

### Full diagnostics

```bash
./run_diagnostics.sh
```

## 6. Moderation Runtime Notes

- Moderation no longer runs as a standalone HTTP service.
- Backend invokes `moderation/main.py` directly via Python subprocess.
- In Docker, moderation folder is mounted into backend container at `/app/moderation`.

## 7. Troubleshooting

### Backend fails during Prisma generate

Cause: missing `DATABASE_URL`.

Fix: provide it in `.env` or inline when running commands.

### Comments are not moderated

Cause: moderation script path or Python binary mismatch.

Fix:

- verify backend env vars:
  - `MODERATION_SCRIPT_PATH`
  - `MODERATION_PYTHON_BIN`
  - `MODERATION_TIMEOUT_MS`
- verify `moderation/main.py` exists in mounted path.

### Frontend cannot reach API

Cause: wrong `NEXT_PUBLIC_API_URL`.

Fix: point to `http://localhost:4000/api/v1` and restart frontend.
