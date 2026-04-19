*This project has been created as part of the 42 curriculum by zelbassa, mel-bouh, acharik, aanmazir, ael-mais.*

# ft_transcendence

## Description

### Project Name
Evento

### Goal
Build a production-style, team-developed web platform where students can discover events, organizers can publish and manage them, and administrators can moderate platform safety, while integrating AI services and DevOps observability.

### Brief Overview
Evento is a Dockerized multi-service web application built for the 42 ft_transcendence project. It combines a Next.js frontend, NestJS backend APIs, a dedicated NestJS chat service, a Python moderation service, and a Python recommendation service. Nginx provides HTTPS routing, while Prometheus and Grafana provide operational monitoring.

### Key Features (High-Level)
- Secure authentication with JWT and 42 OAuth login.
- Event lifecycle management (draft, publish, booking, moderation, reporting).
- AI-powered recommendation and content moderation workflows.
- Real-time communication (event chat and notification push gateway).
- DevOps stack with HTTPS, health checks, exporters, and dashboards.

## Instructions

### Prerequisites
- Operating System: Linux, macOS, or Windows with WSL2.
- Docker Engine: 24+ (or Docker Desktop with equivalent engine support).
- Docker Compose: v2.20+.
- Optional local tooling (only if not using Docker): Node.js 20, npm 10, Python 3.12.
- OpenSSL (optional): to generate strong secrets for .env values.

### Environment Configuration
1. Create the environment file:
	 - `cp .env.example .env`
2. Update required variables in `.env`:
	 - `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `DATABASE_URL`
	 - `JWT_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRY`, `JWT_REFRESH_EXPIRY`
	 - `OAUTH_42_CLIENT_ID`, `OAUTH_42_CLIENT_SECRET`, `OAUTH_42_REDIRECT_URI`, `FRONTEND_URL`
	 - `DJANGO_SECRET_KEY`, `DJANGO_DEBUG`
	 - `SUPER_ADMINS`
	 - `GF_SECURITY_ADMIN_USER`, `GF_SECURITY_ADMIN_PASSWORD`
3. Keep `RUN_SEED=true` for first boot if you want seeded data.

### Installation
1. Clone the repository and enter it.
2. Prepare `.env` from `.env.example`.
3. Build containers:
	 - `make build`
	 - or full clean build: `make re`

### Run the Project
1. Start the full stack:
	 - `make up`
	 - or first-time full reset: `make re`
2. Open the platform:
	 - `https://localhost:8443` (primary)
	 - `http://localhost:8080` (redirects to HTTPS)
3. Validate service status:
	 - `make ps`
	 - `make logs`

### Useful Commands
- Start stack: `make up`
- Stop stack: `make down`
- Full reset build and up: `make re`
- Rebuild without cache: `make rebuild`
- Backend tests: `docker compose exec -T backend npm test`
- Chat tests: `docker compose exec -T chat npm test`
- Frontend lint: `docker compose exec -T frontend npm run lint`
- Backend build check: `docker compose exec -T backend npm run build`
- Frontend build check: `docker compose exec -T frontend npm run build`
- Prisma Studio: `http://localhost:5555`
- Prometheus: `http://localhost:9090`
- Grafana: `http://localhost:3001`

## Team Information

### zelbassa
- Role(s): Technical Lead, AI Lead, Backend Developer.
- Responsibilities:
	- Designed and implemented AI-oriented modules.
	- Built recommendation and moderation integrations.
	- Contributed design chores and cross-module bug fixes.

### mel-bouh
- Role(s): DevOps Lead, Project Manager.
- Responsibilities:
	- Implemented DevOps module infrastructure.
	- Managed Nginx HTTPS setup.
	- Integrated Prometheus and Grafana monitoring.
	- Set up health checks and status observability flows.

### acharik
- Role(s): Frontend Lead, UI/UX Developer.
- Responsibilities:
	- Built frontend structure and architecture.
	- Owned overall design direction and UI consistency.
	- Implemented key user-facing flows and pages.

### aanmazir
- Role(s): Product Owner, User Management Developer.
- Responsibilities:
	- Implemented 42 login workflow.
	- Contributed social layer work (friends system scope).
	- Implemented notifications-related features and flows.

### ael-mais
- Role(s): Realtime Systems Developer.
- Responsibilities:
	- Implemented chat service and realtime communication features.
	- Contributed websocket-driven messaging architecture.

## Project Management

### Work Organization
- Task distribution:
	- AI and backend-heavy tasks assigned to zelbassa.
	- DevOps and observability tasks assigned to mel-bouh.
	- Frontend architecture and design tasks assigned to acharik.
	- User management and social-notification workflows assigned to aanmazir.
	- Realtime chat features assigned to ael-mais.
- Meeting rhythm:
	- Frequent short sync meetings during implementation phases.
	- Review sessions before integration and delivery milestones.
- Planning and review process:
	- Feature planning from project backlog.
	- Branch-based development with integration reviews.
	- Peer checks before merge and final validation.

### Project Management Tools
- Git and GitHub (branches, pull requests, code review).
- Issue and task tracking through a shared backlog.

### Communication Channels
- Team chat and voice syncs (Discord).
- GitHub discussions in pull requests and issues.

## Technical Stack

### Frontend
- Technologies and frameworks:
	- Next.js 16.2.1
	- React 19.2.4
	- TypeScript
	- Tailwind CSS 4
- Major libraries:
	- `@tanstack/react-query`
	- Framer Motion
	- shadcn/ui primitives
	- `socket.io-client`

### Backend
- Technologies and frameworks:
	- NestJS 10 (TypeScript)
	- Prisma ORM
	- Socket.IO (websocket support)
- Major libraries:
	- `@nestjs/jwt` and `passport-jwt`
	- `bcrypt`
	- `class-validator` and `class-transformer`
	- `prom-client`

### Database
- System: PostgreSQL 16 with Prisma schema and migrations.
- Why it was chosen:
	- Strong relational consistency for users, events, and bookings.
	- Reliable transaction support for booking and moderation workflows.
	- Smooth integration with Prisma for type-safe data access.

### Other Significant Technologies
- Redis 7 for cache and runtime support.
- Nginx reverse proxy with HTTPS termination.
- Python moderation service (FastAPI + scikit-learn).
- Python recommendation service (FastAPI + scikit-learn logic integration).
- Prometheus + Grafana + exporters for observability.

### Technical Choices Justification
- Choice 1: Microservice-oriented composition.
	- Keeps AI services isolated and independently deployable.
- Choice 2: Docker-first development.
	- Guarantees reproducibility and consistent evaluator setup.
- Choice 3: Prisma with PostgreSQL.
	- Maintains schema clarity and safe typed queries.
- Choice 4: Nginx as the entry point.
	- Centralized HTTPS, routing, and service boundary control.

## Database Schema

### Structure Overview
The schema centers on `User`, `Event`, `Booking`, `OrganizationProfile`, `Notification`, messaging, and moderation/reporting entities. It supports role-based access, event publication and reservation, threaded comments, direct messaging, and recommendation profiles.

### Tables/Collections and Relationships
- `User` -> one-to-many -> `Event` (as organizer)
- `User` -> one-to-many -> `Booking`
- `Event` -> one-to-many -> `Booking`
- `User` -> one-to-one -> `OrganizationProfile`
- `User` -> many-to-many -> `Interest` (through `UserInterest`)
- `Event` -> one-to-many -> `EventTag`
- `Event` -> one-to-many -> `EventComment`
- `User` -> one-to-many -> `Notification`
- `User` -> one-to-many -> `DirectMessage` (sent and received)
- `User`/`Event` -> one-to-one per pair -> `UserEventInteraction`

### Key Fields and Data Types
- `users`
	- `id`: UUID string (primary key)
	- `email`: string (unique)
	- `role`: enum (`USER`, `SUPER_ADMIN`)
	- `is_organizer`: boolean
	- `onboarding_completed`: boolean
	- `avatar_url`: nullable string
- `events`
	- `id`: UUID string (primary key)
	- `title`: string
	- `type`: enum (`PUBLIC`, `PRIVATE`)
	- `status`: enum (`DRAFT`, `PUBLISHED`, `CANCELLED`, `COMPLETED`)
	- `start_time`: datetime
	- `remaining_capacity`: nullable integer
	- `organizer_id`: UUID (foreign key)
- `bookings`
	- `id`: UUID string (primary key)
	- `event_id`: UUID (foreign key)
	- `user_id`: UUID (foreign key)
	- `status`: enum (`PENDING`, `CONFIRMED`, `CANCELLED`)
- `notifications`
	- `id`: UUID string (primary key)
	- `user_id`: UUID (foreign key)
	- `type`: enum
	- `title`: string
	- `message`: string
	- `is_read`: boolean

### Visual Representation
```mermaid
erDiagram
	USER ||--o{ EVENT : organizes
	USER ||--o{ BOOKING : makes
	EVENT ||--o{ BOOKING : has
	USER ||--|| ORGANIZATION_PROFILE : owns
	USER ||--o{ NOTIFICATION : receives
	USER ||--o{ EVENT_COMMENT : writes
	EVENT ||--o{ EVENT_COMMENT : contains
	USER ||--o{ DIRECT_MESSAGE : sends
	USER ||--o{ DIRECT_MESSAGE : receives
	USER ||--o{ USER_INTEREST : has
	INTEREST ||--o{ USER_INTEREST : links
	EVENT ||--o{ EVENT_TAG : tagged
	USER ||--o{ USER_EVENT_INTERACTION : performs
	EVENT ||--o{ USER_EVENT_INTERACTION : tracks
```

## Features List

| Feature | Description | Team Member(s) |
| ------- | ----------- | -------------- |
| Authentication and JWT | Email/password login, token refresh, protected routes | zelbassa, aanmazir |
| 42 OAuth login | 42 auth flow and callback integration | aanmazir |
| Organizer and admin workflows | Org review, role management, moderation actions | zelbassa, mel-bouh |
| Event management | Create, publish, update, cancel, filter events | zelbassa, acharik |
| Booking system | Booking requests, confirmations, cancellations | zelbassa |
| Onboarding interests | User interest selection and onboarding completion flow | acharik, zelbassa |
| Recommendation engine | Personalized recommendation API and profile matching | zelbassa |
| Moderation pipeline | ML-based comment and message moderation | zelbassa |
| Notifications | In-app notifications and realtime notification gateway | aanmazir |
| Chat and realtime messaging | Event chat, direct messaging, websocket communication | ael-mais |
| Reporting and moderation admin | Report comments/messages/users and admin review actions | zelbassa |
| HTTPS reverse proxy | TLS termination and API/frontend/socket routing | mel-bouh |
| Monitoring and status dashboards | Prometheus scrape stack and Grafana dashboards | mel-bouh |
| Frontend design system and UX | Layout, pages, visual consistency, component structure | acharik |
| Social layer | Friends system scope and social interactions | aanmazir |

## Modules

### Selected Modules

| Module Name | Type (Major/Minor) | Points | Justification | Implementation Summary | Team Member(s) |
|---|---|---:|---|---|---|
| Web: Backend framework | Major | 2 | Needed scalable API architecture | NestJS backend with modular controllers and services | zelbassa |
| Web: Frontend framework | Minor | 1 | Needed modern reactive UI | Next.js 16 app with React 19 and Tailwind | acharik |
| Web: Database integration | Minor | 1 | Needed robust relational model | PostgreSQL + Prisma schema and migrations | zelbassa |
| User Management: Remote authentication | Major | 2 | Required external identity provider | 42 OAuth flow + JWT integration | aanmazir, zelbassa |
| Artificial Intelligence: Moderation | Major | 2 | Platform safety and abuse control | FastAPI + scikit-learn moderation service | zelbassa |
| Artificial Intelligence: Recommendation | Major | 2 | Personalized user experience | Recommendation microservice with profile matching | zelbassa |
| DevOps: Infrastructure and HTTPS | Major | 2 | Reliable deployment and secure routing | Docker Compose + Nginx TLS reverse proxy | mel-bouh |
| Data and Analytics: Monitoring | Minor | 1 | Needed operational visibility | Prometheus exporters + Grafana dashboards + health checks | mel-bouh |
| Modules of choice: Realtime communication | Major | 2 | Core collaboration requirement | Chat microservice, websockets, realtime notifications | ael-mais, aanmazir |
| User Management: Social interactions | Minor | 1 | Improve user collaboration | Friends system scope and notification-linked interactions | aanmazir |

### Points Calculation
- Total Major modules: `6 x 2 = 12` points
- Total Minor modules: `4 x 1 = 4` points
- Total module points: `16`

## Individual Contributions

### zelbassa
- Features/components implemented:
	- AI modules, recommendation, moderation, backend integrations.
	- Additional design chores and multiple bug fixes.
- Modules implemented/contributed to:
	- Artificial Intelligence modules.
	- Backend framework and data integrations.
- Challenges faced:
	- Aligning AI service outputs with backend domain data.
	- Keeping recommendation and moderation behavior stable after schema changes.
- How challenges were overcome:
	- Added robust fallback logic and stricter integration checks.
	- Iterative debugging with containerized end-to-end tests.

### mel-bouh
- Features/components implemented:
	- DevOps architecture, HTTPS routing, monitoring stack.
	- Health checks and status observability.
- Modules implemented/contributed to:
	- DevOps module.
	- Data and analytics monitoring.
- Challenges faced:
	- Coordinating service startup ordering and health conditions.
	- Exposing useful metrics across heterogeneous services.
- How challenges were overcome:
	- Implemented Compose health checks and exporter-based scraping.
	- Standardized Prometheus and Grafana provisioning.

### acharik
- Features/components implemented:
	- Frontend architecture, page structure, and overall UI direction.
- Modules implemented/contributed to:
	- Frontend framework module.
	- UX and design-related implementation.
- Challenges faced:
	- Keeping UI consistency across many views and states.
	- Integrating API state with responsive interactive components.
- How challenges were overcome:
	- Created coherent layout patterns and reusable components.
	- Iterative polish with cross-page refactoring.

### aanmazir
- Features/components implemented:
	- 42 login integration.
	- Notifications flows.
	- Friends system and social layer scope.
- Modules implemented/contributed to:
	- User management remote authentication.
	- Social interactions and notification flows.
- Challenges faced:
	- Handling OAuth callback edge cases.
	- Synchronizing notification behavior with auth state.
- How challenges were overcome:
	- Added safer callback and redirect logic.
	- Improved state refresh and guarded redirects.

### ael-mais
- Features/components implemented:
	- Chat service and realtime messaging behavior.
- Modules implemented/contributed to:
	- Realtime communication module.
- Challenges faced:
	- Realtime reliability and moderation-aware message handling.
	- Maintaining message persistence and room history behavior.
- How challenges were overcome:
	- Implemented room-based socket handling with persisted history.
	- Added moderation gate before broadcast.

## Resources

### Classic References
- NestJS Docs: https://docs.nestjs.com/
- Next.js Docs: https://nextjs.org/docs
- Prisma Docs: https://www.prisma.io/docs
- PostgreSQL Docs: https://www.postgresql.org/docs/
- Docker Docs: https://docs.docker.com/
- Nginx Docs: https://nginx.org/en/docs/
- FastAPI Docs: https://fastapi.tiangolo.com/
- scikit-learn Docs: https://scikit-learn.org/stable/
- Prometheus Docs: https://prometheus.io/docs/
- Grafana Docs: https://grafana.com/docs/

### AI Usage Disclosure
- Tools used:
	- GitHub Copilot.
	- ChatGPT-style assistants.
- Tasks where AI was used:
	- Drafting and refining documentation.
	- Boilerplate generation assistance.
	- Debugging suggestions and refactoring ideas.
- Project parts affected:
	- Parts of frontend and backend implementation.
	- DevOps scripting support.
	- README documentation refinement.
- Validation and review process applied by team:
	- Manual code review by teammates.
	- Docker-based execution checks.
	- Endpoint-level functional testing.
	- Peer discussion before accepting AI-generated changes.

## Additional Information

### Usage Examples
- Register and login:
	- `POST /api/v1/auth/register`
	- `POST /api/v1/auth/login`
- Browse events:
	- `GET /api/v1/events`
- Book event:
	- `POST /api/v1/bookings/events/{eventId}`
- Open recommendation feed:
	- `GET /api/v1/recommendations` (authenticated)

### Known Limitations
- Friends system scope is still evolving and requires further consolidation.
- Some services rely on development-grade defaults unless `.env` is hardened.
- OAuth and HTTPS local behavior depends on correct local certificate trust and callback URLs.

### Future Improvements
- Finalize and expand social and friends workflows.
- Increase automated integration test coverage across services.
- Improve recommendation explainability and moderation feedback loops.
- Add CI pipelines for build, lint, tests, and security checks.

### License
- Academic project developed for 42 curriculum evaluation.
- No separate production license file is currently defined.

### Credits
- Project team:
	- zelbassa
	- mel-bouh
	- acharik
	- aanmazir
	- ael-mais