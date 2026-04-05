# Integration Roadmap for ft_transcendence

## 🎯 Goal
Merge the two separate systems (Backend/Prisma and Frontend/Supabase) into a cohesive application.

---

## 📋 Current State Summary

### Two Disconnected Systems:
1. **Backend (NestJS + Prisma + PostgreSQL)** - Complete API with auth, events, bookings
2. **Frontend (Next.js + Supabase)** - UI with different database schema

### Integration Status:
- ❌ Different database schemas
- ❌ Different auth systems (JWT vs Supabase Auth)
- ❌ Moderation service not integrated
- ❌ Recommendation system not in Docker
- ✅ Docker Compose setup exists
- ✅ Admin system added to backend

---

## 🚀 Recommended Approach: Hybrid Architecture

**Keep both systems but align them properly:**

### Phase 1: Database Consolidation (IMMEDIATE)
**Use Supabase as the single source of truth**

#### Step 1.1: Align Schemas
- [ ] Add missing columns to Supabase tables:
  - `profiles.username` (already added in types)
  - `organizations.approval_status` (for admin approval)
- [ ] Create migration for Supabase to match requirements
- [ ] Update backend to use Supabase client instead of Prisma

#### Step 1.2: Backend Database Migration
- [ ] Install `@supabase/supabase-js` in backend
- [ ] Replace Prisma calls with Supabase queries
- [ ] Keep NestJS as API layer for business logic
- [ ] Remove Prisma schema (or keep as documentation)

#### Step 1.3: Auth Unification
- [ ] Backend uses Supabase Auth for JWT verification
- [ ] Frontend continues using Supabase Auth
- [ ] Admin login creates Supabase session
- [ ] Update backend guards to validate Supabase tokens

**SQL Migration for Supabase:**
```sql
-- Add username to profiles (if not exists)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS username TEXT;

-- Add approval status to organizations
ALTER TABLE public.organizations 
ADD COLUMN IF NOT EXISTS approval_status TEXT DEFAULT 'pending' 
CHECK (approval_status IN ('pending', 'approved', 'rejected'));

-- Create events table (align with backend needs)
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ,
  location TEXT,
  capacity INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- Create event RSVPs
CREATE TABLE IF NOT EXISTS public.event_rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(event_id, user_id)
);

ALTER TABLE public.event_rsvps ENABLE ROW LEVEL SECURITY;
```

---

### Phase 2: Moderation Integration (HIGH PRIORITY)

#### Step 2.1: Update Backend Chat
- [ ] Add moderation service client to backend
- [ ] Update `chat.gateway.ts` to call moderation API before saving
- [ ] Add `is_flagged` column to chat_messages
- [ ] Block/warn on flagged content

**Implementation:**
```typescript
// backend/src/chat/chat.gateway.ts
async handleMessage(body: any) {
  // Call moderation service
  const moderationResult = await fetch('http://moderation:5000/api/moderate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: body.message })
  }).then(r => r.json());

  if (moderationResult.flagged) {
    throw new WsException('Message blocked: ' + moderationResult.reason);
  }

  // Save message...
}
```

#### Step 2.2: Enhance Moderation Logic
- [ ] Implement profanity filter in Flask app
- [ ] Add bad word list
- [ ] Add spam detection
- [ ] Return specific reason codes

---

### Phase 3: Frontend-Backend Connection (MEDIUM PRIORITY)

#### Step 3.1: Remove Redundant Backend Calls
Since frontend uses Supabase directly:
- [ ] Keep backend for complex business logic only
- [ ] Use backend for admin operations
- [ ] Use backend for moderation checks
- [ ] Frontend reads/writes directly to Supabase for simple CRUD

#### Step 3.2: WebSocket Chat Integration
- [ ] Connect frontend to backend WebSocket for real-time chat
- [ ] Use Supabase for message persistence
- [ ] Backend gateway handles moderation

---

### Phase 4: Recommendation System (LOW PRIORITY)

#### Step 4.1: Add to Docker
```yaml
# Add to docker-compose.yml
recommendation:
  build:
    context: ./backend/recommendation_system
    dockerfile: Dockerfile
  restart: unless-stopped
  ports:
    - "8000:8000"
  environment:
    - DATABASE_URL=${DATABASE_URL}
  depends_on:
    postgres:
      condition: service_healthy
```

#### Step 4.2: Create Dockerfile
- [ ] Create Dockerfile in `backend/recommendation_system/`
- [ ] Install Django dependencies
- [ ] Expose port 8000

#### Step 4.3: Integrate with Events
- [ ] Add recommendation endpoint to backend
- [ ] Call from frontend events page
- [ ] Show "Recommended for you" section

---

## 📊 Priority Order

### 🔴 CRITICAL (Week 1)
1. Configure frontend Supabase credentials (`.env.local`)
2. Add `approval_status` column to organizations table
3. Test admin panel org approval flow

### 🟡 HIGH (Week 2)
1. Integrate moderation service into chat
2. Align database schemas completely
3. Update backend to use Supabase client

### 🟢 MEDIUM (Week 3)
1. Connect frontend WebSocket to backend
2. Implement recommendation system Docker setup
3. Create comprehensive tests

### 🔵 LOW (Week 4+)
1. Performance optimization
2. Add analytics
3. Documentation finalization

---

## 🧪 Testing Checklist

- [ ] User can sign up (regular)
- [ ] Organization can sign up
- [ ] Admin can approve/reject orgs
- [ ] Users can browse events
- [ ] Users can RSVP to events
- [ ] Chat works in organizations
- [ ] Moderation blocks profanity
- [ ] Recommendations appear on events page

---

## 📝 Environment Setup Guide

### 1. Root `.env`
```bash
# Database (for backend Prisma - to be removed)
DATABASE_URL=postgresql://uniclubs:password@postgres:5432/uniclubs?schema=public

# Supabase (for backend to use)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key

# Admin
SUPER_ADMINS=Mr. Bit:Ub00k@Adm1n#2024!,prizmo:Pr1zm0@Ub00k#2024!,jotaro:J0t4r0@Ub00k#2024!

# JWT
JWT_SECRET=your-secret
JWT_REFRESH_SECRET=your-refresh-secret
```

### 2. Frontend `.env.local`
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_WS_URL=ws://localhost:4000
```

---

## 🎓 Team Coordination

### Recommended Assignments:
- **Backend Lead**: Database migration, Supabase integration
- **Frontend Lead**: Fix env setup, test signup flow
- **DevOps**: Docker setup, recommendation system integration
- **QA**: Moderation testing, end-to-end testing

---

## 🚨 Known Issues to Fix

1. **Frontend signup fails** - Missing Supabase credentials
2. **Chat moderation not working** - TODO in code
3. **Recommendation system not running** - Not in Docker
4. **Two separate auth systems** - Needs consolidation
5. **Schema mismatch** - Prisma vs Supabase tables different

---

## ✅ Recently Completed

- ✅ Admin system with backend credentials
- ✅ Admin login API
- ✅ Username field in signup
- ✅ Site renamed to Ubook
- ✅ Frontend .env.example created
- ✅ 3 super admins configured
