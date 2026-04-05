# Ubook Setup Guide

## 🚀 Quick Start

### 1. Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local development)
- Supabase account

### 2. Environment Configuration

#### A. Root `.env` file
```bash
cp .env.example .env
```

Edit `.env` and configure:
```bash
# Database
POSTGRES_DB=uniclubs
POSTGRES_USER=uniclubs
POSTGRES_PASSWORD=your-strong-password
DATABASE_URL=postgresql://uniclubs:your-strong-password@postgres:5432/uniclubs?schema=public

# JWT
JWT_SECRET=your-64-char-random-string
JWT_REFRESH_SECRET=another-64-char-random-string

# Super Admins (already configured)
SUPER_ADMINS=Mr. Bit:Ub00k@Adm1n#2024!,prizmo:Pr1zm0@Ub00k#2024!,jotaro:J0t4r0@Ub00k#2024!
```

#### B. Frontend `.env.local`
```bash
cd frontend
cp .env.example .env.local
```

**CRITICAL**: Add your Supabase credentials:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_WS_URL=ws://localhost:4000
```

**To get Supabase credentials:**
1. Go to https://supabase.com
2. Create a project or select existing
3. Go to Settings → API
4. Copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon/public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 3. Run Supabase Migrations

**Option A: Using Supabase CLI** (Recommended)
```bash
cd frontend
npx supabase login
npx supabase link --project-ref your-project-id
npx supabase db push
```

**Option B: Manual SQL Execution**
1. Go to your Supabase project SQL Editor
2. Run migrations in order:
   - `frontend/supabase/migrations/20260311005306_*.sql`
   - `frontend/supabase/migrations/20260312075733_*.sql`
   - `frontend/supabase/migrations/20260312075744_*.sql`
   - `frontend/supabase/migrations/20260312080644_*.sql`
   - `frontend/supabase/migrations/20260314031636_*.sql`
   - `frontend/supabase/migrations/20260314032015_*.sql`
   - `frontend/supabase/migrations/20260331000001_*.sql` (approval_status)
   - `frontend/supabase/migrations/20260331000002_*.sql` (events system)

### 4. Start the Application

```bash
# Build and start all services
docker-compose up -d

# Or just web services
make up-web
```

**Services will be available at:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- Moderation: http://localhost:5000
- Recommendation: http://localhost:8000
- Prisma Studio: http://localhost:5555

### 5. Verify Setup

**Check all containers are running:**
```bash
docker-compose ps
```

**Check logs:**
```bash
docker-compose logs -f backend frontend
```

**Test frontend:**
1. Open http://localhost:3000
2. Try signing up as a user
3. If you see "Load failed" → check `.env.local` has Supabase credentials

**Test admin panel:**
1. Go to http://localhost:3000/admin
2. Login with: `Mr. Bit` / `Ub00k@Adm1n#2024!`
3. Should show organization approval panel

---

## 🔧 Features Configured

### ✅ Admin System
- 3 super admins: Mr. Bit, prizmo, jotaro
- Admin login at `/admin`
- Organization approval/rejection
- Admin name shown in notifications

### ✅ Moderation Service
- Profanity filter active
- Spam detection (repeated chars, all caps, multiple links)
- Integrated into chat gateway
- Graceful degradation if service down

### ✅ Database (Supabase)
- User profiles with username
- Organizations with approval status
- Events system
- Event RSVPs
- Chat messages
- Organization members

### ✅ Docker Services
- PostgreSQL (backend Prisma - to be deprecated)
- Redis (caching)
- Backend (NestJS API on port 4000)
- Frontend (Next.js on port 3000)
- Moderation (Flask on port 5000)
- Recommendation (Django on port 8000)
- Prisma Studio (port 5555)

---

## 🐛 Troubleshooting

### Frontend shows "Load failed" on signup
**Cause**: Missing Supabase credentials  
**Fix**: Configure `frontend/.env.local` with your Supabase URL and anon key

### Admin panel shows "Invalid credentials"
**Cause**: Backend not reading .env or wrong password  
**Fix**: 
1. Check root `.env` has `SUPER_ADMINS` configured
2. Restart backend: `docker-compose restart backend`
3. Verify with: `docker-compose logs backend | grep SUPER_ADMINS`

### Chat messages not being moderated
**Cause**: Moderation service not running or not connected  
**Fix**:
```bash
docker-compose ps moderation  # Check if running
docker-compose logs moderation  # Check logs
docker-compose restart backend  # Reconnect to moderation
```

### Database migrations not applied
**Fix**:
```bash
cd frontend
npx supabase db reset  # Caution: drops all data
npx supabase db push
```

### Events not showing up
**Cause**: Events table not created or RLS policies blocking access  
**Fix**: Run migration `20260331000002_create_events_system.sql` manually

---

## 📊 Architecture Overview

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │
       ├─────► Frontend (Next.js:3000)
       │       └─► Supabase Client (Auth, DB)
       │
       └─────► Backend API (NestJS:4000)
               ├─► Admin Login
               ├─► WebSocket Chat
               │   └─► Moderation Service (Flask:5000)
               └─► Recommendation (Django:8000)
```

**Data Flow:**
1. User signs up → Supabase Auth creates account
2. Profile created in Supabase DB
3. Admin approves org → Updates approval_status in Supabase
4. User joins chat → Backend WebSocket → Moderation check → Supabase DB
5. Events displayed → Read from Supabase events table

---

## 🎯 Next Steps

1. **Test all flows** - signup, login, events, chat
2. **Configure production env** - Use strong passwords, different secrets
3. **Add more profanity words** - Edit `moderation/app.py`
4. **Customize recommendation** - Configure Django recommendation system
5. **Deploy to production** - Use Vercel/Netlify for frontend, Railway/Render for backend

---

## 📝 Commands Reference

```bash
# Development
make up-web           # Start web services
make down-web         # Stop web services
make logs-web         # View logs
make studio           # Open Prisma Studio

# Docker
docker-compose up -d          # Start all
docker-compose down           # Stop all
docker-compose restart backend # Restart specific service
docker-compose logs -f backend # Follow logs

# Database
npx supabase db push          # Apply migrations
npx supabase db reset         # Reset database (CAUTION)

# Testing
curl http://localhost:4000/api/v1/admin/list  # Check admin API
curl http://localhost:5000/health              # Check moderation
```

---

## 🔐 Security Notes

- Never commit `.env` or `.env.local` files
- Change default admin passwords before production
- Use service role key only in backend (never in frontend)
- Enable Supabase RLS policies for all tables
- Set up rate limiting in production

---

## 👥 Team Members

Configure in main README.md:
- Backend Lead: [Your name]
- Frontend Lead: [Your name]
- DevOps: [Your name]
- QA: [Your name]
