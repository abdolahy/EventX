// Route transition indicator. A full-screen loader here would flash on
// every navigation because most pages are client-rendered and resolve
// in a single tick — we only want a subtle progress cue instead.

export default function Loading() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[9999] h-0.5 overflow-hidden"
    >
      <div className="h-full w-1/3 animate-[route-progress_900ms_ease-in-out_infinite] bg-gradient-to-r from-transparent via-[var(--color-accent)] to-transparent" />
      <style>{`
        @keyframes route-progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(400%); }
        }
      `}</style>
    </div>
  );
}
