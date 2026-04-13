export const dsRadius = {
  sm: "0.4rem",
  md: "0.6rem",
  lg: "0.75rem",
  xl: "1rem",
  pill: "9999px",
} as const;

export type DSRadiusScale = keyof typeof dsRadius;
