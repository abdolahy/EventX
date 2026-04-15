// Flexbox helper for vertical/horizontal stacking with preset gaps.
// Reduces repetitive flex + gap classes across the codebase.

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const gapClasses = {
  0: "gap-0",
  1: "gap-1",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  6: "gap-6",
  8: "gap-8",
} as const;

const alignClasses = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
} as const;

const justifyClasses = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
} as const;

type DSStackProps = ComponentProps<"div"> & {
  direction?: "row" | "column";
  gap?: keyof typeof gapClasses;
  align?: keyof typeof alignClasses;
  justify?: keyof typeof justifyClasses;
  wrap?: boolean;
};

export function DSStack({
  className,
  direction = "column",
  gap = 3,
  align = "stretch",
  justify = "start",
  wrap = false,
  ...props
}: DSStackProps) {
  return (
    <div
      data-slot="ds-stack"
      className={cn(
        "flex",
        direction === "column" ? "flex-col" : "flex-row",
        gapClasses[gap],
        alignClasses[align],
        justifyClasses[justify],
        wrap && "flex-wrap",
        className,
      )}
      {...props}
    />
  );
}
