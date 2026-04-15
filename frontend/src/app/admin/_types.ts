// Admin panel local types. The panel is intentionally minimal: the only
// admin feature we expose in the UI is approving (or rejecting) pending
// organizations, so we only need a filter type here.

export type OrgFilter = "all" | "pending" | "approved" | "rejected";
