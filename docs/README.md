# UBook Documentation

Complete documentation for the UBook event booking platform.

## Frontend Documentation

| Document | Purpose |
|----------|---------|
| [frontend-architecture.md](./frontend-architecture.md) | Overall architecture, patterns, and structure |
| [frontend-api-reference.md](./frontend-api-reference.md) | Complete API client reference |
| [frontend-components-guide.md](./frontend-components-guide.md) | Component usage and patterns |

## Quick Navigation

### For New Developers
1. Start with [frontend-architecture.md](./frontend-architecture.md)
2. Reference [frontend-api-reference.md](./frontend-api-reference.md) for API calls
3. Check [frontend-components-guide.md](./frontend-components-guide.md) for UI patterns

### For Feature Development
- **Adding new page**: See Routing section in architecture doc
- **Adding API endpoint**: See API layer section in architecture doc
- **Adding component**: See shadcn/ui section in components guide
- **Styling**: See Tailwind patterns in components guide

### Common Tasks
- **Authentication**: See Auth Context in architecture doc
- **Forms**: See Form with Validation in components guide
- **Data fetching**: See React Query patterns in architecture doc
- **Error handling**: See API Error Handling in API reference

---

## Project Overview

UBook is a full-stack event booking platform with:
- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS 4
- **Backend**: NestJS with Prisma ORM
- **Microservices**: Python (FastAPI for moderation, Django for recommendations)
- **Database**: PostgreSQL with Redis caching
- **Real-time**: Socket.io for chat

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (Next.js)                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   React UI  │  │  Auth State │  │  TanStack Query     │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              Nginx (TLS Termination, Reverse Proxy)          │
└─────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌──────────────┐    ┌──────────────────┐   ┌──────────────┐
│  Backend     │    │   Chat Service   │   │  Prisma      │
│  (NestJS)    │◄──►│   (NestJS +      │   │  Studio      │
│              │    │   Socket.io)     │   │              │
└──────────────┘    └──────────────────┘   └──────────────┘
        │
        ├──────────────────┬──────────────────┐
        ▼                  ▼                  ▼
┌──────────────┐  ┌──────────────────┐  ┌──────────────┐
│ PostgreSQL   │  │  Moderation      │  │  Redis       │
│ (Primary DB) │  │  (FastAPI)       │  │  (Caching)   │
└──────────────┘  └──────────────────┘  └──────────────┘
                         │
                         ▼
              ┌──────────────────┐
              │  Recommendation  │
              │  (Django + ML)    │
              └──────────────────┘
```

---

## Getting Started

### Frontend Development
```bash
cd frontend
npm install
npm run dev
```

### Environment Variables
```bash
# frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
```

---

## Additional Resources

- [shadcn/ui documentation](https://ui.shadcn.com)
- [Next.js documentation](https://nextjs.org/docs)
- [Tailwind CSS documentation](https://tailwindcss.com/docs)
- [TanStack Query documentation](https://tanstack.com/query/latest)
