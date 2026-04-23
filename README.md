*This project has been created as part of the 42 curriculum by mel-bouh, aanmazir, zelbassa, acharik, ael-aiss.*

# Evento

## Description

**Evento** is a web platform for discovering and managing events.  
It allows users to find events that match their interests, connect with other users, and engage through chat and social features.  
It also allows organizations to publish public or private events, gather attendees, and grow their audience.

### Project Goal
Build a production-style, team-developed event platform with:
- user management and authentication,
- organization and booking workflows,
- real-time and social interactions,
- recommendation and moderation AI,
- monitoring and containerized deployment.

### Key Features
- Event discovery and personalization
- Organization creation and member management
- Event creation, publishing, and booking workflows
- Real-time chat and direct messaging
- Friends and profile system
- Notifications
- Recommendation system
- AI-assisted moderation
- Admin and observability tooling

**Project status:** Completed

---

## Instructions

### Prerequisites
- Docker
- Docker Compose
- `make`

### Setup
1. Clone the repository.
2. Create your environment file:
   - copy `.env.example` to `.env`
   - fill required values.

### Build and Run
From repository root:
```bash
make build
make up
```

### Useful Commands
```bash
make logs     # follow all service logs
make ps       # show container status
make down     # stop and remove containers
make rebuild  # rebuild without changing runtime state
make stop     # stop running containers
make start    # start stopped containers
make restart  # restart running containers
make fclean   # full cleanup (volumes/images)
make re       # full reset: clean + build + up
```

### Access
- Web application: `https://localhost:8443`

### Documentation
- General architecture guide: [`docs/architecture.md`](docs/architecture.md)
- Backend deep dive: [`docs/backend-deep-dive.md`](docs/backend-deep-dive.md)

---

## Team Information

- **mel-bouh** — **Product Owner (PO)**, Developer  
  Defined product priorities and implemented DevOps, events, and booking workflows.

- **acharik** — **Project Manager (PM)**, Developer  
  Coordinated planning/synchronization and led frontend implementation.

- **aanmazir** — **Tech Lead**, Developer  
  Led architecture consistency and implemented user/auth/profile/friends systems.

- **zelbassa** — Developer  
  Implemented recommendation, moderation AI, and advanced search features.

- **ael-aiss** — Developer  
  Implemented chat, real-time communication, and notification features.

---

## Project Management

### Work Organization
- Weekly meetings for planning and synchronization.
- Task split by modules and ownership.
- Continuous testing to detect bugs and assign fixes to responsible teammate.

### Tools
- **GitHub Issues** for tasks and bug tracking.

### Communication
- **Discord** for day-to-day coordination.
- Weekly **in-person meetings** for planning and review.

### Collaboration Process
- Feature development on personal branches (by login).
- Pull requests reviewed before merge to reduce conflicts and maintain consistency.

---

## Technical Stack

### Frontend
- Next.js (React + TypeScript)
- Tailwind CSS
- Reusable component-based UI

### Backend
- NestJS (TypeScript)
- Prisma ORM
- JWT-based auth and role guards
- Microservice-oriented backend structure

### Database
- PostgreSQL

**Why PostgreSQL**
- Strong relational modeling for users/events/bookings/organizations
- ACID transactions and reliability
- Good Prisma integration and migration workflow
- Mature ecosystem and maintainability

### Infrastructure / Ops
- Docker + Docker Compose
- Nginx reverse proxy
- Redis
- Prometheus + Grafana

### Major Technical Choice Justification
- Unified TypeScript stack improves maintainability.
- Prisma + PostgreSQL provides type-safe and reliable persistence.
- Microservices separate concerns and ease scaling.
- Monitoring stack improves production visibility.

---

## Database Schema

Evento uses Prisma with PostgreSQL. Core domains: identity, organizations, events, social, moderation, recommendations.

### High-Level Structure
- **Users** own profiles and may become organizers.
- **Organizations** are linked to organizer users and contain members/messages.
- **Events** are created by organizers and linked to bookings/tags/comments/chat.
- **Social** includes friendships, direct messages, conversations.
- **Moderation** includes reports, deleted comments, moderation flags.
- **Recommendations** use user preference profile + user-event interaction signals.

### Main Tables and Relations
- `users` (PK `id`)  
  relations to events, bookings, interests, notifications, chat, comments, DMs, friendships, reports.
- `organization_profiles` (1:1 with `users`)
- `organization_memberships` (many-to-many org ↔ users)
- `events` (many-to-one organizer user)
- `bookings` (many-to-many users ↔ events, with status)
- `notifications` (many-to-one user)
- `event_comments` (self-relation for replies)
- `event_chat_messages`, `organization_messages`, `direct_messages`
- `friendships`
- `reports`
- `user_recommendation_profiles` (1:1 with user)
- `user_event_interactions` (many-to-many user ↔ event with interaction metrics)

### Key Fields / Types (examples)
- UUID primary keys (`String @default(uuid())`)
- status enums (`EventStatus`, `BookingStatus`, `ReportStatus`, etc.)
- timestamp audit fields (`createdAt`, `updatedAt`)
- unique constraints (e.g., booking per user/event, friendship pair uniqueness, report dedup)

---

## Features List

| Feature | Description | Member(s) |
|---|---|---|
| Frontend application | Main pages, flows, UI components | acharik |
| User management/authentication | Registration/login/profile/access control | aanmazir |
| Event management | Create/edit/publish/cancel events | mel-bouh |
| Booking workflow | Join requests, confirmations/cancellations | mel-bouh |
| Organization system | Organization creation/membership/actions | aanmazir |
| Chat (real-time) | Event/org/direct messaging | ael-aiss |
| Notifications | User notification flows | ael-aiss |
| Recommendations | Personalized event suggestions | zelbassa |
| Moderation AI | Automated moderation behavior | zelbassa |
| Monitoring/DevOps | Dockerized infra, Nginx, metrics dashboards | mel-bouh |

---

## Modules

> Point system: **Major = 2 pts**, **Minor = 1 pt**

### Claimed Modules and Ownership

| Module | Type | Points | Member(s) | Implementation Summary |
|---|---:|---:|---|---|
| Use a framework for both frontend and backend | Major | 2 | acharik, aanmazir, mel-bouh, zelbassa | Next.js frontend + NestJS backend (TypeScript stack) |
| Implement real-time features | Major | 2 | ael-aiss | Real-time chat updates, connection/disconnection handling, message broadcasting |
| Allow users to interact with other users | Major | 2 | ael-aiss, aanmazir | Chat + profile system + friendship flows |
| Standard user management and authentication | Major | 2 | aanmazir | Auth lifecycle, profile data, role-aware flows |
| Organization system | Major | 2 | aanmazir, acharik, mel-bouh | Organization CRUD/membership/action permissions |
| Recommendation system using machine learning | Major | 2 | zelbassa | Personalized recommendation from interests/interactions |
| Monitoring with Prometheus and Grafana | Major | 2 | mel-bouh | Metrics collection + dashboards |
| Backend as microservices | Major | 2 | mel-bouh | Loosely coupled services with clear responsibilities |
| Use an ORM for the database | Minor | 1 | aanmazir, mel-bouh | Prisma data modeling/migrations/query layer |
| Complete notification system | Minor | 1 | ael-aiss | User notification events and read-state flows |
| Custom-made design system (10+ reusable components) | Minor | 1 | acharik | Reusable components + consistent visual language |
| Advanced search with filters/sorting/pagination | Minor | 1 | zelbassa | Search and browsing enhancements |
| Support for additional browsers | Minor | 1 | acharik (+ team validation) | Stable behavior on Chrome and Firefox |
| OAuth 2.0 remote authentication (42) | Minor | 1 | aanmazir | 42 OAuth login integration |
| Content moderation AI | Minor | 1 | zelbassa | Automated moderation logic for chat/content |

**Total points: 23**

---

## Individual Contributions

### mel-bouh
- Product prioritization and delivery alignment.
- DevOps infrastructure and monitoring setup.
- Event and booking workflow implementation.
- Microservice deployment orchestration.

### acharik
- Frontend implementation and UX flow integration.
- Team planning and delivery coordination (PM role).
- Reusable UI system and browser compatibility support.

### aanmazir
- Technical architecture consistency and backend structure guidance.
- User/auth/profile/friend systems.
- 42 OAuth integration.
- Organization backend logic implementation.

### zelbassa
- Recommendation system implementation.
- AI moderation logic.
- Advanced event search capabilities.

### ael-aiss
- Real-time chat implementation.
- Notification system implementation.
- Messaging/social interaction flows.

### Challenges and Resolutions (team-level)
- **Challenge:** Coordinating multi-service development in parallel.  
  **Resolution:** Weekly planning + clear module ownership + PR review workflow.
- **Challenge:** Keeping integration stable across frontend/backend/services.  
  **Resolution:** Shared API conventions, containerized local stack, continuous testing.

---

## 📚 Resources

### Official Documentation
- [NestJS Documentation](https://docs.nestjs.com) — framework fundamentals, modules, guards, pipes
- [PostgreSQL Documentation](https://www.postgresql.org/docs/) — SQL reference, configuration, indexing
- [Next.js Documentation](https://nextjs.org/docs) — routing, SSR/SSG, API routes
- [Nginx Documentation](https://nginx.org/en/docs/) — reverse proxy setup, server blocks
- [Docker Documentation](https://docs.docker.com) — Dockerfiles, Compose, networking

### Helpful Articles & Tutorials
- [NestJS + TypeORM integration guide](https://docs.nestjs.com/techniques/database)
- [Setting up Nginx as a reverse proxy](https://www.digitalocean.com/community/tutorials/how-to-set-up-nginx-as-a-reverse-proxy) — DigitalOcean
- [Getting started with Docker Compose](https://docs.docker.com/compose/gettingstarted/) — multi-service setups
- [Next.js Learn](https://nextjs.org/learn) — official interactive course

### AI Assistance

This project was developed with the assistance of **Claude (Anthropic)** as an AI pair programmer and guide throughout the development process.

AI was used for:
- **Architecture guidance** — structuring NestJS modules, services, and controllers
- **Code generation** — boilerplate for DTOs, guards, and database entities
- **Debugging** — troubleshooting Docker Compose networking and Nginx proxy configs
- **Best practices** — advice on project layout, environment variables, and deployment

All AI-generated code was reviewed, tested, and integrated by the development team.

---

## Notes

- This repository is intended for educational use within the 42 curriculum.
- Some operational details may depend on local `.env` configuration.
