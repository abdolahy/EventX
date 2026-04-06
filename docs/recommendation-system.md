# Recommendation System Documentation

## Location

`backend/recommendation_system`

## Current State

- Separate Django service.
- Not currently wired through `docker-compose.yml` root stack.
- Exposes recommendation-oriented API routes in its own Django app (`recommendation/urls.py`).

## Entrypoint

- `main.py` (Django management entrypoint).

Typical run command:

```bash
cd backend/recommendation_system
python main.py runserver 0.0.0.0:8000
```

## Notable Endpoints (Django service)

- `GET /api/bootstrap`
- `POST /api/login`
- `POST /api/logout`
- `POST /api/events/<event_id>/action`
- `POST /api/user/preferences`
- `GET /api/recommendations`
- `GET /data.json`

## Caveats

- Dependency versions in `requirements.txt` should be reviewed before production use.
- Integration with the main NestJS backend is not complete.
- This subsystem can evolve independently, but production architecture should define whether it remains standalone or becomes an internal service consumed by the backend.
