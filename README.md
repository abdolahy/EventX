# Evento — Campus Event Platform

[![Docker](https://img.shields.io/badge/docker-compose-2496ED?logo=docker&logoColor=white)](docker-compose.yml)
[![Node](https://img.shields.io/badge/node-20-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![NestJS](https://img.shields.io/badge/NestJS-10-E0234E?logo=nestjs)](https://nestjs.com)
[![Python](https://img.shields.io/badge/python-3.12-3776AB?logo=python&logoColor=white)](https://python.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A campus event management platform built as part of the 42 curriculum. Students browse and book events, organizers create and manage them, admins moderate everything — backed by ML-powered content moderation and personalized recommendations.

## Table of Contents

- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [Services](#services)
- [Environment Variables](#environment-variables)
- [Commands](#commands)
- [Contributing](#contributing)

## Tech Stack

| Layer           | Technology                         |
|-----------------|------------------------------------|
| Frontend        | Next.js 16, React 19, Tailwind CSS |
| Backend API     | NestJS, Prisma, PostgreSQL         |
| Chat            | NestJS WebSocket (Socket.IO)       |
| Moderation      | Python FastAPI + scikit-learn      |
| Recommendations | Python Django + cosine similarity  |
| Reverse Proxy   | Nginx (self-signed TLS)            |
| Monitoring      | Prometheus + Grafana               |
| Cache           | Redis 7                            |

## Quick Start

**Prerequisites:** Docker & Docker Compose

```bash
# 1. Clone the repo
git clone <repo-url> && cd ft_transcendence

# 2. Copy environment template and fill in your values
cp .env.example .env

# 3. Build and start all 14 containers
make re

# 4. Open the app
#    HTTPS → https://localhost:8443
#    HTTP  → http://localhost:8080  (redirects to HTTPS)
```

> The first build takes a few minutes. Subsequent starts with `make up` are fast.

## Architecture

```
Browser → Nginx (8443/8080) ──┬── / ──────────────► Frontend  (Next.js  :3000)
                               ├── /api/* ─────────► Backend   (NestJS   :4000)
                               └── /socket.io/* ──► Chat      (NestJS   :4001)

Backend ──► Moderation      (FastAPI :5000)  — ML content filtering
         └► Recommendation  (Django  :8000)  — Personalised event feed

Monitoring: Prometheus (:9090) + Grafana (:3001)
```

See [docs/architecture.md](docs/architecture.md) for a full walkthrough of the auth flow, database schema, and every service.

## Services

| Service        | Exposed Port | Description                      |
|----------------|-------------|----------------------------------|
| nginx          | 8443 / 8080 | TLS termination, routing         |
| frontend       | —           | Next.js app (production build)   |
| backend        | —           | REST API, auth, business logic   |
| chat           | —           | Real-time messaging (WebSocket)  |
| moderation     | —           | Content moderation (FastAPI ML)  |
| recommendation | —           | Event recommendations (Django)   |
| postgres       | —           | Primary database                 |
| redis          | —           | Cache and session store          |
| prisma-studio  | 5555        | Database GUI (dev only)          |
| prometheus     | 9090        | Metrics collection               |
| grafana        | 3001        | Monitoring dashboards            |

Internal ports are not exposed to the host by default — all traffic routes through Nginx.

## Environment Variables

Copy `.env.example` to `.env` and set the values below.

| Variable                  | Description                                   |
|---------------------------|-----------------------------------------------|
| `POSTGRES_PASSWORD`       | PostgreSQL password                           |
| `JWT_SECRET`              | 64-char random string for access tokens       |
| `JWT_REFRESH_SECRET`      | 64-char random string for refresh tokens      |
| `OAUTH_42_CLIENT_ID`      | 42 School OAuth app client ID (optional)      |
| `OAUTH_42_CLIENT_SECRET`  | 42 School OAuth app client secret (optional)  |
| `DJANGO_SECRET_KEY`       | 50-char random string for Django              |
| `SUPER_ADMINS`            | `user:pass` pairs, comma-separated            |
| `GF_SECURITY_ADMIN_USER`  | Grafana admin username                        |
| `GF_SECURITY_ADMIN_PASSWORD` | Grafana admin password                     |

Generate secure secrets:
```bash
openssl rand -hex 32   # 64-char hex string
```

## Commands

| Command         | Description                                   |
|-----------------|-----------------------------------------------|
| `make up`       | Start containers in detached mode             |
| `make down`     | Stop and remove containers (keep data)        |
| `make build`    | Build service images                          |
| `make rebuild`  | Build images without cache                    |
| `make re`       | Full reset: clean → build → up               |
| `make logs`     | Tail logs for all services                    |
| `make ps`       | List container status                         |
| `make fclean`   | Remove containers, volumes, and local images  |
| `make prune`    | Remove all unused Docker resources            |

## Contributing

See [.github/CONTRIBUTING.md](.github/CONTRIBUTING.md) for development setup, branch conventions, and the PR process.

## License

[MIT](LICENSE) © 2024 ft_transcendence contributors
