// CSS-only spinner. Instantly visible on render — no JS animation,
// no useEffect bootstrapping, no DOM nodes created at runtime. The
// previous SVG/RAF petal loader had a one-frame "blank" period before
// the animation initialised, which read as lazy/jittery loading.

import { cn } from "@/lib/utils";

export function OriginalLoader({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("relative h-full w-full", className)}
    >
      <div className="absolute inset-0 rounded-full border-2 border-[var(--color-border)]" />
      <div
        className="absolute inset-0 rounded-full border-2 border-[currentColor] border-t-transparent animate-spin"
        style={{ animationDuration: "0.6s" }}
      />
    </div>
  );
}
