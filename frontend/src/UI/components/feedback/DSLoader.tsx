// Loading indicators: DSLoader shows an animated spinner with label;
// DSSkeletonRows renders placeholder rows for content-loading states.

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { OriginalLoader } from "./OriginalLoader";

type DSLoaderProps = ComponentProps<"div"> & {
  label?: string;
  size?: "sm" | "md" | "lg" | "xl";
};

const sizeClasses = {
  sm: "w-3 h-3",
  md: "w-4 h-4",
  lg: "w-6 h-6",
  xl: "w-10 h-10"
};

export function DSLoader({ className, label = "Loading...", size = "md", ...props }: DSLoaderProps) {
  return (
    <div
      data-slot="ds-loader"
      className={cn("flex items-center justify-center gap-3 text-muted-foreground", className)}
      role="status"
      aria-live="polite"
      {...props}
    >
      <div className={cn("text-sky-400", sizeClasses[size])}>
        <OriginalLoader />
      </div>
      {label && <span className="text-sm">{label}</span>}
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
