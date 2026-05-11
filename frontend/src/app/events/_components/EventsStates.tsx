"use client";

// The several "no events" / error / login-required states the events
// page can be in. Kept together so the parent page has a thin switch.

import { useRouter } from "next/navigation";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { showNavProgress } from "@/lib/showNavProgress";

export function LoadingState() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-12 w-12">
          <div className="absolute inset-0 rounded-full border-2 border-[var(--color-border)]" />
          <div
            className="absolute inset-0 rounded-full border-2 border-[var(--color-accent)] border-t-transparent animate-spin"
            style={{ animationDuration: "0.6s" }}
          />
        </div>
        <p className="text-[var(--color-text-muted)]" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
          Loading events...
        </p>
      </div>
    </div>
  );
}

export function LoginRequiredState() {
  const router = useRouter();
  return (
    <div className="text-center py-20">
      <div className="h-20 w-20 rounded-full bg-[var(--color-accent)]/10 flex items-center justify-center mx-auto mb-4">
        <iconRegistry.sparkles className="h-8 w-8 text-[var(--color-accent)]" />
      </div>
      <h3 className="text-xl font-bold text-[var(--color-text)] mb-2" style={{ fontFamily: "var(--font-heading), serif" }}>
        Log in for personalised picks
      </h3>
      <p className="text-[var(--color-text-muted)] mb-6" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
        We use your interests to recommend events made for you.
      </p>
      <button
        onClick={() => { showNavProgress(); router.push("/"); }}
        className="h-10 px-6 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-contrast)] font-bold hover:bg-[var(--color-accent-strong)] transition-all cursor-pointer"
      >
        Go Home
      </button>
    </div>
  );
}

export function RecommendationUnavailableState({ onBrowseAll }: { onBrowseAll: () => void }) {
  return (
    <div className="text-center py-20">
      <div className="h-20 w-20 rounded-full bg-[var(--color-warning,var(--color-accent))]/10 flex items-center justify-center mx-auto mb-4">
        <iconRegistry.alertTriangle className="h-8 w-8 text-[var(--color-warning,var(--color-accent))]" />
      </div>
      <h3 className="text-xl font-bold text-[var(--color-text)] mb-2" style={{ fontFamily: "var(--font-heading), serif" }}>
        Something went wrong
      </h3>
      <p className="text-[var(--color-text-muted)] mb-6" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
        We couldn&apos;t load your personalised recommendations right now. Please try again later.
      </p>
      <button
        onClick={onBrowseAll}
        className="h-10 px-6 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-contrast)] font-bold hover:bg-[var(--color-accent-strong)] transition-all cursor-pointer"
      >
        Browse All Events
      </button>
    </div>
  );
}

export function GenericErrorState({ message }: { message: string }) {
  return (
    <div className="text-center py-20">
      <div className="h-20 w-20 rounded-full bg-[var(--color-danger)]/10 flex items-center justify-center mx-auto mb-4">
        <iconRegistry.sparkles className="h-8 w-8 text-[var(--color-danger)]" />
      </div>
      <h3 className="text-xl font-bold text-[var(--color-text)] mb-2" style={{ fontFamily: "var(--font-heading), serif" }}>
        Error loading events
      </h3>
      <p className="text-[var(--color-text-muted)] mb-6" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
        {message}
      </p>
    </div>
  );
}

export function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="text-center py-20">
      <div className="h-20 w-20 rounded-full bg-[var(--color-surface-soft)] flex items-center justify-center mx-auto mb-4">
        <iconRegistry.sparkles className="h-8 w-8 text-[var(--color-text-muted)]/40" />
      </div>
      <h3 className="text-xl font-bold text-[var(--color-text)] mb-2" style={{ fontFamily: "var(--font-heading), serif" }}>
        No events found
      </h3>
      <p className="text-[var(--color-text-muted)] mb-6" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
        Try adjusting your filters or search query
      </p>
      <button
        onClick={onClear}
        className="h-10 px-6 rounded-full bg-[var(--color-accent)] text-[var(--color-accent-contrast)] font-bold hover:bg-[var(--color-accent-strong)] transition-all cursor-pointer"
      >
        Clear Filters
      </button>
    </div>
  );
}
