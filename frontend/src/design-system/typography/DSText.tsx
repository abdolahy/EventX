// Body text primitive with size, tone, and weight presets. Defaults to
// <p>; use `as` to render as <span> or other inline elements.

import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cn } from "@/lib/utils";

const sizeClasses = {
  xs: "text-xs",
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
} as const;

const toneClasses = {
  default: "text-foreground",
  muted: "text-muted-foreground",
  accent: "text-accent",
  success: "text-[hsl(var(--success))]",
  warning: "text-[hsl(var(--warning))]",
  danger: "text-[hsl(var(--danger))]",
} as const;

const weightClasses = {
  regular: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
} as const;

type DSTextProps = ComponentPropsWithoutRef<"p"> & {
  as?: ElementType;
  size?: keyof typeof sizeClasses;
  tone?: keyof typeof toneClasses;
  weight?: keyof typeof weightClasses;
};

export function DSText({
  as,
  size = "md",
  tone = "default",
  weight = "regular",
  className,
  ...props
}: DSTextProps) {
  const Tag = (as ?? "p") as ElementType;

  return (
    <Tag
      data-slot="ds-text"
      className={cn(sizeClasses[size], toneClasses[tone], weightClasses[weight], className)}
      {...props}
    />
  );
}
