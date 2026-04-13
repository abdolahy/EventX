# Frontend-Backend Compatibility Check

## ✅ Verified Compatible

### Authentication
- ✅ **Registration**: Correctly sends `firstName`, `lastName`, `username`, `email`, `password`, `isOrganizer`
- ✅ **Login**: Sends `email` and `password`
- ✅ **Token Management**: Uses `accessToken` and `refreshToken`
- ✅ **User Object**: Matches Prisma schema (id, email, username, firstName, lastName, etc.)

### User Fields
```typescript
// Backend (Prisma)
model User {
  id: String
  email: String
  username: String?
  firstName: String
  lastName: String
  avatarUrl: String?
  role: UserRole
  isOrganizer: Boolean
  onboardingCompleted: Boolean
  isBanned: Boolean
  // ...
}

// Frontend (api.ts)
interface BackendUser {
  id: string
  email: string
  username?: string | null
  firstName: string
  lastName: string
  avatarUrl?: string | null
  role?: string
  isOrganizer?: boolean
  onboardingCompleted?: boolean
  isBanned?: boolean
  // ...
}
```
✅ **Status**: Fully compatible

### Organizations
```typescript
// Backend (Prisma)
model OrganizationProfile {
  id: String
  userId: String
  name: String
  description: String?
  approvalStatus: OrganizationApprovalStatus
  reviewedBy: String?
  reviewedAt: DateTime?
  createdAt: DateTime
  updatedAt: DateTime
}

// Frontend (api.ts)
interface OrganizationProfile {
  id: string
  userId: string
  name: string
  description?: string | null
  approvalStatus: string
  reviewedBy?: string | null
  reviewedAt?: string | null
  createdAt: string
}
```
✅ **Status**: Compatible

### Events
```typescript
// Backend (Prisma)
model Event {
  id: String
  title: String
  description: String?
  imageUrl: String?
  location: String?
  event_date: DateTime
  end_date: DateTime?
  event_type: EventType
  max_attendees: Int?
  tags: String[]?
  is_private: Boolean
  organizer_id: String?
  // ...
}

// Frontend (api.ts)
interface BackendEvent {
  id: string
  title: string
  description: string | null
  imageUrl: string | null
  location: string | null
  event_date: string
  end_date: string | null
  event_type: string
  max_attendees: number | null
  tags: string[] | null
  is_private: boolean
  organizer_id: string | null
  // ...
}
```
✅ **Status**: Compatible

### Bookings
```typescript
// Backend (Prisma)
model Booking {
  id: String
  userId: String
  eventId: String
  status: BookingStatus
  createdAt: DateTime
}

// Frontend (api.ts)
interface BackendBooking {
  id: string
  userId: string
  eventId: string
  status: string
  createdAt: string
}
```
✅ **Status**: Compatible

### Comments
```typescript
// Backend (Prisma)
model EventComment {
  id: String
  eventId: String
  userId: String?
  parentId: String?
  content: String
  upvotes: Int
  downvotes: Int
  createdAt: DateTime
  updatedAt: DateTime
}

// Frontend (api.ts)
interface BackendComment {
  id: string
  eventId: string
  userId: string | null
  parentId: string | null
  content: string
  upvotes: number
  downvotes: number
  createdAt: string
  updatedAt: string
}
```
✅ **Status**: Compatible

## 🔧 API Endpoints

### Auth Endpoints
- ✅ `POST /auth/register` - User registration
- ✅ `POST /auth/login` - User login
- ✅ `POST /auth/refresh` - Token refresh
- ✅ `GET /auth/me` - Get current user
- ✅ `POST /auth/logout` - Logout

### Users Endpoints
- ✅ `GET /users/me` - Get current user profile
- ✅ `PATCH /users/me` - Update user profile
- ✅ `POST /users/me/interests` - Set user interests
- ✅ `GET /users/:id` - Get user by ID

### Events Endpoints
- ✅ `GET /events` - List events
- ✅ `GET /events/:id` - Get event details
- ✅ `POST /events` - Create event (organizers only)
- ✅ `PATCH /events/:id` - Update event
- ✅ `DELETE /events/:id` - Delete event

### Organizations Endpoints
- ✅ `GET /organizations` - List approved organizations
- ✅ `GET /organizations/my-memberships` - Get user's memberships
- ✅ `POST /organizations/:id/request-join` - Request to join organization

### Bookings Endpoints
- ✅ `POST /bookings` - Create booking
- ✅ `GET /bookings/my-bookings` - Get user's bookings
- ✅ `DELETE /bookings/:id` - Cancel booking

### Comments Endpoints
- ✅ `GET /comments/event/:eventId` - Get event comments
- ✅ `POST /comments` - Create comment
- ✅ `PATCH /comments/:id` - Update comment
- ✅ `DELETE /comments/:id` - Delete comment
- ✅ `POST /comments/:id/vote` - Vote on comment

### Admin Endpoints
- ✅ `GET /admin/organizations` - List all organizations
- ✅ `PATCH /admin/organizations/:id/review` - Review organization
- ✅ `GET /admin/moderation/users` - Get moderation users
- ✅ `GET /admin/moderation/reports` - Get reports

## 📋 Data Transformation

### Registration Form
The frontend correctly transforms user input:
```typescript
// User input
fullName: "John Doe"

// Transformed to
firstName: "John"
lastName: "Doe"
```

### Organization Registration
```typescript
// Organization input
orgName: "Tech Events"

// Transformed to
firstName: "Tech Events"
lastName: "Organization"
isOrganizer: true
organizationName: "Tech Events"
organizationDescription: "..."
```

## 🔍 Type Safety

All API calls use TypeScript interfaces that match the backend Prisma schema:
- ✅ Proper nullable fields (`string | null`)
- ✅ Optional fields (`field?:`)
- ✅ Correct data types (string, number, boolean)
- ✅ Array types (`string[]`)
- ✅ Date fields as strings (ISO format)

## ⚠️ Important Notes

### Date Handling
- Backend sends dates as ISO strings
- Frontend receives them as strings
- Use `new Date(dateString)` to parse

### Enums
Backend enums are sent as strings to frontend:
- `OrganizationApprovalStatus`: "PENDING" | "APPROVED" | "REJECTED"
- `EventType`: "PUBLIC" | "PRIVATE"
- `BookingStatus`: "PENDING" | "CONFIRMED" | "CANCELLED"

### Optional Fields
Many fields are optional in the backend schema and properly handled as nullable in frontend types.

## ✅ Compatibility Summary

**Overall Status**: ✅ **FULLY COMPATIBLE**

All frontend types match the backend Prisma schema. The API integration layer (`lib/api.ts`) correctly handles:
- Authentication and token management
- Request/response transformation
- Error handling
- Type safety

No breaking changes or incompatibilities detected.

## 🚀 Best Practices

1. **Always use TypeScript interfaces** from `lib/api.ts`
2. **Handle nullable fields** properly with optional chaining (`user?.username`)
3. **Parse dates** when needed: `new Date(event.event_date)`
4. **Check user state** before accessing properties
5. **Use error boundaries** for API failures

## 📝 Maintenance

When updating the backend schema:
1. Update Prisma schema
2. Run `npx prisma generate`
3. Update corresponding TypeScript interfaces in `frontend/src/lib/api.ts`
4. Test API endpoints
5. Update this compatibility document
