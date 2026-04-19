# Recommendation System

A Django-based event recommendation service that provides personalized event recommendations to Evento users based on their interests and interaction history.

## Overview

The recommendation system analyzes user preferences and event metadata to suggest relevant campus events. It uses machine learning algorithms to match users with events they are likely to attend.

## Architecture

- **Framework:** Django with Django REST Framework
- **ML Library:** scikit-learn for content-based filtering
- **Data Store:** JSON file-based storage for user profiles
- **Integration:** REST API consumed by the main backend

## How It Works

1. **User Profile Building:** Collects explicit interests (sports, music, tech, etc.) and implicit behavior (bookings, views)
2. **Event Vectorization:** Converts event metadata (tags, type, location) into feature vectors
3. **Similarity Matching:** Uses cosine similarity between user profiles and event vectors
4. **Ranking:** Returns top-N most relevant events for each user

## API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/recommendations/<user_id>` | GET | Get personalized recommendations for a user |
| `/recommendations/<user_id>/interactions` | POST | Record user interaction with an event |

## Running Locally

```bash
cd recommendation
pip install -r requirements.txt
python manage.py runserver
```

Service runs on port 8000 by default.

## Integration

The main NestJS backend calls this service via HTTP to fetch recommendations when users visit their dashboard or the events page.