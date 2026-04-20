// Elevation tokens for consistent depth across surfaces. Values are
// CSS box-shadow strings; use sparingly—most UI stays flat, shadows
// are reserved for modals, dropdowns, and hover states.

export const dsShadows = {
  xs: "0 1px 2px 0 hsl(0 0% 0% / 0.04)",
  sm: "0 1px 3px 0 hsl(0 0% 0% / 0.08), 0 1px 2px -1px hsl(0 0% 0% / 0.08)",
  md: "0 10px 24px -10px hsl(0 0% 0% / 0.2)",
  lg: "0 20px 40px -16px hsl(0 0% 0% / 0.28)",
} as const;

export type DSShadowScale = keyof typeof dsShadows;
