// Legacy re-export. Older code imported from `@/lib/api`; today the
// real implementation lives under `@/lib/api/*`. This file exists so
// that path still resolves without a repo-wide import rewrite.
export * from "./api/index";
