# ft_transcendence — Evento

A campus event management platform built as part of the 42 curriculum. Students browse and book events, organizers create and manage them, admins moderate everything.

## Tech Stack

| Layer            | Technology                          |
|------------------|-------------------------------------|
| Frontend         | Next.js 16, React 19, Tailwind CSS  |
| Backend API      | NestJS, Prisma, PostgreSQL          |
| Chat             | NestJS WebSocket (Socket.IO)        |
| Moderation       | Python FastAPI                      |
| Recommendations  | Python Django                       |
| Reverse Proxy    | Nginx (self-signed TLS)             |
| Monitoring       | Prometheus, Grafana                 |
| Cache            | Redis                               |

## Quick Start

```bash
# 1. Copy environment template and fill in your values
cp .env.example .env

# 2. Build and start everything (14 containers)
make re

# 3. Open the app
#    HTTPS: https://localhost:8443
#    HTTP:  http://localhost:8080
```

## Commands

| Command        | Description                                  |
|----------------|----------------------------------------------|
| `make up`      | Start containers                             |
| `make down`    | Stop containers                              |
| `make build`   | Build images                                 |
| `make rebuild`  | Build images without cache                   |
| `make re`      | Full reset: clean, build, start              |
| `make logs`    | Tail logs for all services                   |
| `make ps`      | List container status                        |
| `make fclean`  | Remove containers, volumes, and local images |

## Architecture

See [EXPLAIN.md](EXPLAIN.md) for a full walkthrough of the architecture, auth flow, database schema, and every service.

## Services

| Service        | Internal Port | Description                      |
|----------------|---------------|----------------------------------|
| nginx          | 8443 / 8080   | TLS termination, routing         |
| frontend       | 3000          | Next.js app (production build)   |
| backend        | 4000          | REST API, auth, business logic   |
| chat           | 4001          | Real-time messaging (WebSocket)  |
| moderation     | 5000          | Content moderation (FastAPI)     |
| recommendation | 8000          | Event recommendations (Django)   |
| postgres       | 5432          | Primary database                 |
| redis          | 6379          | Cache and session store          |
| prometheus     | 9090          | Metrics collection               |
| grafana        | 3001          | Monitoring dashboards            |

## Environment

Copy `.env.example` to `.env` before running. Key variables:

- `JWT_SECRET` / `JWT_REFRESH_SECRET` — auth tokens
- `OAUTH_42_CLIENT_ID` / `OAUTH_42_CLIENT_SECRET` — 42 OAuth (optional)
- `GF_SECURITY_ADMIN_USER` / `GF_SECURITY_ADMIN_PASSWORD` — Grafana login
- `SUPER_ADMINS` — comma-separated admin usernames
