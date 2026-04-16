import hashlib
import re
from typing import Dict, Iterable, Set

TOKEN_CLEAN_RE = re.compile(r"[^a-z0-9&\s]+")
SPACE_RE = re.compile(r"\s+")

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
    },
    "science": {"science", "research", "biotech", "innovation", "stem"},
    "business": {
        "startup",
        "entrepreneurship",
        "finance",
        "marketing",
        "leadership",
        "sales",
        "strategy",
        "networking",
    },
    "health": {
        "health",
        "wellness",
        "fitness",
        "nutrition",
        "mental",
        "meditation",
        "mindfulness",
    },
    "travel": {"travel", "adventure", "tour", "backpacking", "aviation"},
    "food": {"food", "drink", "cooking", "baking", "bbq", "wine", "coffee"},
    "gaming": {"gaming", "games", "esports", "competition"},
    "education": {
        "education",
        "learning",
        "workshop",
        "seminar",
        "lecture",
        "training",
    },
    "fashion": {"fashion", "design", "style", "runway"},
}

WEIGHT_SEGMENT = 5.0
WEIGHT_LIKED = 12.0
WEIGHT_ATTENDED = 14.0
WEIGHT_SAVED = 8.0
WEIGHT_VIEWED = 0.9
WEIGHT_VIEW_DURATION = 0.8
WEIGHT_DISLIKED = 16.0
WEIGHT_DISMISSED = 12.0
MIN_RELEVANCE_SCORE = 0.05


def normalize_text(value: str) -> str:
    if not value:
        return ""
    cleaned = TOKEN_CLEAN_RE.sub(" ", value.lower())
    return SPACE_RE.sub(" ", cleaned).strip()


def tokenize(value: str) -> Set[str]:
    normalized = normalize_text(value)
    if not normalized:
        return set()
    return {part for part in normalized.split(" ") if len(part) >= 2}


def safe_int(value) -> int:
    try:
        return int(value or 0)
    except (TypeError, ValueError):
        return 0


def add_weight(weights: Dict[str, float], tokens: Iterable[str], amount: float) -> None:
    if amount == 0:
        return
    for token in tokens:
        weights[token] = weights.get(token, 0.0) + amount


def expand_segment_tokens(segment: str) -> Set[str]:
    normalized_segment = normalize_text(segment)
    if not normalized_segment:
        return set()

    tokens = tokenize(normalized_segment)
    expanded = set(tokens)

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


def extract_event_tokens(event: dict) -> Set[str]:
    tokens = set()

    for field in ("title", "description", "type", "locationType", "location", "genre"):
        value = event.get(field)
        if isinstance(value, str):
            tokens.update(tokenize(value))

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


def build_user_profile(user_segments: list, user_interactions: list, events_data: list):
    event_tokens_by_id: Dict[str, Set[str]] = {}
    for event in events_data:
        event_id = str(event.get("id") or "").strip()
        if not event_id:
            continue
        event_tokens_by_id[event_id] = extract_event_tokens(event)

    positive_weights: Dict[str, float] = {}
    negative_weights: Dict[str, float] = {}
    event_feedback: Dict[str, dict] = {}

    for segment in user_segments or []:
        if not isinstance(segment, str):
            continue
        segment_tokens = expand_segment_tokens(segment)
        add_weight(positive_weights, segment_tokens, WEIGHT_SEGMENT)

    for interaction in user_interactions or []:
        if not isinstance(interaction, dict):
            continue

        event_id = str(interaction.get("eventId") or "").strip()
        if not event_id:
            continue

        event_tokens = event_tokens_by_id.get(event_id, set())

        is_liked = bool(interaction.get("isLiked"))
        is_disliked = bool(interaction.get("isDisliked"))
        is_saved = bool(interaction.get("isSaved"))
        is_dismissed = bool(interaction.get("isDismissed"))
        is_attended = bool(interaction.get("isAttended"))
        view_count = max(0, safe_int(interaction.get("viewCount")))
        view_duration_seconds = max(0, safe_int(interaction.get("viewDurationSeconds")))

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

        event_feedback[event_id] = {
            "isLiked": is_liked,
            "isDisliked": is_disliked,
            "isSaved": is_saved,
            "isDismissed": is_dismissed,
            "isAttended": is_attended,
            "viewCount": view_count,
        }

    return {
        "positive": positive_weights,
        "negative": negative_weights,
        "feedback": event_feedback,
        "eventTokens": event_tokens_by_id,
    }


def stable_jitter(user_id: str, event_id: str) -> float:
    digest = hashlib.sha256(f"{user_id}:{event_id}".encode("utf-8")).digest()
    value = int.from_bytes(digest[:4], "big") / 4294967295.0
    return value * 0.0005


def score_event(event_id: str, event_tokens: Set[str], profile: dict, user_id: str) -> float:
    positive = profile["positive"]
    negative = profile["negative"]
    feedback = profile["feedback"].get(event_id)

    if event_tokens:
        positive_score = sum(positive.get(token, 0.0) for token in event_tokens)
        negative_score = sum(negative.get(token, 0.0) for token in event_tokens)
        score = positive_score - (negative_score * 1.2)
        score = score / max(1.0, len(event_tokens) ** 0.35)
    else:
        score = 0.0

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

    if not profile["positive"] and not profile["negative"]:
        score += len(event_tokens) * 0.01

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
    if not events_data:
        return {}

    profile = build_user_profile(user_segments, user_interactions, events_data)
    has_personalization_signal = bool(profile["positive"] or profile["negative"])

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

    if not events_scores:
        return {}

    sorted_items = sorted(
        events_scores.items(),
        key=lambda item: (item[1], item[0]),
        reverse=True,
    )
    return dict(sorted_items[: max(1, limit)])