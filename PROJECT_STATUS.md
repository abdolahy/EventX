# Project Status & Integration Report

**Generated**: April 6, 2026  
**Project**: ft_transcendence (Ubook - University Club Event Platform)

---

## 🔍 Current Architecture Overview

This project has **TWO SEPARATE SYSTEMS** that need to be merged:

### System A: Backend (NestJS + Prisma + PostgreSQL)
- **Location**: `/backend`
- **Database**: PostgreSQL via Prisma ORM
- **Port**: 4000
- **Features**:
  - Auth (JWT-based)
  - Users management
  - Events CRUD
  - Bookings (event RSVPs)
  - Event comments (Phase 3 MVP)
  - Notifications
  - Chat (WebSocket gateway)
  - Uploads
  - Admin module (new)

### System B: Frontend (Next.js + Backend API)
- **Location**: `/frontend`
- **Database**: Backend Prisma API (JWT auth)
- **Port**: 3000
- **Features**:
  - Landing page
  - Login/Signup (User & Organization)
  - Events browsing
  - Dashboard
  - Admin panel (login form)

### Additional Services
- **Moderation**: Flask service on port 5000 (NOT INTEGRATED)
- **Recommendation**: Django system in `/backend/recommendation_system` (NOT IN DOCKER)

---

## ⚠️ CRITICAL INTEGRATION ISSUES

### 1. **Database Schema Conflict** 🔴
- Backend Prisma schema defines: `User`, `Event`, `Booking`, `Notification`, etc.
- Frontend Supabase types define: `profiles`, `organizations`, `chat_messages`, `events`, `user_roles`
- **These are DIFFERENT schemas!**

**Backend Tables (Prisma)**:
- users (with firstName, lastName, isOrganizer, role: USER/SUPER_ADMIN)
- events
- bookings
- notifications
- event_chat_messages
- interests

**Frontend Tables (Supabase)**:
- profiles (user_id, full_name, username)
- organizations (separate table!)
- user_roles (user_id, role: admin/organization/user)
- events
- event_rsvps
- chat_messages (for organizations)

### 2. **Authentication Mismatch** 🟡
- Backend: Custom JWT auth with bcrypt passwords
- Frontend: Now using backend JWT auth flow
- **Remaining work**: tighten organizer onboarding/admin approval flow

### 3. **API Communication** 🟡
- Frontend now uses backend API client for auth/events/bookings/users
- Remaining work: finish enum/schema alignment and remove Supabase leftovers from docs/workflow

### 4. **Moderation Service** 🟡
- Service running on port 5000
- Has `/api/moderate` endpoint
- Backend chat has `// TODO: call moderation service`
- **NOT INTEGRATED**

### 5. **Recommendation System** 🔴
- Django app in `/backend/recommendation_system`
- NOT in docker-compose.yml
- NOT integrated with main backend

---

## 📊 Working Features

### ✅ Backend (Independent)
- Auth endpoints working
- Event CRUD working
- Bookings working
- Comments create/list/delete endpoints working
- WebSocket chat gateway
- File uploads
- Admin API (new)

### ✅ Frontend (Migrating to Backend API/JWT)
- Landing page
- User/Org signup
- Login
- Events display
- Admin panel with login form
- Uses backend API for auth/events/bookings

### ⚠️ Partial Integration
- Docker Compose runs all services
- Frontend env points to backend API
- Admin credentials stored in backend .env

---

## 🎯 Required Actions to Merge Systems

### Phase 1: Decide on Single Database
**Option A: Use Prisma (PostgreSQL) everywhere**
1. Remove Supabase from frontend
2. Update frontend to call backend API
3. Implement frontend auth using backend JWT
4. Migrate Supabase-specific tables to Prisma schema

**Status (started April 5, 2026)**
- ✅ Frontend API client and JWT auth flow are active
- ✅ Organization signup now creates organizer accounts through backend registration
- ✅ Frontend event type mapping aligned to Prisma enums (`PUBLIC`/`PRIVATE`)
- ✅ Supabase runtime dependencies and legacy frontend Supabase scaffold removed
- ✅ Containerized verification passed (`frontend` lint + build, `backend` auth tests)
- ✅ Legacy Supabase-only data concepts migrated into Prisma-aligned models (`username`, `organization_profiles`, approval status)

**Option B: Use Supabase everywhere**
1. Remove Prisma from backend
2. Update backend to use Supabase client
3. Move backend logic to Supabase Edge Functions or keep NestJS as API layer
4. Align Prisma schema with Supabase schema

**Option C: Hybrid (CURRENT STATE - NOT RECOMMENDED)**
- Keep both but clearly separate concerns
- Backend = API + Business logic
- Supabase = Auth + Database
- Backend reads/writes to Supabase database

### Phase 2: Schema Alignment
1. Decide on final table structure
2. Create migration plan
3. Update TypeScript types
4. Test all CRUD operations

**Status (started April 6, 2026)**
- ✅ Final structure selected for migrated concepts: `users.username` + `organization_profiles`
- ✅ Prisma migration added: `20260406091500_add_organization_profile_and_username`
- ✅ Migration applied in containerized backend (`prisma migrate deploy`)
- ✅ Registration DTO/service aligned to schema (`username`, organization metadata)
- ✅ Backend organizations API added (`/organizations`, `/organizations/me`, `/organizations/pending`, review endpoint)
- ✅ Event creation now enforces approved organization profile when applicable
- ✅ Frontend signup forms and API types aligned with new schema fields
- ✅ Containerized validation passed (`backend` build/tests, `frontend` lint/build)

### Phase 3: Comments System
1. Add comments table/model with event and user relation
2. Create API endpoints (create/list/edit/delete)
3. Display comments and comment form on event details page (with pagination + replies)
4. Keep moderation integration out of scope for this phase

**Status (started April 6, 2026)**
- ✅ Prisma model + migration added for `event_comments`
- ✅ Backend comments module added (`POST /comments`, `GET /events/:eventId/comments`, `PATCH /comments/:id`, `DELETE /comments/:id`)
- ✅ Auth rule chosen: logged-in users only for create/edit/delete comment
- ✅ Frontend event details page now supports posting, replying, editing own comments, deleting own comments, and loading paginated comments
- ✅ Containerized validation passed (backend build + frontend lint/build + API smoke test)

### Phase 4: Moderation Integration
1. Update backend chat gateway to call moderation service
2. Add moderation flags to messages
3. Test with profanity filters

### Phase 5: Recommendation System
1. Add to docker-compose.yml
2. Create API endpoint in backend
3. Integrate with events listing

---

## 📁 File Structure

```
ft_transcendence/
├── backend/                    # NestJS + Prisma
│   ├── src/
│   │   ├── admin/             # Admin API (new)
│   │   ├── auth/              # JWT auth
│   │   ├── users/
│   │   ├── events/
│   │   ├── bookings/
│   │   ├── notifications/
│   │   ├── chat/              # WebSocket
│   │   └── uploads/
│   ├── prisma/schema.prisma   # Database schema
│   └── recommendation_system/ # Django (not integrated)
├── frontend/                  # Next.js + backend API/JWT client
│   └── src/
│       ├── app/               # Pages
│       │   ├── admin/         # Admin panel
│       │   ├── signup/        # User & Org signup
│       │   ├── login/
│       │   ├── events/
│       │   └── dashboard/
│       ├── components/
│       └── lib/api.ts         # Backend API client
├── moderation/                # Flask (not integrated)
│   └── app.py
└── docker-compose.yml         # Orchestration

```

---

## 🚀 Recent Changes

1. ✅ Renamed site from UniClubs → Ubook
2. ✅ Added username field to signup forms
3. ✅ Created admin system with backend .env credentials
4. ✅ Admin login API at `/api/v1/admin/login`
5. ✅ Admin panel shows logged-in admin username
6. ✅ Org approval/rejection shows admin name in notifications
7. ✅ Added 3 super admins: Mr. Bit, prizmo, jotaro
8. ✅ Created frontend `.env.example` with Supabase placeholders
9. ✅ Started Phase 1 Option A migration (Prisma-only direction)
10. ✅ Removed Supabase frontend runtime dependencies and updated env/docs
11. ✅ Added organizer-aware registration flag in backend auth flow
12. ✅ Removed `frontend/supabase` legacy files
13. ✅ Verified Phase 1 changes in Docker containers (lint/build/tests)
14. ✅ Migrated legacy Supabase profile/org concepts into Prisma schema
15. ✅ Started Phase 2 with schema-aligned API + frontend type/form updates
16. ✅ Applied new Prisma migration to running PostgreSQL container
17. ✅ Added Phase 3 comments MVP (schema + backend endpoints + frontend event comments UI)
18. ✅ Added comments migration `20260406103000_add_event_comments` and applied in container

---

## 🔧 Environment Setup

### Backend (.env)
```bash
DATABASE_URL=postgresql://...
JWT_SECRET=...
SUPER_ADMINS=Mr. Bit:pass,prizmo:pass,jotaro:pass
```

### Frontend (.env.local)
```bash
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_WS_URL=http://localhost:4000
```

---

## ⚡ Next Steps Recommendation

1. **Immediate**: Add comments pagination and optional reply threading (already schema-ready)
2. **Short-term**: Add dedicated tests for comments service/controller and UI interactions
3. **Mid-term**: Integrate moderation service into comments + chat
4. **Long-term**: Add recommendation system to Docker

---

## 📝 Notes

- Project appears to be 42 school curriculum project
- Team structure not yet documented in README
- Two different development approaches merged together
- Architecture decision made: continue with Prisma as the single source of truth
