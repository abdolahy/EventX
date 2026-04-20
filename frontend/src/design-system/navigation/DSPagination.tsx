// Pagination controls with prev/next and numbered page buttons.
// Collapses middle pages with ellipsis when total exceeds threshold.

import { DSButton } from "@/design-system/actions";
import { DSIcon } from "@/design-system/icons";

const MAX_VISIBLE_PAGES = 5;

type DSPaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
};

function getVisiblePages(currentPage: number, totalPages: number) {
  if (totalPages <= MAX_VISIBLE_PAGES) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const pages = new Set<number>([1, totalPages, currentPage]);
  pages.add(Math.max(1, currentPage - 1));
  pages.add(Math.min(totalPages, currentPage + 1));

  return Array.from(pages)
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);
}

export function DSPagination({
  currentPage,
  totalPages,
  onPageChange,
  disabled = false,
}: DSPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const visiblePages = getVisiblePages(currentPage, totalPages);

  return (
    <nav data-slot="ds-pagination" aria-label="Pagination" className="flex items-center gap-1">
      <DSButton
        size="sm"
        variant="outline"
        disabled={disabled || currentPage <= 1}
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
      >
        <DSIcon name="arrow-left" size="xs" />
        Prev
      </DSButton>

      {visiblePages.map((page, idx) => {
        const prevPage = visiblePages[idx - 1];
        const showGap = prevPage && page - prevPage > 1;

        return (
          <div key={`page-${page}`} className="flex items-center gap-1">
            {showGap ? <span className="px-1 text-muted-foreground">...</span> : null}
            <DSButton
              size="sm"
              variant={page === currentPage ? "default" : "outline"}
              onClick={() => onPageChange(page)}
              disabled={disabled}
            >
              {page}
            </DSButton>
          </div>
        );
      })}

      <DSButton
        size="sm"
        variant="outline"
        disabled={disabled || currentPage >= totalPages}
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
      >
        Next
        <DSIcon name="chevronRight" size="xs" />
      </DSButton>
    </nav>
  );
}
