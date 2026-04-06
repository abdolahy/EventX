# Recommendation API Notes

This document describes the recommendation subsystem API exposed by the Django service in `backend/recommendation_system`.

## Base URL

When running locally:

- `http://localhost:8000`

## Endpoints

- `GET /api/bootstrap`
  - returns initial user/session bootstrap payload used by the recommendation UI flow.

- `POST /api/login`
  - authenticates recommendation-system user context.

- `POST /api/logout`
  - clears session/auth context.

- `POST /api/events/<event_id>/action`
  - records interaction feedback for an event (view/like/dislike/attend style signals).

- `POST /api/user/preferences`
  - updates explicit user preferences that influence ranking.

- `GET /api/recommendations`
  - returns recommended events list for current user context.

- `GET /data.json`
  - returns raw/static data snapshot used by the service.

## Integration Status

- This service is currently standalone.
- Main backend does not yet proxy these endpoints.
- Docker compose at repository root does not currently start this service by default.
