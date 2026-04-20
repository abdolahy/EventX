// Public entry point for the internal design system ("DS").
//
// Re-exports tokens (colours, spacing, typography…), the icon set, and
// every DS* component. Consumers should import from here
// (`import { DSButton, dsColors } from "@/design-system"`) rather than
// reaching into the subpaths, so refactors inside stay non-breaking.

export * from "./tokens";
export * from "./icons";
export * from "./actions";
export * from "./forms";
export * from "./layout";
export * from "./surfaces";
export * from "./feedback";
export * from "./navigation";
export * from "./typography";
