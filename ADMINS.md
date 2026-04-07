# UBook Admin Accounts

This document lists all available super admin accounts for the UBook platform.

## Admin Authentication

Admins use a separate authentication system from regular users. Access the admin panel at:
- **URL**: http://localhost:3000/admin
- **Authentication**: Username + Password (set via `SUPER_ADMINS` env variable)

## Current Super Admins

| Username | Password | Status | Notes |
|----------|----------|--------|-------|
| **MrBit** | `password123` | ✅ Active | Primary super admin |
| **Prizmo** | `password123` | ✅ Active | Secondary super admin |

## Admin Capabilities

Super admins can:

1. **View All Organizations**
   - See every organization regardless of status
   - Filter by: PENDING, APPROVED, REJECTED, BANNED

2. **Approve Organizations**
   - Change pending orgs to APPROVED
   - Grants organizer privileges to the user

3. **Reject Organizations**
   - Change pending orgs to REJECTED
   - Denies organizer access

4. **Ban Organizations**
   - Reject the org AND ban the user account
   - Sets `isBanned: true` on user

## API Endpoints

All admin endpoints require the `x-admin-username` header with a valid admin username.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/admin/login` | Authenticate with username + password |
| `GET` | `/api/v1/admin/list` | Get list of admin usernames |
| `POST` | `/api/v1/admin/verify` | Check if a username is an admin |
| `GET` | `/api/v1/admin/organizations` | List all organizations |
| `PATCH` | `/api/v1/admin/organizations/:id/review` | Approve or reject an org |
| `PATCH` | `/api/v1/admin/organizations/:id/ban` | Ban an org + user |

## Environment Configuration

Set admin credentials in your `.env` file:

```env
# Format: username:password (comma-separated for multiple admins)
# Examples: MrBit:password123,Prizmo:password123
SUPER_ADMINS=MrBit:password123,Prizmo:password123
```

**Important**: After changing `SUPER_ADMINS`, you must restart the Docker containers:

```bash
docker compose down
docker compose up -d
```

## Testing Admin Login

```bash
# Check available admins
curl http://localhost:4000/api/v1/admin/list

# Login as admin
curl -X POST http://localhost:4000/api/v1/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username": "MrBit", "password": "password123"}'

# Verify admin status
curl -X POST http://localhost:4000/api/v1/admin/verify \
  -H "Content-Type: application/json" \
  -d '{"username": "MrBit"}'
```

## Troubleshooting

### "Invalid admin credentials" error

1. Check `.env` file has correct `SUPER_ADMINS` format
2. Ensure containers were restarted after `.env` change
3. Verify no extra spaces or quotes in the env variable

### Format Requirements

- ✅ Correct: `SUPER_ADMINS=MrBit:password123,Prizmo:password123`
- ❌ Wrong: `SUPER_ADMINS="MrBit:password123"` (no quotes needed)
- ❌ Wrong: `SUPER_ADMINS=MrBit: password123` (no space after colon)

## Last Updated

- **Updated**: April 7, 2026
- **By**: Development Team
