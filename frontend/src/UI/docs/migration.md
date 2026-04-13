# Migration Notes

## Phase 1

1. Keep existing `src/components/ui` primitives.
2. Build page sections with `src/UI/components` wrappers.
3. Replace direct icon imports with `DSIcon` where practical.

## Initial Adoption Targets

- Navbar
- Event details page
- Create event form

## Guardrail

Use imports from `@/UI` for all new reusable UI work.
