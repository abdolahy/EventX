# Comprehensive Bug Report

_Last generated: 2025-07-14 — Full source-code review_

This report covers **every file** in the repository, organized by severity.

---

## CRITICAL — Bugs that prevent services from starting or cause runtime crashes

### C1. Moderation `Dockerfile` runs wrong entry point
- **File**: `moderation/Dockerfile:12` — `CMD ["python", "app.py"]`
- **File**: `moderation/main.py:2` — `from explain import explain_decision`
- The Dockerfile runs `app.py`, which works. But `main.py` imports `explain_decision` from a module called `explain` that **does not exist** anywhere in the repo. If anyone runs `python main.py` directly, it crashes with `ModuleNotFoundError`.
- **Fix**: Either create `moderation/explain.py` or remove the import and its usage in `main.py`.

### C2. Moderation `main.py` — response format mismatch with backend caller
- **File**: `moderation/main.py:14-23` — `/moderate` returns `{"result": "ok"|"ko", "explanation": ...}`
- **File**: `moderation/app.py:12-58` — `/api/moderate` returns `{"flagged": true|false, "reason": ...}`
- **File**: `backend/src/chat/chat.gateway.ts:57-66` — expects `moderationResult.flagged` and `moderationResult.reason`
- The backend calls `http://moderation:5000/api/moderate` and checks for `.flagged`. `app.py` serves that route correctly. But `main.py` serves `/moderate` (no `/api/` prefix) with a completely different schema (`result`/`explanation`). Two conflicting entry points exist. **If the wrong one is used, moderation silently passes everything.**
- **Fix**: Remove `main.py` or unify both files under a single entry point.

### C3. Recommendation system `requirements.txt` — non-existent package versions
- **File**: `backend/recommendation_system/requirements.txt`
  - `django==6.0.3` — **does not exist** (latest stable is 5.x)
  - `dotenv==0.9.9` — package name is `python-dotenv`, not `dotenv`
  - `beautifulsoup4==4.14.3` — **does not exist** (latest is 4.12.x)
  - `scikit-learn==1.8.0` — **does not exist** (latest is 1.6.x)
- **Result**: `pip install -r requirements.txt` fails → service cannot start.
- **Fix**: Pin to real versions, e.g. `django>=5.0,<5.2`, `python-dotenv>=1.0`, `beautifulsoup4>=4.12`, `scikit-learn>=1.4,<1.7`.

### C4. Moderation `requirements.txt` — non-existent package versions
- **File**: `moderation/requirements.txt`
  - `numpy==2.3.0` — does not exist (latest stable ≤ 2.2.x)
  - `pandas==2.3.0` — does not exist
  - `scikit-learn==1.8.0` — does not exist
  - `fastparquet==2025.12.0` — does not exist
  - `pyarrow==23.0.1` — does not exist (latest is ~19.x)
- **Result**: `pip install` aborts → moderation service cannot start in Docker.
- **Fix**: Use real versions: `numpy>=2.0,<2.2`, `pandas>=2.1,<2.3`, `scikit-learn>=1.4,<1.7`, remove `fastparquet`/`pyarrow` if unused.

### C5. Moderation `check.py` — hardcoded path to non-portable location
- **File**: `moderation/logic/check.py:39` — `DATA_PATH = "/goinfre/zelbassa/data"`
- This is a **machine-specific absolute path** (42 school cluster). Will fail on any other machine/Docker.
- Lines 40-43 also use f-string syntax incorrectly: `"{DATA_PATH}/train-1.csv"` (missing `f` prefix) — these are literal strings, not interpolated.
- **Fix**: Use relative paths or environment variables. Add the `f` prefix to f-strings.

### C6. Recommendation `Dockerfile` runs `python main.py` without arguments
- **File**: `backend/recommendation_system/Dockerfile:21` — `CMD ["python", "main.py"]`
- `main.py` is Django's `manage.py` equivalent. Running it without arguments prints help text and exits. Should be `CMD ["python", "main.py", "runserver", "0.0.0.0:8000"]`.

### C7. Django `settings.py` — `ALLOWED_HOSTS` is empty
- **File**: `backend/recommendation_system/recommendation/settings.py:28` — `ALLOWED_HOSTS = []`
- With `DEBUG = True` this works locally, but in Docker the hostname is `recommendation`, not `localhost`. When `DEBUG = False` (production), Django will reject **all** requests with `DisallowedHost`.
- **Fix**: Set `ALLOWED_HOSTS = ['*']` or `['recommendation', 'localhost']`.

---

## HIGH — Security vulnerabilities & logic bugs

### H1. Admin endpoints are completely unprotected
- **File**: `backend/src/admin/admin.controller.ts:36-54`
  - `GET /admin/list` — **publicly** exposes all admin usernames (`@Public()` decorator)
  - `POST /admin/verify` — **publicly** lets anyone check if a username is admin
  - `POST /admin/login` — returns success but **no JWT token** → the session is stateless and unauthenticated after login
- **Impact**: Anyone can enumerate admin accounts. The login endpoint doesn't issue a token, so the admin panel in the frontend relies on client-side `isAdmin` state (trivially bypassable).
- **Fix**: Remove the `@Public()` decorator from `/admin/list` and `/admin/verify`. Issue a JWT on admin login.

### H2. Admin password comparison uses plain-text equality
- **File**: `backend/src/admin/admin.service.ts:41-44`
- `SUPER_ADMINS` env var stores passwords in plain text (`username:password`). The `validateAdminCredentials` method compares them with `===`.
- **Impact**: Passwords are stored in `.env` in clear text and compared without hashing. If the env leaks, all admin accounts are compromised.
- **Fix**: Hash admin passwords at startup and use `bcrypt.compare()`.

### H3. Django `SECRET_KEY` is hardcoded & insecure
- **File**: `backend/recommendation_system/recommendation/settings.py:23`
- `SECRET_KEY = 'django-insecure-saq&0u7%...'` — committed to source control.
- **Fix**: Read from environment variable.

### H4. Booking endpoint trusts client-supplied `userId`
- **File**: `backend/src/bookings/bookings.controller.ts:21-28`
- `POST /bookings/events/:eventId` accepts `userId` from the **request body** (`CreateBookingDto`). No JWT guard is applied, and no verification that the caller is actually that user.
- **Impact**: Any unauthenticated user can create bookings for any other user.
- **Fix**: Add `@UseGuards(JwtAuthGuard)` and extract `userId` from `req.user.id` instead of the body.

### H5. Events controller has no auth guards
- **File**: `backend/src/events/events.controller.ts`
- `POST /events` (create), `PATCH /events/:id` (update), `PATCH /events/:id/publish`, `PATCH /events/:id/cancel`, `DELETE /events/:id` — **none** have `@UseGuards(JwtAuthGuard)`.
- **Impact**: Anyone can create, modify, publish, cancel, or delete events without authentication.
- **Fix**: Add `JwtAuthGuard` and `OrganizerGuard` to write endpoints.

### H6. Chat gateway never verifies booking — hardcoded `true`
- **File**: `backend/src/chat/chat.gateway.ts:29` — `const hasConfirmedBooking = true;`
- Any user can join any event's chat room regardless of booking status.
- **Fix**: Query the bookings service to verify the user has a CONFIRMED booking.

### H7. Uploads endpoint has no file-type validation at controller level
- **File**: `backend/src/uploads/uploads.controller.ts:38`
- `UploadsService.validateFile()` exists but is **never called**. The Multer `fileFilter` in the module does some checking, but the `validateFile` method with its stricter logic is orphaned.
- **Fix**: Call `this.uploadsService.validateFile(file)` in the controller, or remove the dead code.

### H8. Path traversal in uploads delete
- **File**: `backend/src/uploads/uploads.service.ts:13-19`
- `deleteFile(filename)` directly joins user-supplied `filename` into the path with no sanitization. A request like `DELETE /uploads/../../prisma/schema.prisma` could delete arbitrary files.
- **Fix**: Validate that `filename` contains no path separators (`/`, `..`).

### H9. Recommendation system stores passwords in plain text in JSON
- **File**: `backend/recommendation_system/recommendation/views.py:90`
- `user.get("password", "") != password` — plain-text comparison.
- User data files (`data/users.json`) store passwords un-hashed.

---

## MEDIUM — Logic errors, data inconsistencies, broken features

### M1. Backend ↔ Frontend database schema mismatch (architectural)
- **Backend** uses **Prisma + PostgreSQL** with tables: `User`, `Event`, `Booking`, `EventChatMessage`, `Notification`, `Interest`, etc.
- **Frontend** uses **Supabase** with completely different tables: `profiles`, `organizations`, `events` (different columns like `event_date`, `is_private`, `organization_id`), `event_rsvps`, `organization_members`, `user_roles`, `chat_messages`.
- **Impact**: The frontend and backend are talking to **two different databases** with incompatible schemas. Features built against one will not work with the other.
- **Fix**: Choose one database strategy (either Prisma/PostgreSQL or Supabase) and align both sides.

### M2. `refreshTokens()` swallows specific errors
- **File**: `backend/src/auth/auth.service.ts:100-102`
- The `catch` block catches **all** errors (including the `UnauthorizedException` thrown on line 92 and 96) and replaces them with a generic "Invalid refresh token" message.
- **Fix**: Re-throw `UnauthorizedException` instances before the generic catch.

### M3. `events.service.ts` update resets `remainingCapacity` incorrectly
- **File**: `backend/src/events/events.service.ts:130-134`
- When `capacity` is updated, `remainingCapacity` is set to the **new capacity** value, discarding any bookings already made. If 80 of 100 spots were booked and capacity is changed to 150, `remainingCapacity` becomes 150 instead of 70+50=120 (or 150-80=70).
- **Fix**: Calculate `remainingCapacity = newCapacity - currentBookings`.

### M4. `check.py` — unreachable code after function returns
- **File**: `moderation/logic/check.py:94` — `return True` is unreachable (lines 90-93 always return from both branches of the `if/else`).

### M5. `check.py` — `sentence()` crashes if feedback file doesn't exist
- **File**: `moderation/logic/check.py:167` — `with open(FEEDBACK, "r")` — will raise `FileNotFoundError` if `data/feedback.csv` doesn't exist yet.
- **Fix**: Check `os.path.exists(FEEDBACK)` or use a try/except.

### M6. `check.py` — `logistic_regression()` uses undefined `TfidfVectorizer` and `LogisticRegression`
- **File**: `moderation/logic/check.py:210,214` — These are commented out in imports (lines 8-9) but still used in the function body. Calling `feature_extraction()` will crash with `NameError`.
- **Fix**: Uncomment the imports or switch to the `SGDClassifier`/`HashingVectorizer` that are actually imported.

### M7. `check.py` — `retrain()` uses fragile `os.rename` without error handling
- **File**: `moderation/logic/check.py:269-270` — Renames `model.pkl` and `vectorizer.pkl`. If they don't exist, it crashes. Also uses relative paths that depend on CWD.

### M8. `check.py` — `scoring()` type mismatch
- **File**: `moderation/logic/check.py:111` — calls `scoring(word, score)` where `score` is a string (from CSV reader), but `int(scoring(word, score))` expects the function to return an int. The function `scoring(text: str, score: int) -> int` (line 281) just returns `score` as-is — but `score` was passed as a string. Works by accident (`int("5")` is valid) but is fragile.

### M9. `recommend.py` — `score()` references undefined `userLocation`
- **File**: `backend/recommendation_system/src/recommend.py:49-53` — `userLocation` is never defined in the function scope → `NameError` at runtime.

### M10. `generate.py` — top-level side effect: generates 100 events on import
- **File**: `backend/recommendation_system/generator/generate.py:348-349` — `for _ in range(100): generate_events()` runs at **import time**, appending to `generator/data.json` every time any module imports `generate.py` (which `logic.py` does on line 5).

### M11. Frontend `useEffect` missing dependency warnings
- **Files**: `frontend/src/app/events/page.tsx:36-38`, `frontend/src/app/events/[id]/page.tsx:39-41`, `frontend/src/app/dashboard/page.tsx:57-60`, `frontend/src/app/dashboard/org/page.tsx:63-66`
- `useEffect` calls functions defined outside the effect but doesn't list them in the dependency array. React will warn about missing deps, and stale closures can occur.

### M12. Frontend admin page mixes Supabase + backend API
- **File**: `frontend/src/app/admin/page.tsx`
- Admin login calls the **NestJS backend** (`/api/v1/admin/login`), but organization management calls **Supabase** directly. If the databases are different (see M1), the admin approves orgs in Supabase that the backend doesn't know about.

### M13. `Providers.tsx` — `QueryClient` created at module scope
- **File**: `frontend/src/providers/Providers.tsx:9` — `const queryClient = new QueryClient()` at module scope means it's shared across all requests in SSR, potentially leaking data between users.
- **Fix**: Create inside the component or use `useState`.

---

## LOW — Code quality, dead code, minor issues

### L1. Notifications service/controller are empty stubs
- **Files**: `backend/src/notifications/notifications.service.ts`, `backend/src/notifications/notifications.controller.ts`
- Registered in `AppModule` but have zero endpoints. The seed creates notifications, but there's no way to read them.

### L2. `chat.controller.ts` is an empty file
- **File**: `backend/src/chat/chat.controller.ts` — 1 empty line. There's no REST endpoint to fetch chat history even though `ChatService.getHistory()` exists.

### L3. Duplicate enum definitions in DTOs
- **Files**: `backend/src/events/dto/create-event.dto.ts:13-21`, `backend/src/events/dto/update-event.dto.ts:12-21`
- `EventType` and `LocationType` enums are re-declared locally in each DTO instead of importing from Prisma's generated types.

### L4. `@IsUrl()` imported but unused
- **File**: `backend/src/users/dto/update-profile.dto.ts:1` — `IsUrl` is imported but never used as a decorator.

### L5. `docker-compose.yml` frontend lacks Supabase env vars
- **File**: `docker-compose.yml` — the `frontend` service doesn't pass `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` as environment variables. The Supabase client will crash at runtime with undefined URLs.

### L6. `entrypoint.sh` runs `start:dev` in production container
- **File**: `backend/entrypoint.sh:13` — `exec npm run start:dev` uses watch mode with hot reload in a Docker container meant for production.

### L7. `helmet` CSP disabled
- **File**: `backend/src/main.ts` — `contentSecurityPolicy: false`. Fine for dev, but should be enabled for production.

### L8. Seed file logs passwords in plain text
- **File**: `backend/prisma/seed.ts:43,60,86` — Prints `(password: Admin@1234)` to stdout.

### L9. `app.py` imports `re` inside a function body
- **File**: `moderation/app.py:45` — `import re` is inside the `moderate()` function. Should be at module level.

### L10. `generate.py` string-based ID generation can produce duplicates
- **File**: `backend/recommendation_system/generator/generate.py:318` — `random.sample(string, 14)` from a 70-char alphabet. With 100 events this is unlikely to collide, but there's no uniqueness guarantee.

---

## Summary Table

| Severity | Count | Key Theme |
|----------|-------|-----------|
| **CRITICAL** | 7 | Services cannot start (bad deps, wrong CMD, missing modules) |
| **HIGH** | 9 | Missing auth guards, unprotected endpoints, plain-text passwords |
| **MEDIUM** | 13 | Schema mismatch, logic errors, runtime crashes in Python code |
| **LOW** | 10 | Dead code, code quality, minor config issues |
| **Total** | **39** | |

---

## Top Priority Fixes (recommended order)

1. **Fix Python `requirements.txt`** in both services so Docker builds succeed (C3, C4)
2. **Add auth guards** to events and bookings controllers (H4, H5)
3. **Remove/fix `moderation/main.py`** conflicting entry point (C1, C2)
4. **Fix recommendation Dockerfile CMD** to actually start Django (C6)
5. **Resolve backend ↔ frontend database mismatch** — architectural decision needed (M1)
6. **Protect admin endpoints** and issue JWT tokens on admin login (H1)
7. **Sanitize upload filename** to prevent path traversal (H8)
8. **Fix hardcoded data path** in moderation `check.py` (C5)

---

_This report was generated by manual source-code review of all files in the repository._
