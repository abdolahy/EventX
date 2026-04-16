import json

# Try to import from generator, fall back to defaults if not available
try:
    from generator.generate import types, category, sub_category
except ImportError:
    # Default event types and categories when generator is not available
    types = {
        "conference": "Conference",
        "seminar": "Seminar",
        "workshop": "Workshop",
        "meetup": "Meetup",
        "webinar": "Webinar",
        "hackathon": "Hackathon",
        "networking": "Networking",
        "concert": "Concert",
        "exhibition": "Exhibition",
        "festival": "Festival",
    }
    category = {
        "technology": "Technology",
        "business": "Business",
        "arts": "Arts & Culture",
        "sports": "Sports & Fitness",
        "music": "Music",
        "food": "Food & Drink",
        "education": "Education",
        "health": "Health & Wellness",
        "community": "Community",
        "entertainment": "Entertainment",
    }
    sub_category = {
        "technology": ["AI", "Machine Learning", "Web Development", "Mobile", "Cloud", "DevOps", "Cybersecurity", "Data Science", "Blockchain"],
        "business": ["Startups", "Marketing", "Finance", "Leadership", "Entrepreneurship", "Sales", "HR", "Strategy"],
        "arts": ["Photography", "Painting", "Sculpture", "Film", "Theater", "Dance", "Design", "Fashion"],
        "sports": ["Running", "Yoga", "CrossFit", "Swimming", "Cycling", "Basketball", "Football", "Tennis"],
        "music": ["Rock", "Jazz", "Classical", "Electronic", "Hip Hop", "Pop", "Indie", "Folk"],
        "food": ["Cooking", "Wine Tasting", "Baking", "Vegan", "BBQ", "Coffee", "Cocktails"],
        "education": ["Languages", "Science", "History", "Literature", "Philosophy", "Mathematics"],
        "health": ["Mental Health", "Nutrition", "Meditation", "Fitness", "Wellness"],
        "community": ["Volunteering", "Social Impact", "Environment", "Charity"],
        "entertainment": ["Gaming", "Comedy", "Magic", "Trivia", "Escape Rooms"],
    }

# Interaction weights for recommendation scoring
WEIGHT_LIKED = 3
WEIGHT_ATTENDED = 4
WEIGHT_VIEWED = 1
WEIGHT_DISLIKED = -3
WEIGHT_EXPLICIT_PREFERENCE = 5
WEIGHT_DISLIKED_GENRE = -5

def normalize_word(item: str) -> str:
    res = ''.join([i for i in item if i.isalpha() or i.isspace() or i == '&'])
    return res.lower()

def getEventVocabulary(events_data: list) -> dict:
    seen = []

    # 1. Collect genres from the events
    for event in events_data:
        genre = event.get("genre")
        if genre and genre not in seen:
            seen.append(genre)

    # 2. Add event type values (Conference, Seminar, etc.)
    for value in types.values():
        if value not in seen:
            seen.append(value)

    # 3. Add sub-category values
    for subcats in sub_category.values():
        for item in subcats:
            norm = normalize_word(item)
            if norm not in seen:
                seen.append(norm)

    # Build indexed vocabulary dict
    vocabulary = {}
    for index, genre in enumerate(seen):
        vocabulary[genre] = index

    return vocabulary


def buildUserProfile(user_segments: list, user_interactions: list, events_data: list) -> dict:
    '''
    Build the user profile based on database records.
    user_segments: list of strings (genres/segments)
    user_interactions: list of dicts {"eventId": "...", "isLiked": bool, "isDisliked": bool, "isAttended": bool, "viewCount": int}
    events_data: list of dicts {"id": "...", "genre": "..."}
    '''
    profile = {}
    
    # 1. Add explicit segments
    for seg in user_segments:
        profile[seg] = profile.get(seg, 0) + WEIGHT_EXPLICIT_PREFERENCE
        
    # Build a map of event_id -> event for fast lookup
    event_by_id = {str(event.get("id")): event for event in events_data if event.get("id")}
    
    # 2. Process interactions
    for interaction in user_interactions:
        event_id = str(interaction.get("eventId"))
        event = event_by_id.get(event_id)
        if not event:
            continue
            
        genre = event.get("genre")
        if not genre:
            continue
            
        if interaction.get("isLiked"):
            profile[genre] = profile.get(genre, 0) + WEIGHT_LIKED
            
        if interaction.get("isDisliked"):
            profile[genre] = profile.get(genre, 0) + WEIGHT_DISLIKED
            
        if interaction.get("isAttended"):
            profile[genre] = profile.get(genre, 0) + WEIGHT_ATTENDED
            
        if interaction.get("viewCount", 0) > 0:
            profile[genre] = profile.get(genre, 0) + WEIGHT_VIEWED

    return profile


def l2_normalize(vector: list) -> list:
    magnitude = sum(x ** 2 for x in vector) ** 0.5
    if magnitude == 0:
        return vector
    return [x / magnitude for x in vector]


def buildVectors(user_segments, user_interactions, events_data, vocabulary):
    userProfile = buildUserProfile(user_segments, user_interactions, events_data)
    vectorList = [max(0, userProfile.get(key, 0)) for key in vocabulary]
    normalized = l2_normalize(vectorList)
    return normalized


def scoreEvent(event, user_vector, vocabulary):
    score = 0
    for tag in [event.get("genre"), event.get("segment")]:
        if tag and tag in vocabulary:
            score += user_vector[vocabulary[tag]]
    return score


def recommend(user_segments, user_interactions, events_data):
    """Return the top-20 event IDs with their scores."""
    if not events_data:
        return {}

    vocabulary = getEventVocabulary(events_data)
    userVector = buildVectors(user_segments, user_interactions, events_data, vocabulary)

    events_scores = {}
    for event in events_data:
        score = scoreEvent(event, userVector, vocabulary)
        events_scores[str(event.get("id"))] = score

    sorted_items = sorted(events_scores.items(), key=lambda x: x[1], reverse=True)
    return dict(sorted_items[:20])