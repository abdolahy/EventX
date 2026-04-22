"use client";

// Events page title, search input, category pill row, and tag filters.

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
        <div>
          <span className="inline-flex rounded-full border border-[var(--color-border)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-[var(--color-text-muted)] mb-3">
            Browse & Discover
          </span>
          <h1
            className="text-3xl sm:text-4xl font-bold text-[var(--color-text)] tracking-tight"
            style={{ fontFamily: "var(--font-heading), serif" }}
          >
            Discover{" "}
            <span className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] bg-clip-text text-transparent">
              Events
            </span>
          </h1>
          <p className="text-[var(--color-text-muted)] mt-2" style={{ fontFamily: "var(--font-paragraph), sans-serif" }}>
            Find the perfect event for you from our curated collection
          </p>
        </div>

        <div className="relative w-full md:w-96">
          <iconRegistry.search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--color-text-muted)]" />
          <input
            type="text"
            placeholder="Search events, venues, artists..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/50 focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-focus)] transition-all will-change-transform"
            style={{ fontFamily: "var(--font-paragraph), sans-serif" }}
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {EVENT_CATEGORIES.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={cn(
              "px-4 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer",
              selectedCategory === category
                ? "bg-[var(--color-accent)] text-[var(--color-accent-contrast)] shadow-md"
                : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-accent)]/40",
            )}
          >
            {category === "PUBLIC" ? "Public" : category === "PRIVATE" ? "Private" : category}
          </button>
        ))}

        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="px-4 py-2 rounded-full text-sm font-semibold text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10 transition-all cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Tag Filters */}
      <div className="mt-4">
        <p className="text-sm text-[var(--color-text-muted)] mb-2">Filter by tag:</p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedTag("")}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer",
              selectedTag === ""
                ? "bg-[var(--color-accent)] text-[var(--color-accent-contrast)]"
                : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-accent)]/40",
            )}
          >
            All Tags
          </button>
          {EVENT_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer",
                selectedTag === tag
                  ? "bg-[var(--color-accent)] text-[var(--color-accent-contrast)]"
                  : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-accent)]/40",
              )}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
