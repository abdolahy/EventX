"""
Generate minimal seed data for the recommendation service.

Creates `data/users.json` and `www/data3.json` with sample events
and users so the service can start without external data sources.
"""

import json
import random
import os
from pathlib import Path
from datetime import date, timedelta

BASE_DIR = Path(__file__).resolve().parent

# Import event categories from the generator module
from generator.generate import category, sub_category, placeholder_images, cc


def random_local_date(start_year=2026, end_year=2028):
    start_date = date(start_year, 1, 1)
    end_date = date(end_year, 12, 31)
    day_offset = random.randint(0, (end_date - start_date).days)
    return (start_date + timedelta(days=day_offset)).isoformat()


def generate_seed_events(count=200):
    """Generate a list of sample events in the expected JSON format."""
    events = []
    for i in range(count):
        segment = random.choice(list(category.values()))
        genre = random.choice(sub_category.get(segment, ["General"]))
        event = {
            "id": f"evt-{i+1:04d}",
            "name": f"{genre} {segment} Event #{i+1}",
            "url": f"https://example.com/events/evt-{i+1:04d}",
            "description": f"A {genre.lower()} event in the {segment.lower()} category.",
            "localDate": random_local_date(),
            "countryCode": random.choice(cc),
            "segment": segment,
            "genre": genre,
            "status": "onsale",
            "imageUrl": random.choice(placeholder_images),
        }
        events.append(event)
    return events


def generate_seed_users():
    """Generate sample users with preferences and history."""
    segments = list(category.values())
    users = []
    for i in range(5):
        user_segments = random.sample(segments, k=min(3, len(segments)))
        user = {
            "id": f"user-{i+1:03d}",
            "username": f"user{i+1}",
            "name": f"User {i+1}",
            "password": "password",
            "countryCode": random.choice(cc),
            "city": "Sample City",
            "preferences": {
                "segments": user_segments,
            },
            "history": {
                "viewedEventIds": {},
                "likedEventIds": [],
                "savedEventIds": [],
                "dismissedEventIds": [],
                "dislikedEventIds": [],
                "attendedEventIds": [],
            },
            "recommendedEventIds": [],
            "nextRecommendation": None,
        }
        users.append(user)
    return users


def seed():
    """Write seed data files if they don't already exist."""
    data_dir = BASE_DIR / "data"
    www_dir = BASE_DIR / "www"
    data_dir.mkdir(exist_ok=True)
    www_dir.mkdir(exist_ok=True)

    # Seed events
    events_www = www_dir / "data3.json"
    events_data = data_dir / "data3.json"
    if not events_www.exists():
        events = generate_seed_events()
        payload = {
            "meta": {"version": 1, "count": len(events)},
            "events": events,
        }
        events_www.write_text(json.dumps(payload, indent=2))
        events_data.write_text(json.dumps(payload, indent=2))
        print(f"Seeded {len(events)} events")
    else:
        print("Events data already exists, skipping")

    # Seed users
    users_path = data_dir / "users.json"
    if not users_path.exists():
        users = generate_seed_users()
        payload = {
            "meta": {"version": 1, "count": len(users)},
            "users": users,
        }
        users_path.write_text(json.dumps(payload, indent=2))
        print(f"Seeded {len(users)} users")
    else:
        print("Users data already exists, skipping")


if __name__ == "__main__":
    seed()
