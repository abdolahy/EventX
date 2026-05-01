"use client";

export default function PageLoader() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-[9999] h-1 overflow-hidden"
      >
        <div className="h-full w-1/3 animate-[route-progress_800ms_ease-in-out_infinite] bg-gradient-to-r from-transparent via-[var(--color-accent)] to-transparent" />
      </div>
      <div className="pointer-events-none fixed inset-0 z-[9998] flex items-center justify-center bg-[var(--color-bg)]/60 backdrop-blur-sm">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="h-12 w-12 rounded-full border-2 border-[var(--color-border)]" />
            <div className="absolute inset-0 h-12 w-12 rounded-full border-2 border-[var(--color-accent)] border-t-transparent animate-spin" style={{ animationDuration: "0.6s" }} />
          </div>
          <p className="text-sm text-[var(--color-text-muted)] animate-pulse">Loading...</p>
        </div>
      </div>
      <style>{`@keyframes route-progress { 0% { transform: translateX(-100%); } 100% { transform: translateX(400%); } }`}</style>
    </>
  );
}
