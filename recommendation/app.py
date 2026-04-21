import os
import psycopg2
from urllib.parse import parse_qsl, quote, urlencode, urlsplit, urlunsplit
from psycopg2.extras import RealDictCursor
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from prometheus_fastapi_instrumentator import Instrumentator
from src.logic import recommend

# Main FastAPI application serving recommendation endpoints.
app = FastAPI(title="Event Recommendation Service")

# Allow cross-origin requests so frontend clients can call this API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Expose Prometheus metrics (health endpoint is excluded).
Instrumentator(
    should_group_status_codes=True,
    should_group_untemplated=True,
    excluded_handlers=["/api/health"],
    env_var_name="ENABLE_METRICS",
).instrument(app).expose(app, endpoint="/metrics", include_in_schema=False)

# Shared database URL read from environment.
DATABASE_URL = os.environ.get("DATABASE_URL")


def normalize_database_url_for_psycopg2(database_url: str) -> str:
    """Adapt Prisma-style DATABASE_URL query params for psycopg2."""
    # Parse URL pieces so we can safely rewrite query parameters.
    parsed = urlsplit(database_url)
    query_pairs = parse_qsl(parsed.query, keep_blank_values=True)

    schema = None
    options = None
    filtered_pairs = []

    # Keep all params except schema/options, which are merged for libpq usage.
    for key, value in query_pairs:
        key_lower = key.lower()
        if key_lower == "schema" and value and schema is None:
            schema = value
            continue
        if key_lower == "options":
            options = value
            continue
        filtered_pairs.append((key, value))

    # Translate schema into "options=-c search_path=..." for psycopg2.
    if schema:
        search_path_option = f"-c search_path={schema}"
        options = f"{options} {search_path_option}" if options else search_path_option

    # Re-add options if any were provided or synthesized.
    if options:
        filtered_pairs.append(("options", options))

    # libpq does not treat '+' as a space in options; force '%20' encoding.
    normalized_query = urlencode(filtered_pairs, doseq=True, quote_via=quote)
    return urlunsplit((parsed.scheme, parsed.netloc, parsed.path, normalized_query, parsed.fragment))


# Create one DB connection configured for dict-like rows.
def get_db_connection():
    if not DATABASE_URL:
        # Fail fast when DB is not configured.
        raise ValueError("DATABASE_URL environment variable is not set")
    normalized_database_url = normalize_database_url_for_psycopg2(DATABASE_URL)
    return psycopg2.connect(normalized_database_url, cursor_factory=RealDictCursor)


# Lightweight liveness endpoint.
@app.get("/api/health")
def health_check():
    return {"status": "ok"}


# Simple service info endpoint.
@app.get("/api/bootstrap")
def bootstrap():
    return {"status": "ok", "message": "Using lightweight FastAPI"}


# Main endpoint: gather user/event data, score events, and return ranked results.
@app.get("/api/recommendations/{user_id}")
def get_recommendations(user_id: str):
    # Step 0: open database connection.
    try:
        conn = get_db_connection()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database connection failed: {e}")

    try:
        with conn.cursor() as cursor:
            # Step 1: load user preference segments.
            cursor.execute("SELECT preferred_segments FROM user_recommendation_profiles WHERE user_id = %s", (user_id,))
            prof = cursor.fetchone()
            user_segments = prof["preferred_segments"] if prof and prof.get("preferred_segments") else []

            # Step 2: load tracked user interactions per event.
            cursor.execute("""
                SELECT event_id as "eventId", 
                       is_liked as "isLiked", 
                       is_disliked as "isDisliked", 
                       is_saved as "isSaved",
                       is_dismissed as "isDismissed",
                       view_count as "viewCount",
                       view_duration_seconds as "viewDurationSeconds"
                FROM user_event_interactions 
                WHERE user_id = %s
            """, (user_id,))
            interactions = cursor.fetchall()

            # Step 2b: load attended events from confirmed bookings.
            cursor.execute("""
                SELECT event_id as "eventId"
                FROM bookings
                WHERE user_id = %s AND status = 'CONFIRMED'
            """, (user_id,))
            bookings = cursor.fetchall()

            attended_set = {b["eventId"] for b in bookings}

            # Merge attendance info into interaction rows.
            interactions_list = []
            for row in interactions:
                event_id = row["eventId"]
                interaction_dict = dict(row)
                interaction_dict["isAttended"] = event_id in attended_set
                interactions_list.append(interaction_dict)

            # Add synthetic interaction rows for attended-only events.
            interaction_event_ids = {i["eventId"] for i in interactions_list}
            for event_id in attended_set:
                if event_id not in interaction_event_ids:
                    interactions_list.append({
                        "eventId": event_id,
                        "isLiked": False,
                        "isDisliked": False,
                        "isSaved": False,
                        "isDismissed": False,
                        "viewCount": 0,
                        "viewDurationSeconds": 0,
                        "isAttended": True
                    })

            # Step 3: load all published events to score.
            cursor.execute("""
                SELECT e.id, e.title, e.description, e.type, e.start_time as "startTime", e.end_time as "endTime",
                       e.location_type as "locationType", e.location, e.image_url as "imageUrl", e.status, e.capacity,
                       e.remaining_capacity as "remainingCapacity", e.organizer_id as "organizerId", e.created_at as "createdAt", e.updated_at as "updatedAt"
                FROM events e
                WHERE e.status = 'PUBLISHED'
            """)
            events_raw = cursor.fetchall()

            # Build organizer lookup to enrich each event payload.
            cursor.execute("""
                SELECT u.id, u.first_name as "firstName", u.last_name as "lastName", p.id as "orgId"
                FROM users u
                LEFT JOIN organization_profiles p ON p.user_id = u.id
            """)
            users_raw = cursor.fetchall()
            organizer_map = {
                u["id"]: {
                    "id": u["id"],
                    "firstName": u["firstName"],
                    "lastName": u["lastName"],
                    "organizationProfile": {"id": u["orgId"]} if u["orgId"] else None
                } for u in users_raw
            }

            # Load event tags once, then group them by event id.
            cursor.execute("""
                SELECT id, event_id, tag FROM event_tags
            """)
            tags_raw = cursor.fetchall()

            tags_by_event = {}
            for t in tags_raw:
                eid = t["event_id"]
                if eid not in tags_by_event:
                    tags_by_event[eid] = []
                tags_by_event[eid].append({"id": t["id"], "eventId": eid, "tag": t["tag"]})

            # Build final event objects expected by the scoring logic.
            events_data = []
            for e in events_raw:
                event_dict = dict(e)
                eid = event_dict["id"]
                event_tags = tags_by_event.get(eid, [])
                event_dict["tags"] = event_tags
                event_dict["organizer"] = organizer_map.get(event_dict["organizerId"], None)

                # Keep backward compatibility: map first tag into legacy "genre".
                event_dict["genre"] = event_tags[0]["tag"] if event_tags else None
                events_data.append(event_dict)

            # Step 4: score and rank events with the recommendation engine.
        scored_events = recommend(
            user_segments,
            interactions_list,
            events_data,
            user_id=user_id,
        )

        # Step 5: collect top events and keep score order in the response.
        top_event_ids = list(scored_events.keys())
        recommended_events = [e for e in events_data if str(e["id"]) in top_event_ids]

        # Sort explicitly by computed score for deterministic output.
        recommended_events.sort(key=lambda x: scored_events.get(str(x["id"]), 0), reverse=True)

        # Convert datetime-like values to ISO strings for JSON serialization.
        for e in recommended_events:
            for k, v in e.items():
                if hasattr(v, "isoformat"):
                    e[k] = v.isoformat()

        return {"data": recommended_events, "preferredSegments": user_segments}

    except Exception as e:
        # Log server-side traceback and return safe HTTP 500 error payload.
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # Always release DB connection.
        conn.close()

