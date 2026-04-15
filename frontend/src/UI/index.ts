// Public entry point for the internal design system ("DS").
//
// Re-exports tokens (colours, spacing, typography…), the icon set, and
// every component under `@/UI`. Consumers should import from here
// (`import { DSButton, dsColors } from "@/UI"`) rather than reaching
// into the subpaths, so refactors inside `UI/` stay non-breaking.

export * from "./tokens";
export * from "./icons";
export * from "./components";
