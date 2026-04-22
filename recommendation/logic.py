import hashlib
import re
from typing import Dict, Iterable, Set

# Regex helpers used to normalize free-text fields into clean tokens.
TOKEN_CLEAN_RE = re.compile(r"[^a-z0-9&\s]+")
SPACE_RE = re.compile(r"\s+")

# Map broad profile segments to related words used in event text.
SEGMENT_ALIASES: Dict[str, Set[str]] = {
    "technology": {
        "tech",
        "coding",
        "software",
        "developer",
        "ai",
        "machine",
        "learning",
        "data",
        "blockchain",
        "devops",
        "cybersecurity",
        "hackathon",
        "networking",
    },
    "sports": {
        "sport",
        "fitness",
        "football",
        "soccer",
        "basketball",
        "tennis",
        "running",
        "rugby",
        "yoga",
        "cycling",
        "swimming",
    },
    "music": {
        "concert",
        "live",
        "performance",
        "rock",
        "pop",
        "jazz",
        "classical",
        "electronic",
        "reggae",
        "hip",
        "hop",
        "dance",
        "tunes",
    },
    "art": {
        "arts",
        "culture",
        "theatre",
        "theater",
        "dance",
        "design",
        "gallery",
        "painting",
        "photography",
        "opera",
        "sculpture",
    },
    "science": {"science", "research", "biotech", "innovation", "stem", "space", "astronomy", "physics", "chemistry", "biology"},
    "business": {
        "startup",
        "entrepreneurship",
        "finance",
        "marketing",
        "leadership",
        "sales",
        "strategy",
        "networking",
        "investing",
    },
    "health": {
        "health",
        "wellness",
        "fitness",
        "nutrition",
        "mental",
        "meditation",
        "mindfulness",
        "outdoors",
        "hiking",
        "camping",
    },
    "travel": {"travel", "adventure", "tour", "backpacking", "aviation", "cruise", "road trip"},
    "food": {"food", "drink", "cooking", "baking", "bbq", "wine", "coffee", "craft beer"},
    "gaming": {"gaming", "games", "esports", "competition", "streaming", "tournament"},
    "education": {
        "education",
        "learning",
        "workshop",
        "seminar",
        "lecture",
        "training",
    },
    "fashion": {"fashion", "design", "style", "runway", "apparel", "clothing", "accessories"},
}

# Weights used when learning preferences from profile + interaction signals.
WEIGHT_SEGMENT = 5.0
WEIGHT_LIKED = 12.0
WEIGHT_ATTENDED = 14.0
WEIGHT_SAVED = 8.0
WEIGHT_VIEWED = 0.9
WEIGHT_VIEW_DURATION = 0.8
WEIGHT_DISLIKED = 16.0
WEIGHT_DISMISSED = 12.0
MIN_RELEVANCE_SCORE = 0.05

# Lowercase text, remove punctuation noise, and normalize whitespace.
def normalize_text(value: str) -> str:
    if not value:
        return ""
    cleaned = TOKEN_CLEAN_RE.sub(" ", value.lower())
    return SPACE_RE.sub(" ", cleaned).strip()

# Split normalized text into unique tokens and drop 1-char fragments.
def tokenize(value: str) -> Set[str]:
    normalized = normalize_text(value)
    if not normalized:
        return set()
    return {part for part in normalized.split(" ") if len(part) >= 2}

# Parse numbers safely from mixed/nullable payload fields.
def safe_int(value) -> int:
    try:
        return int(value or 0)
    except (TypeError, ValueError):
        return 0

# Add the same amount to each token in a weight dictionary.
def add_weight(weights: Dict[str, float], tokens: Iterable[str], amount: float) -> None:
    if amount == 0:
        return
    for token in tokens:
        weights[token] = weights.get(token, 0.0) + amount

# Expand one segment label into a richer token set for better matching.
def expand_segment_tokens(segment: str) -> Set[str]:
    # Normalize early and guard empty input.
    normalized_segment = normalize_text(segment)
    if not normalized_segment:
        return set()

    # Start with literal words from the segment itself.
    tokens = tokenize(normalized_segment)
    expanded = set(tokens)

    # Merge alias words when the segment and alias are clearly related.
    for alias_key, alias_values in SEGMENT_ALIASES.items():
        alias_tokens = tokenize(alias_key)
        if (
            alias_key == normalized_segment
            or alias_key in normalized_segment
            or normalized_segment in alias_key
            or not tokens.isdisjoint(alias_tokens)
        ):
            expanded.update(alias_values)

    return expanded

# Build one token set from all searchable event text fields.
def extract_event_tokens(event: dict) -> Set[str]:
    tokens = set()

    # Pull tokens from core scalar fields.
    for field in ("title", "description", "type", "locationType", "location", "genre"):
        value = event.get(field)
        if isinstance(value, str):
            tokens.update(tokenize(value))

    # Pull tokens from tags (supports both raw strings and {tag: ...} objects).
    tags = event.get("tags")
    if isinstance(tags, list):
        for tag_entry in tags:
            if isinstance(tag_entry, dict):
                tag_value = tag_entry.get("tag")
            else:
                tag_value = tag_entry
            if isinstance(tag_value, str):
                tokens.update(tokenize(tag_value))

    return tokens

# Build token-level preference profiles from declared interests and past behavior.
def build_user_profile(user_segments: list, user_interactions: list, events_data: list):
    # Pre-index event tokens once so interaction processing is fast.
    event_tokens_by_id: Dict[str, Set[str]] = {}
    for event in events_data:
        event_id = str(event.get("id") or "").strip()
        if not event_id:
            continue
        event_tokens_by_id[event_id] = extract_event_tokens(event)

    # Accumulators for positive signals, negative signals, and raw event feedback.
    positive_weights: Dict[str, float] = {}
    negative_weights: Dict[str, float] = {}
    event_feedback: Dict[str, dict] = {}

    # Seed positive preferences from user segments (cold-start baseline).
    for segment in user_segments or []:
        if not isinstance(segment, str):
            continue
        segment_tokens = expand_segment_tokens(segment)
        add_weight(positive_weights, segment_tokens, WEIGHT_SEGMENT)

    # Learn from historical interactions event by event.
    for interaction in user_interactions or []:
        if not isinstance(interaction, dict):
            continue

        event_id = str(interaction.get("eventId") or "").strip()
        if not event_id:
            continue

        event_tokens = event_tokens_by_id.get(event_id, set())

    # Normalize interaction flags and numeric fields.
        is_liked = bool(interaction.get("isLiked"))
        is_disliked = bool(interaction.get("isDisliked"))
        is_saved = bool(interaction.get("isSaved"))
        is_dismissed = bool(interaction.get("isDismissed"))
        is_attended = bool(interaction.get("isAttended"))
        view_count = max(0, safe_int(interaction.get("viewCount")))
        view_duration_seconds = max(0, safe_int(interaction.get("viewDurationSeconds")))

        # Apply profile updates to tokens from the interacted event.
        if event_tokens:
            if is_liked:
                add_weight(positive_weights, event_tokens, WEIGHT_LIKED)
            if is_attended:
                add_weight(positive_weights, event_tokens, WEIGHT_ATTENDED)
            if is_saved:
                add_weight(positive_weights, event_tokens, WEIGHT_SAVED)
            if view_count > 0:
                add_weight(positive_weights, event_tokens, min(5, view_count) * WEIGHT_VIEWED)
            if view_duration_seconds > 0:
                duration_points = min(5.0, (view_duration_seconds / 60.0) * WEIGHT_VIEW_DURATION)
                add_weight(positive_weights, event_tokens, duration_points)
            if is_disliked:
                add_weight(negative_weights, event_tokens, WEIGHT_DISLIKED)
            if is_dismissed:
                add_weight(negative_weights, event_tokens, WEIGHT_DISMISSED)

        # Keep raw per-event feedback for direct score adjustments later.
        event_feedback[event_id] = {
            "isLiked": is_liked,
            "isDisliked": is_disliked,
            "isSaved": is_saved,
            "isDismissed": is_dismissed,
            "isAttended": is_attended,
            "viewCount": view_count,
        }

    # Final profile consumed by score_event() and recommend().
    return {
        "positive": positive_weights,
        "negative": negative_weights,
        "feedback": event_feedback,
        "eventTokens": event_tokens_by_id,
    }

# Create a tiny deterministic tie-breaker per user/event pair.
def stable_jitter(user_id: str, event_id: str) -> float:
    digest = hashlib.sha256(f"{user_id}:{event_id}".encode("utf-8")).digest()   
    value = int.from_bytes(digest[:4], "big") / 4294967295.0
    return value * 0.0005

# Score one event from token overlap plus explicit interaction feedback.
def score_event(event_id: str, event_tokens: Set[str], profile: dict, user_id: str) -> float:
    # Read learned profiles and event-specific feedback.
    positive = profile["positive"] # {tech: 12.0, music: 8.0, ...}
    negative = profile["negative"] # {sports: 16.0, ...}
    feedback = profile["feedback"].get(event_id) # {"isLiked": True, "isDisliked": False, ...} or None if no interaction history with this event

    # Base token score: positive match minus stronger negative penalty.
    if event_tokens:
        positive_score = sum(positive.get(token, 0.0) for token in event_tokens)
        negative_score = sum(negative.get(token, 0.0) for token in event_tokens)
        score = positive_score - (negative_score * 1.2)
        score = score / max(1.0, len(event_tokens) ** 0.35)
    else:
        score = 0.0

    # Apply direct feedback overrides for this exact event id.
    if feedback:
        if feedback.get("isDisliked") or feedback.get("isDismissed"):
            score -= 35.0
        if feedback.get("isLiked"):
            score += 7.0
        if feedback.get("isAttended"):
            score += 10.0
        if feedback.get("isSaved"):
            score += 5.0
        score -= min(3.0, feedback.get("viewCount", 0) * 0.2)

    # Small fallback boost when no personalization data exists.
    if not profile["positive"] and not profile["negative"]:
        score += len(event_tokens) * 0.01

    # Keep ordering stable when scores are otherwise tied.
    return score + stable_jitter(user_id, event_id)


def recommend(
    user_segments,
    user_interactions,
    events_data,
    user_id="public",
    limit=20,
    min_score_threshold=MIN_RELEVANCE_SCORE,
):
    """Return top event IDs ordered by personalized score."""
    # No events means no recommendations.
    if not events_data:
        return {}

    # Build user profile once and detect whether personalization exists.
    profile = build_user_profile(user_segments, user_interactions, events_data)
    has_personalization_signal = bool(profile["positive"] or profile["negative"])

    # Score each candidate event.
    events_scores = {}
    for event in events_data:
        event_id = str(event.get("id") or "").strip()
        if not event_id:
            continue
        event_tokens = profile["eventTokens"].get(event_id, set())
        score = score_event(event_id, event_tokens, profile, user_id)

        # When we have explicit profile/interaction signals, drop low-score filler events.
        if has_personalization_signal and score < min_score_threshold:
            continue

        events_scores[event_id] = score

    # If everything was filtered out, return empty output.
    if not events_scores:
        return {}

    # Sort by score descending (event id as deterministic secondary key) and trim.
    sorted_items = sorted(
        events_scores.items(),
        key=lambda item: (item[1], item[0]),
        reverse=True,
    )
    return dict(sorted_items[: max(1, limit)])