# Evento Backend

NestJS REST API and WebSocket server for the Evento campus event management platform.

## Overview

The backend provides a comprehensive API for user management, event organization, bookings, real-time chat, and content moderation. Built with NestJS and TypeScript, it follows a modular architecture with clear separation of concerns.

## Architecture

- **Framework:** NestJS 10 with TypeScript
- **Database:** PostgreSQL with Prisma ORM
- **Cache:** Redis for session management
- **Authentication:** JWT-based auth with access/refresh tokens
- **Real-time:** Socket.IO for event chat
- **File Upload:** Multer for avatar uploads

## Project Structure

```
backend/
├── prisma/               # Database schema and migrations
│   ├── schema.prisma     # 14 data models
│   ├── seed.ts          # Database seeding
│   └── migrations/      # Migration history
├── src/
│   ├── admin/           # Admin panel endpoints
│   ├── auth/            # JWT authentication
│   ├── bookings/        # Event booking management
│   ├── chat/            # Chat gateway (Socket.IO)
│   ├── comments/        # Event comments & voting
│   ├── events/          # Event CRUD operations
│   ├── messages/        # Direct messages (encrypted)
│   ├── notifications/   # In-app notifications
│   ├── organizations/   # Organization profiles
│   ├── prisma/          # Prisma service
│   ├── reports/         # Content reporting
│   ├── uploads/         # File upload handling
│   └── users/           # User management
└── public/              # Static files
```

## Key Modules

### Authentication (`auth/`)
- JWT strategy with Passport
- Login/register endpoints
- Token refresh mechanism
- Role-based access control (USER, SUPER_ADMIN)

### Events (`events/`)
- CRUD for campus events
- Event status workflow (DRAFT → PUBLISHED → COMPLETED)
- Capacity tracking
- Tag-based categorization

### Bookings (`bookings/`)
- Join request system
- Organizer approval workflow
- Notification integration

### Organizations (`organizations/`)
- Organization profiles
- Admin approval workflow
- Ban/unban functionality

### Comments (`comments/`)
- Threaded comment system
- Upvote/downvote
- Soft delete with audit trail

### Chat (`chat/`)
- Socket.IO WebSocket gateway
- Real-time event chat rooms
- Message persistence
- Moderation integration

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | JWT signing secret |
| `JWT_REFRESH_SECRET` | Refresh token secret |
| `REDIS_HOST` | Redis hostname |
| `REDIS_PORT` | Redis port |
| `SUPER_ADMINS` | Admin credentials (format: `user:pass,user2:pass2`) |
| `MODERATION_SCRIPT_PATH` | Path to Python moderation script |

## Running Locally

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npm run start:dev
```

API available at http://localhost:4000/api/v1
Swagger docs at http://localhost:4000/api/docs

## Database Schema

The database includes 14 models:
- **User** - User accounts with roles
- **OrganizationProfile** - Organizer profiles
- **Event** - Campus events
- **Booking** - Event reservations
- **EventComment** - Threaded comments
- **EventChatMessage** - Real-time chat messages
- **DirectMessage** - Encrypted DMs
- **Notification** - In-app notifications
- **Report** - Content reports

## API Documentation

Interactive Swagger documentation is available at `/api/docs` when running the server.

## Integration Points

- **Moderation Service:** Calls Python script for content moderation
- **Chat Service:** Separate WebSocket service on port 4001
- **Recommendation Service:** HTTP calls to Django service
- **Frontend:** Next.js app consumes REST API

## Docker

The backend runs as a Docker container with:
- Hot-reload for development
- Prisma migration on startup
- Seeded data for initial setup
