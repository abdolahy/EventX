// Size and tone presets for DSIcon. Sizes map to Tailwind's `size-*`
// utilities; tones map to semantic text colours. Keep these in sync
// with the design system's spacing and colour tokens.

export const dsIconSizes = {
  xs: "size-3",
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
  xl: "size-8",
} as const;

export const dsIconTones = {
  default: "text-foreground",
  muted: "text-muted-foreground",
  primary: "text-primary",
  success: "text-[hsl(var(--success))]",
  warning: "text-[hsl(var(--warning))]",
  danger: "text-[hsl(var(--danger))]",
  accent: "text-accent",
} as const;

export type DSIconSize = keyof typeof dsIconSizes;
export type DSIconTone = keyof typeof dsIconTones;
