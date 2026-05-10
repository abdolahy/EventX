"use client";

import { useProgressRouter } from "@/hooks/useProgressRouter";
import { iconRegistry } from "@/design-system/icons/iconRegistry";

function StateShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-28 text-center">
      {children}
    </div>
  );
}

export function LoadingState() {
  return (
    <StateShell>
      <div className="w-8 h-8 border border-[var(--color-border)] border-t-[var(--color-accent)] rounded-full animate-spin mb-6" />
      <p className="text-[9px] uppercase tracking-[0.3em] text-[var(--color-text-muted)]">
        Loading events
      </p>
    </StateShell>
  );
}

export function LoginRequiredState() {
  const router = useProgressRouter();
  return (
    <StateShell>
      <div className="w-14 h-14 border border-[var(--color-accent)]/30 flex items-center justify-center mb-6">
        <iconRegistry.sparkles className="h-6 w-6 text-[var(--color-accent)]" />
      </div>
      <p className="text-[9px] uppercase tracking-[0.3em] text-[var(--color-accent)] mb-3">Personalised picks</p>
      <h3 className="text-xl font-bold text-[var(--color-text)] mb-2">
        Log in to see your recommendations
      </h3>
      <p className="text-sm text-[var(--color-text-muted)] mb-8 max-w-xs">
        We use your interests to find events made for you.
      </p>
      <button
        onClick={() => router.push("/")}
        className="h-9 px-6 text-[10px] font-bold uppercase tracking-widest rounded-sm cursor-pointer transition-all hover:brightness-110"
        style={{ background: "linear-gradient(135deg,#c9993a,#e07840)", color: "var(--color-accent-contrast)" }}
      >
        Go Home
      </button>
    </StateShell>
  );
}

export function RecommendationUnavailableState({ onBrowseAll }: { onBrowseAll: () => void }) {
  return (
    <StateShell>
      <div className="w-14 h-14 border border-[var(--color-accent)]/20 flex items-center justify-center mb-6">
        <iconRegistry.alertTriangle className="h-6 w-6 text-[var(--color-accent)]/60" />
      </div>
      <p className="text-[9px] uppercase tracking-[0.3em] text-[var(--color-accent)] mb-3">Unavailable</p>
      <h3 className="text-xl font-bold text-[var(--color-text)] mb-2">
        Couldn&apos;t load recommendations
      </h3>
      <p className="text-sm text-[var(--color-text-muted)] mb-8 max-w-xs">
        Something went wrong. Try browsing all events instead.
      </p>
      <button
        onClick={onBrowseAll}
        className="h-9 px-6 text-[10px] font-bold uppercase tracking-widest rounded-sm cursor-pointer transition-all hover:brightness-110"
        style={{ background: "linear-gradient(135deg,#c9993a,#e07840)", color: "var(--color-accent-contrast)" }}
      >
        Browse All
      </button>
    </StateShell>
  );
}

export function GenericErrorState({ message }: { message: string }) {
  return (
    <StateShell>
      <div className="w-14 h-14 border border-red-500/30 flex items-center justify-center mb-6">
        <iconRegistry.ban className="h-6 w-6 text-red-400/70" />
      </div>
      <p className="text-[9px] uppercase tracking-[0.3em] text-red-400/70 mb-3">Error</p>
      <h3 className="text-xl font-bold text-[var(--color-text)] mb-2">Failed to load events</h3>
      <p className="text-sm text-[var(--color-text-muted)] max-w-xs">{message}</p>
    </StateShell>
  );
}

export function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <StateShell>
      <div className="w-14 h-14 border border-[var(--color-border)] flex items-center justify-center mb-6">
        <iconRegistry.search className="h-6 w-6 text-[var(--color-text-muted)]/40" />
      </div>
      <p className="text-[9px] uppercase tracking-[0.3em] text-[var(--color-text-muted)] mb-3">No results</p>
      <h3 className="text-xl font-bold text-[var(--color-text)] mb-2">No events found</h3>
      <p className="text-sm text-[var(--color-text-muted)] mb-8 max-w-xs">
        Try adjusting your filters or search query.
      </p>
      <button
        onClick={onClear}
        className="h-9 px-6 text-[10px] font-bold uppercase tracking-widest rounded-sm border border-[var(--color-accent)]/50 text-[var(--color-accent)] hover:bg-[var(--color-accent)]/8 transition-all cursor-pointer"
      >
        Clear Filters
      </button>
    </StateShell>
  );
}
