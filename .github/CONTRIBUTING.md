# Contributing to Evento

Thanks for taking the time to contribute. This document covers how to set up a development environment, branch conventions, and the pull request process.

## Table of Contents

- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Branch Naming](#branch-naming)
- [Commit Messages](#commit-messages)
- [Pull Requests](#pull-requests)
- [Code Style](#code-style)

## Development Setup

### Prerequisites

- Docker + Docker Compose
- Node.js 20+ (for local frontend/backend work without Docker)
- Python 3.12+ (for moderation/recommendation services)

### Running the full stack

```bash
cp .env.example .env   # fill in your values
make re                # clean build + start
```

### Running a single service locally

```bash
# Backend
cd backend
npm install
npx prisma generate
npm run dev

# Frontend
cd frontend
npm install
npm run dev

# Chat
cd chat
npm install
npm run dev
```

## Project Structure

```
ft_transcendence/
├── backend/          NestJS REST API (port 4000)
├── frontend/         Next.js 16 app (port 3000)
├── chat/             NestJS WebSocket service (port 4001)
├── moderation/       Python FastAPI ML service (port 5000)
├── recommendation/   Python Django ML service (port 8000)
├── nginx/            Reverse proxy + TLS config
├── monitoring/       Prometheus + Grafana config
├── docker-compose.yml
├── Makefile
└── .env.example
```

## Branch Naming

Use the following prefixes:

| Prefix      | When to use                              |
|-------------|------------------------------------------|
| `feat/`     | New feature                              |
| `fix/`      | Bug fix                                  |
| `chore/`    | Tooling, deps, CI, config changes        |
| `docs/`     | Documentation only                       |
| `refactor/` | Code change with no functional effect    |
| `test/`     | Adding or updating tests                 |

Examples: `feat/event-search`, `fix/auth-refresh-token`, `chore/update-prisma`

## Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <short summary>

[optional body]
```

Types: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `perf`

Examples:
```
feat(events): add category filter to event listing
fix(auth): prevent refresh token reuse after logout
chore(deps): bump NestJS to 10.5
```

## Pull Requests

1. Fork or branch from `main`
2. Keep PRs focused — one concern per PR
3. Update relevant documentation if behaviour changes
4. Ensure the stack starts cleanly with `make re` before opening a PR
5. Fill in the PR description: what changed and why

## Code Style

The project uses ESLint and Prettier for TypeScript/JavaScript. Run the linter before pushing:

```bash
# Backend
cd backend && npm run lint

# Frontend
cd frontend && npm run lint
```

Python services follow PEP 8. Use `ruff` or `flake8` if available in the service.

No linter overrides without a comment explaining why.
