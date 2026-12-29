"""
Moderation microservice — FastAPI HTTP server.

Exposes a REST API for text content moderation using a trained
scikit-learn LogisticRegression + TF-IDF pipeline.

Endpoints:
  POST /api/moderate   — Classify text as flagged / clean
  POST /api/feedback   — Submit correction feedback for model retraining
  GET  /health         — Liveness probe
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from prometheus_fastapi_instrumentator import Instrumentator

from logic.check import check_text, save_feedback

app = FastAPI(
    title="EventX Moderation Service",
    version="1.0.0",
    description="ML-based content moderation microservice",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Prometheus metrics ──────────────────────────────────
Instrumentator(
    should_group_status_codes=True,
    should_group_untemplated=True,
    excluded_handlers=["/health"],
    env_var_name="ENABLE_METRICS",
).instrument(app).expose(app, endpoint="/metrics", include_in_schema=False)


# ── Request / Response schemas ──────────────────────────

class ModerateRequest(BaseModel):
    text: str


class ModerateResponse(BaseModel):
    flagged: bool
    reason: str | None = None


class FeedbackRequest(BaseModel):
    text: str
    original_result: str          # "ok" or "ko"


# ── Endpoints ───────────────────────────────────────────

@app.get("/health")
def health():
    """Liveness / readiness probe."""
    return {"status": "ok", "service": "moderation"}


@app.post("/api/moderate", response_model=ModerateResponse)
def moderate(req: ModerateRequest):
    """Classify a piece of text. Returns flagged=true when content is offensive."""
    text = req.text.strip()
    if not text:
        return ModerateResponse(flagged=False, reason=None)

    allowed = check_text(text)
    return ModerateResponse(
        flagged=not allowed,
        reason="Flagged by moderation model" if not allowed else None,
    )


@app.post("/api/feedback")
def feedback(req: FeedbackRequest):
    """Submit a correction when the model's prediction was wrong."""
    save_feedback(req.text, req.original_result)
    return {"status": "ok"}
