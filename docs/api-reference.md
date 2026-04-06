# API Reference (Backend)

Base URL: `http://localhost:4000/api/v1`

Swagger UI: `http://localhost:4000/api/docs`

## Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `GET /auth/me`

## Users

- `GET /users/interests`
- `GET /users/me`
- `PATCH /users/me`
- `PATCH /users/me/interests`
- `GET /users/:id`
- `GET /users` (admin)
- `PATCH /users/:id/ban` (admin)
- `PATCH /users/:id/unban` (admin)
- `PATCH /users/:id/make-organizer` (admin)
- `PATCH /users/:id/remove-organizer` (admin)

## Organizations

- `GET /organizations`
- `GET /organizations/me`
- `PATCH /organizations/me`
- `GET /organizations/pending` (admin)
- `PATCH /organizations/:id/review` (admin)

## Events

- `POST /events`
- `GET /events`
- `GET /events/all` (debug)
- `GET /events/organizer/:organizerId`
- `GET /events/:id`
- `PATCH /events/:id/publish`
- `PATCH /events/:id/cancel`
- `PATCH /events/:id`
- `DELETE /events/:id`

## Bookings

- `POST /bookings/events/:eventId`
- `GET /bookings/events/:eventId`
- `GET /bookings/user/:userId`
- `GET /bookings/:id`
- `PATCH /bookings/:id/confirm`
- `PATCH /bookings/:id/cancel`

## Comments

- `POST /comments`
- `GET /events/:eventId/comments`
- `PATCH /comments/:id`
- `DELETE /comments/:id`
- `POST /comments/:id/vote`

## Messages

- `POST /messages`
- `GET /messages/conversation`
- `GET /messages/inbox/:userId`

## Reports

- `POST /reports/comments/:commentId`
- `POST /reports/messages/:messageId`
- `POST /reports/users/:userId`

## Notifications

- `GET /notifications`
- `GET /notifications/unread-count`
- `PATCH /notifications/read-all`
- `PATCH /notifications/:id/read`

## Uploads

- `POST /uploads`
- `DELETE /uploads/:filename`

## Admin

- `POST /admin/login`
- `GET /admin/list`
- `POST /admin/verify`

## Notes

- Most endpoints are validated with DTOs and UUID parsing pipes.
- Some endpoints rely on explicit `userId` query/body parameters instead of deriving from JWT context.
- Event chat is WebSocket-based and not represented by REST endpoints.
