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
    <div className="bg-gray-900 text-white py-10">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold">Find Your Next Event</h1>
          <p className="text-gray-400 mt-2">Discover the best events, workshops, and conferences.</p>
        </div>

        <div className="max-w-4xl mx-auto bg-gray-800 rounded-lg p-4 flex flex-col md:flex-row items-center gap-4">
          <div className="relative flex-grow w-full">
            <iconRegistry.search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search for events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-700 text-white placeholder-gray-400 pl-10 pr-4 py-3 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
          </div>
          <div className="flex items-center gap-4 w-full md:w-auto">
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full md:w-auto bg-gray-700 text-white px-4 py-3 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
            >
              {EVENT_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{CATEGORY_LABELS[cat] ?? cat}</option>
              ))}
            </select>
            {hasActiveFilters && (
              <button onClick={onClearFilters} className="text-gray-400 hover:text-white">Clear</button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap justify-center items-center gap-2 mt-8">
          <span className="text-sm text-gray-400 mr-2">Popular Tags:</span>
          <button onClick={() => setSelectedTag("")} className={`px-4 py-2 text-sm font-semibold rounded-full ${selectedTag === '' ? 'bg-purple-600 text-white' : 'bg-gray-700 text-gray-300'}`}>All</button>
          {EVENT_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`px-4 py-2 text-sm font-semibold rounded-full ${selectedTag === tag ? 'bg-purple-600 text-white' : 'bg-gray-700 text-gray-300'}`}>
              #{tag}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
