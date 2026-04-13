import type { ComponentProps } from "react";
import { DSIcon } from "@/UI/icons";
import { cn } from "@/lib/utils";

type DSLoaderProps = ComponentProps<"div"> & {
  label?: string;
};

export function DSLoader({ className, label = "Loading...", ...props }: DSLoaderProps) {
  return (
    <div
      data-slot="ds-loader"
      className={cn("flex items-center justify-center gap-2 text-muted-foreground", className)}
      role="status"
      aria-live="polite"
      {...props}
    >
      <DSIcon name="loader" className="animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

type DSSkeletonRowsProps = {
  rows?: number;
  className?: string;
};

export function DSSkeletonRows({ rows = 3, className }: DSSkeletonRowsProps) {
  return (
    <div data-slot="ds-skeleton-rows" className={cn("grid gap-2", className)}>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={`ds-skeleton-row-${index}`}
          className="h-4 w-full animate-pulse rounded-md bg-muted"
        />
      ))}
    </div>
  );
}
