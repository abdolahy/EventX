// Semantic heading (h1–h6) with preset size/weight/tracking. Use `level`
// for visual styling and `as` to override the rendered tag when needed.

import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cn } from "@/lib/utils";

const levelClasses = {
  1: "text-4xl leading-tight font-bold tracking-tight",
  2: "text-3xl leading-tight font-bold tracking-tight",
  3: "text-2xl leading-snug font-semibold",
  4: "text-xl leading-snug font-semibold",
  5: "text-lg leading-snug font-semibold",
  6: "text-base leading-snug font-semibold",
} as const;

const toneClasses = {
  default: "text-foreground",
  muted: "text-muted-foreground",
  accent: "text-accent",
} as const;

type DSHeadingProps = ComponentPropsWithoutRef<"h2"> & {
  as?: ElementType;
  level?: keyof typeof levelClasses;
  tone?: keyof typeof toneClasses;
};

export function DSHeading({
  as,
  level = 2,
  tone = "default",
  className,
  ...props
}: DSHeadingProps) {
  const Tag = (as ?? (`h${level}` as ElementType)) as ElementType;

  return (
    <Tag
      data-slot="ds-heading"
      className={cn(levelClasses[level], toneClasses[tone], className)}
      {...props}
    />
  );
}
