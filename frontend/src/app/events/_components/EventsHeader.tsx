"use client";

import { iconRegistry } from "@/design-system/icons/iconRegistry";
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
    <div className="py-20" style={{ background: 'var(--color-bg)' }}>
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        <div className="mb-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] mb-4" style={{ color: '#1a8cff' }}>EXPLORE</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-white">Find your next event.</h1>
        </div>

        {/* Search + category row */}
        <div className="flex flex-col md:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <iconRegistry.search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#8a8fa8' }} />
            <input
              type="text"
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-11 pl-11 pr-4 text-sm text-white placeholder-[#8a8fa8] outline-none transition-all"
              style={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 2,
              }}
              onFocus={e => (e.currentTarget.style.borderColor = '#1a8cff')}
              onBlur={e => (e.currentTarget.style.borderColor = 'var(--color-border)')}
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-11 px-4 text-sm text-white outline-none cursor-pointer"
            style={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 2,
              color: selectedCategory === 'All' ? '#8a8fa8' : '#fff',
            }}
          >
            {EVENT_CATEGORIES.map(cat => (
              <option key={cat} value={cat} style={{ background: '#111420' }}>{CATEGORY_LABELS[cat] ?? cat}</option>
            ))}
          </select>
          {hasActiveFilters && (
            <button
              onClick={onClearFilters}
              className="h-11 px-5 text-[10px] font-semibold uppercase tracking-widest transition-all cursor-pointer"
              style={{ border: '1px solid rgba(255,255,255,0.15)', borderRadius: 2, color: '#8a8fa8', background: 'transparent' }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#fff'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#8a8fa8'; }}
            >
              Clear
            </button>
          )}
        </div>

        {/* Tag pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedTag("")}
            className="h-7 px-4 text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer"
            style={{
              borderRadius: 1,
              background: selectedTag === '' ? '#1a8cff' : 'transparent',
              border: selectedTag === '' ? 'none' : '1px solid var(--color-border)',
              color: selectedTag === '' ? '#fff' : '#8a8fa8',
            }}
          >
            All
          </button>
          {EVENT_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className="h-7 px-4 text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer"
              style={{
                borderRadius: 1,
                background: selectedTag === tag ? '#1a8cff' : 'transparent',
                border: selectedTag === tag ? 'none' : '1px solid var(--color-border)',
                color: selectedTag === tag ? '#fff' : '#8a8fa8',
              }}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
