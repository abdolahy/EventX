# One-Day Solo Microservices Execution Plan

## Goal for Today

Deliver a credible microservices-improvement package in one day that you can demo and defend:
- Stable multi-service startup in Docker Compose
- Clear service boundaries documented
- One concrete decoupling improvement in code/config
- Repeatable smoke tests proving cross-service behavior

This is not a full migration. It is a high-confidence, reviewer-friendly milestone.

## Time Budget (8-9 hours)

## 09:00-09:45 - Baseline and Risk Snapshot

Tasks:
- Pull latest and confirm working tree status.
- Capture current startup behavior and health state.
- Save baseline evidence (compose ps, failing logs if any).

Commands:
- docker compose config > /tmp/compose.resolved.yaml
- docker compose up -d --build
- docker compose ps
- docker compose logs --tail=120 backend moderation recommendation chat

Pass criteria:
- You can clearly list what is currently healthy and what is broken.

## 09:45-11:00 - Fix Startup Coupling and Dependency Direction

Tasks:
- Remove circular or reverse startup dependencies.
- Keep dependency direction focused on infrastructure first (postgres, redis), then app services.
- Keep healthchecks meaningful and fast.

Primary check target:
- moderation and recommendation should not depend on backend to start.

Commands:
- docker compose down
- docker compose up -d --build
- docker compose ps
- docker compose logs --tail=120 backend moderation recommendation

Pass criteria:
- No circular dependency or startup deadlock behavior.
- backend, moderation, recommendation, chat eventually become healthy.

## 11:00-12:30 - Document Service Boundaries (Evidence Artifact)

Tasks:
- Create a short architecture note that defines:
  - each service responsibility
  - allowed inbound/outbound calls
  - owned data and forbidden direct access
  - known temporary exceptions
- Keep it short and concrete (1-2 pages).

Suggested filename:
- docs/microservices-boundaries.md

Pass criteria:
- For every service, reviewer can answer: What does it own? Who may call it? What must not happen?

## 12:30-13:00 - Break

## 13:00-15:30 - Implement One Real Decoupling Improvement

Pick exactly one option and finish it completely.

Option A (recommended for one day):
- Remove backend file-level coupling to recommendation tag file where possible.
- Prefer service API call over mounted shared artifact for recommendation metadata.

Option B:
- Tighten chat data ownership boundary (minimize direct reliance on backend-owned entities).

Option C:
- Add resilient fallback behavior when moderation/recommendation is unavailable (clear timeout and graceful degradation), and prove behavior.

Pass criteria:
- One concrete change merged, tested, and demonstrable.
- No partial half-implemented branch logic.

## 15:30-16:30 - End-to-End Smoke Tests (Must Pass)

Run these tests and record outputs/screenshots.

1) Service health checks
- docker compose ps
- docker compose exec -T backend wget -qO- http://localhost:4000/api/v1/events | head -c 200
- docker compose exec -T moderation wget -qO- http://localhost:5000/health
- docker compose exec -T recommendation wget -qO- http://localhost:8000/api/bootstrap | head -c 200
- docker compose exec -T chat wget -qO- http://localhost:4001 | head -c 200

Expected:
- All commands return success status.
- No service in crash loop.

2) Reverse proxy path test
- curl -k -I https://localhost:8443
- curl -k https://localhost:8443/api/v1/events | head -c 200

Expected:
- HTTPS endpoint reachable through nginx.
- API route reachable via proxy.

3) Moderation integration test (manual)
- Log in through UI.
- Submit content that should trigger moderation.
- Verify moderation outcome appears in app/admin moderation views.

Expected:
- Request does not 500.
- Moderation action is visible and consistent.

4) Recommendation integration test (manual)
- Open user flow/page that consumes recommendations.
- Verify recommendation data is shown and page does not fail.

Expected:
- Recommendation-dependent UI renders.
- Backend logs show successful call path.

5) Chat integration test (manual)
- Open two sessions/users.
- Send normal and flagged messages.
- Verify chat service remains stable and moderation behavior is consistent.

Expected:
- Chat remains functional under moderation checks.

## 16:30-17:30 - Failure Drills (Confidence Test)

Tasks:
- Stop one dependent service and verify graceful behavior.
- Restart and verify recovery.

Commands:
- docker compose stop moderation
- test one backend path that uses moderation
- docker compose start moderation
- docker compose logs --tail=120 backend moderation

Expected:
- App fails gracefully (no cascading crash).
- Service recovery works after restart.

## 17:30-18:00 - Demo Package and Readiness Note

Prepare a short summary file (or PR description) including:
- What was changed today
- What tests passed (copy command outputs)
- What remains non-compliant for strict microservices criteria
- Next 3 steps with effort estimates

## Definition of Done for This One-Day Scope

All must be true:
- Compose starts reliably with no circular dependency behavior.
- Healthchecks are green for backend, moderation, recommendation, chat, frontend, nginx.
- One real decoupling improvement is implemented and tested.
- Smoke tests above are executed and recorded.
- You can demo one end-to-end flow crossing at least two services.

## What Not to Attempt Today

- Splitting the entire Nest backend into many deployables.
- Introducing Kafka or RabbitMQ from scratch.
- Major multi-service schema/data migration without rollback automation.

## Fast Rollback Plan

If the decoupling change breaks stability:
- Revert only the decoupling commit.
- Keep compose dependency fixes and architecture note.
- Re-run smoke tests and ship the stable subset.

This still gives you a defensible one-day result.
