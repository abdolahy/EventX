interface FilterTabsProps<T extends string> {
  filters: readonly T[];
  activeFilter: T;
  onFilterChange: (filter: T) => void;
}

/**
 * Reusable Filter Tabs Component
 * Used for filtering organizations, reports, etc.
 */
export function FilterTabs<T extends string>({ 
  filters, 
  activeFilter, 
  onFilterChange 
}: FilterTabsProps<T>) {
  return (
    <div className="flex gap-2 bg-white/5 p-1.5 rounded-2xl border border-white/10">
      {filters.map((filter) => (
        <button
          key={filter}
          onClick={() => onFilterChange(filter)}
          className={`px-4 py-2 text-sm font-medium rounded-xl transition-all ${
            activeFilter === filter
              ? "bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-[#0A0F1C] shadow-lg"
              : "text-white/70 hover:text-white hover:bg-white/10"
          }`}
        >
          {filter.charAt(0).toUpperCase() + filter.slice(1).toLowerCase()}
        </button>
      ))}
    </div>
  );
}
