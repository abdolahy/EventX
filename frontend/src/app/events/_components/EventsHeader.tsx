"use client";

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { cn } from "@/lib/utils";
import { EVENT_CATEGORIES, EVENT_TAGS } from "../_hooks/useEventsList";

type Props = {
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  selectedCategory: string;
  setSelectedCategory: (v: string) => void;
  selectedTag: string;
  setSelectedTag: (v: string) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
};

const CATEGORY_LABELS: Record<string, string> = {
  All: "All",
  "For You": "For You",
  PUBLIC: "Public",
  PRIVATE: "Private",
};

export function EventsHeader({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  selectedTag,
  setSelectedTag,
  hasActiveFilters,
  onClearFilters,
}: Props) {
  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-8 pt-10 pb-6">
      {/* ── Page title row ── */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-10">
        <div>
          {/* Section label */}
          <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-[var(--color-accent)] mb-4">
            Browse &amp; Discover
          </p>

          <h1
            className="text-4xl sm:text-5xl font-bold text-[var(--color-text)] tracking-tight leading-tight"
            style={{ fontFamily: "var(--font-page), sans-serif" }}
          >
            Upcoming{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #c9993a, #e07840)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Events
            </span>
          </h1>
          <p className="mt-3 text-sm text-[var(--color-text-muted)]" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
            Curated conferences, workshops, and gatherings across Morocco
          </p>
        </div>

        {/* ── Search ── */}
        <div className="w-full md:w-96">
          <div className="relative group">
            <iconRegistry.search className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)] group-focus-within:text-[var(--color-accent)] transition-colors" />
            <input
              type="text"
              placeholder="Search events, venues…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn(
                "w-full bg-transparent pl-7 pr-0 py-2.5",
                "text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/40",
                "border-0 border-b border-[var(--color-border)] outline-none rounded-none",
                "focus:border-[var(--color-accent)] transition-colors duration-200",
              )}
            />
          </div>
        </div>
      </div>

      {/* ── Horizontal rule ── */}
      <div className="h-px bg-gradient-to-r from-transparent via-[var(--color-border)] to-transparent mb-6" />

      {/* ── Category tabs ── */}
      <div className="flex items-center gap-0 border-b border-[var(--color-border)] mb-6">
        {EVENT_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "relative px-5 py-2.5 text-[10px] font-bold uppercase tracking-widest transition-colors duration-150 cursor-pointer shrink-0",
                active
                  ? "text-[var(--color-accent)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]",
              )}
            >
              {CATEGORY_LABELS[cat] ?? cat}
              {/* Active underline */}
              {active && (
                <span
                  className="absolute bottom-[-1px] left-0 right-0 h-[2px]"
                  style={{ background: "linear-gradient(to right, #c9993a, #e07840)" }}
                />
              )}
            </button>
          );
        })}

        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="ml-auto px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest text-red-400/70 hover:text-red-400 transition-colors cursor-pointer shrink-0"
          >
            Clear all ×
          </button>
        )}
      </div>

      {/* ── Tag chips ── */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-[var(--color-text-muted)]/60 mr-1">
          Tags:
        </span>

        {/* All-tags chip */}
        <button
          onClick={() => setSelectedTag("")}
          className={cn(
            "h-6 px-3 text-[9px] font-bold uppercase tracking-widest rounded-sm transition-all duration-150 cursor-pointer",
            selectedTag === ""
              ? "bg-[var(--color-accent)] text-[var(--color-accent-contrast)]"
              : "border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)]/40 hover:text-[var(--color-accent)]",
          )}
        >
          All
        </button>

        {EVENT_TAGS.map((tag) => (
          <button
            key={tag}
            onClick={() => setSelectedTag(tag)}
            className={cn(
              "h-6 px-3 text-[9px] font-bold uppercase tracking-widest rounded-sm transition-all duration-150 cursor-pointer",
              selectedTag === tag
                ? "bg-[var(--color-accent)] text-[var(--color-accent-contrast)]"
                : "border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-accent)]/40 hover:text-[var(--color-accent)]",
            )}
          >
            #{tag}
          </button>
        ))}
      </div>
    </div>
  );
}
