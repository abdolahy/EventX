"use client";

// Clean route-level loading indicator. Shown by Next.js loading.tsx
// only while the server component is fetching/rendering data.

export default function PageLoader() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[50] flex items-center justify-center"
      style={{ backgroundColor: "rgba(0,0,0,0.35)", backdropFilter: "blur(3px)", WebkitBackdropFilter: "blur(3px)" }}
    >
      <div className="flex flex-col items-center gap-3">
        <div className="relative h-10 w-10">
          <div className="absolute inset-0 rounded-full border-2 border-[var(--color-border)]" />
          <div
            className="absolute inset-0 rounded-full border-2 border-[var(--color-accent)] border-t-transparent animate-spin"
            style={{ animationDuration: "0.6s" }}
          />
        </div>
        <p className="text-sm font-medium text-[var(--color-text-muted)]">Loading...</p>
      </div>
    </div>
  );
}
