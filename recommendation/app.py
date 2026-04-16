import os
import psycopg2
from urllib.parse import parse_qsl, quote, urlencode, urlsplit, urlunsplit
from psycopg2.extras import RealDictCursor
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from prometheus_fastapi_instrumentator import Instrumentator
from src.logic import recommend

app = FastAPI(title="Event Recommendation Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Prometheus metrics ──────────────────────────────────
Instrumentator(
    should_group_status_codes=True,
    should_group_untemplated=True,
    excluded_handlers=["/api/health"],
    env_var_name="ENABLE_METRICS",
).instrument(app).expose(app, endpoint="/metrics", include_in_schema=False)

DATABASE_URL = os.environ.get("DATABASE_URL")


def normalize_database_url_for_psycopg2(database_url: str) -> str:
    """Adapt Prisma-style DATABASE_URL query params for psycopg2."""
    parsed = urlsplit(database_url)
    query_pairs = parse_qsl(parsed.query, keep_blank_values=True)

    schema = None
    options = None
    filtered_pairs = []

    for key, value in query_pairs:
        key_lower = key.lower()
        if key_lower == "schema" and value and schema is None:
            schema = value
            continue
        if key_lower == "options":
            options = value
            continue
        filtered_pairs.append((key, value))

    if schema:
        search_path_option = f"-c search_path={schema}"
        options = f"{options} {search_path_option}" if options else search_path_option

    if options:
        filtered_pairs.append(("options", options))

    # libpq does not treat '+' as a space in options; force '%20' encoding.
    normalized_query = urlencode(filtered_pairs, doseq=True, quote_via=quote)
    return urlunsplit((parsed.scheme, parsed.netloc, parsed.path, normalized_query, parsed.fragment))

def get_db_connection():
    if not DATABASE_URL:
        # Fallback or error
        raise ValueError("DATABASE_URL environment variable is not set")
    normalized_database_url = normalize_database_url_for_psycopg2(DATABASE_URL)
    return psycopg2.connect(normalized_database_url, cursor_factory=RealDictCursor)

@app.get("/api/health")
def health_check():
    return {"status": "ok"}

@app.get("/api/bootstrap")
def bootstrap():
    return {"status": "ok", "message": "Using lightweight FastAPI"}

@app.get("/api/recommendations/{user_id}")
def get_recommendations(user_id: str):
    try:
        conn = get_db_connection()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database connection failed: {e}")
        
    try:
        with conn.cursor() as cursor:
            # 1. Get user segments
            cursor.execute("SELECT preferred_segments FROM user_recommendation_profiles WHERE user_id = %s", (user_id,))
            prof = cursor.fetchone()
            user_segments = prof["preferred_segments"] if prof and prof.get("preferred_segments") else []

            # 2. Get user interactions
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
            
            # 2b. Get attended events (bookings)
            cursor.execute("""
                SELECT event_id as "eventId"
                FROM bookings
                WHERE user_id = %s AND status = 'CONFIRMED'
            """, (user_id,))
            bookings = cursor.fetchall()
            
            attended_set = {b["eventId"] for b in bookings}
            
            interactions_list = []
            for row in interactions:
                event_id = row["eventId"]
                interaction_dict = dict(row)
                interaction_dict["isAttended"] = event_id in attended_set
                interactions_list.append(interaction_dict)
                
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

            # 3. Get all published events and tags
            cursor.execute("""
                SELECT e.id, e.title, e.description, e.type, e.start_time as "startTime", e.end_time as "endTime",
                       e.location_type as "locationType", e.location, e.image_url as "imageUrl", e.status, e.capacity,
                       e.remaining_capacity as "remainingCapacity", e.organizer_id as "organizerId", e.created_at as "createdAt", e.updated_at as "updatedAt"
                FROM events e
                WHERE e.status = 'PUBLISHED'
            """)
            events_raw = cursor.fetchall()
            
            # Get an organizer lookup to provide basic event data NestJS might expect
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

            # Gather all event tags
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

            # Form events_data
            events_data = []
            for e in events_raw:
                event_dict = dict(e)
                eid = event_dict["id"]
                event_tags = tags_by_event.get(eid, [])
                event_dict["tags"] = event_tags
                event_dict["organizer"] = organizer_map.get(event_dict["organizerId"], None)
                
                # Assign genre from first tag for recommendation engine matching
                # Since tags are just labels, we'll assign 'genre' as the first tag for logic.py backward compat
                event_dict["genre"] = event_tags[0]["tag"] if event_tags else None
                events_data.append(event_dict)

        # 4. Compute recommendations using logic.py
        scored_events = recommend(
            user_segments,
            interactions_list,
            events_data,
            user_id=user_id,
        )

        # 5. Extract top events sorted by score
        top_event_ids = list(scored_events.keys())
        recommended_events = [e for e in events_data if str(e["id"]) in top_event_ids]
        
        # Sort manually because dictionary keys aren't strictly guaranteed order during list comprehension mapping
        recommended_events.sort(key=lambda x: scored_events.get(str(x["id"]), 0), reverse=True)

        # Serialize datetimes for JSON response
        for e in recommended_events:
            for k, v in e.items():
                if hasattr(v, "isoformat"):
                    e[k] = v.isoformat()
            # if 'start_time' and 'end_time' were parsed as dates by realdictcursor, isoformat covers it
            
        return {"data": recommended_events, "preferredSegments": user_segments}

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()

