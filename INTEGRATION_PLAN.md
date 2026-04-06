# Integration Plan

## Goal

Stabilize and harden the current Prisma-centered architecture, complete chat moderation/authorization, and formalize recommendation-system integration.

## Current Baseline

- Frontend and backend are integrated through typed API calls.
- Comment moderation is active through backend -> Python CLI invocation.
- Deletion auditing for comments is in place (`deleted_comments`).
- Direct message encryption-at-rest is active.
- Message/user reports notify all super-admins.

## Phase 1: Chat Hardening (High Priority)

1. Replace mocked booking check in `chat.gateway.ts` with real booking validation.
2. Add moderation check before broadcasting chat messages.
3. Add tests for denied join, denied message, and graceful moderation fallback.

## Phase 2: Security and Consistency Pass (High Priority)

1. Review endpoints that trust body/query `userId` values and tighten auth context usage.
2. Review admin endpoint exposure model and enforce intended policy.
3. Add regression tests for organization review and role-sensitive operations.

## Phase 3: Recommendation Integration Decision (Medium Priority)

Decision branch:

- Option A: keep recommendation service standalone and call it from backend.
- Option B: internalize recommendation logic into backend service layer.

For Option A:

1. add service wiring and environment variables,
2. define API contract,
3. add timeout/retry/fallback behavior.

## Phase 4: Observability and Ops (Medium Priority)

1. Add structured logging for moderation decisions and penalty actions.
2. Add health/readiness checks for key backend dependencies.
3. Add CI pipeline for lint/build/test across backend + frontend.

## Phase 5: Documentation and QA Expansion (Ongoing)

1. Keep docs in `docs/` synchronized with schema and endpoint changes.
2. Expand end-to-end tests for comments/messages/reports flow.
3. Add migration verification checklist to release process.

## Acceptance Criteria

- Chat gateway uses real booking authorization and moderation.
- No critical endpoint bypasses for user identity.
- Recommendation integration path is selected and documented.
- Full regression suite green for backend build + tests + frontend lint/build.
