import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { PAGINATION_COPY } from "@/lib/constants/transactions";
import { cn } from "@/lib/utils/format";

export interface PaginationProps {
  total: number;
  limit: number;
  offset: number;
  onPageChange: (nextOffset: number) => void;
  disabled?: boolean;
}

function getPageNumbers(
  currentPage: number,
  totalPages: number,
): Array<number | "ellipsis"> {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];

  if (currentPage > 3) {
    pages.push("ellipsis");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  if (currentPage < totalPages - 2) {
    pages.push("ellipsis");
  }

  pages.push(totalPages);
  return pages;
}

export function Pagination({
  total,
  limit,
  offset,
  onPageChange,
  disabled = false,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(totalPages, Math.floor(offset / limit) + 1);
  const startItem = total === 0 ? 0 : offset + 1;
  const endItem = total === 0 ? 0 : Math.min(total, offset + limit);
  const rangeLabel =
    total === 0 ? PAGINATION_COPY.zeroRange : `${startItem}–${endItem}`;
  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-border bg-surface px-5 py-3.5">
      <p className="text-[13px] text-on-surface-subtle tabular-nums">
        {PAGINATION_COPY.showing}{" "}
        <span className="font-medium text-on-surface">{rangeLabel}</span>{" "}
        {PAGINATION_COPY.of}{" "}
        <span className="font-medium text-on-surface">{total}</span>
      </p>

      <nav
        aria-label={PAGINATION_COPY.navAriaLabel}
        className="flex items-center gap-1.5"
      >
        <Button
          variant="secondary"
          size="sm"
          disabled={disabled || currentPage <= 1}
          onClick={() => onPageChange(Math.max(0, (currentPage - 2) * limit))}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>{PAGINATION_COPY.previous}</span>
        </Button>

        <div className="hidden sm:flex items-center gap-1.5">
          {pages.map((entry, index) =>
            entry === "ellipsis" ? (
              <span
                key={`ellipsis-${index}`}
                className="px-1 text-xs font-medium text-on-surface-subtle"
              >
                {PAGINATION_COPY.ellipsis}
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                aria-current={entry === currentPage ? "page" : undefined}
                disabled={disabled}
                onClick={() => onPageChange((entry - 1) * limit)}
                className={cn(
                  "inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium tabular-nums transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
                  entry === currentPage
                    ? "bg-primary text-on-primary"
                    : "border border-border bg-surface text-on-surface hover:bg-surface-muted",
                )}
              >
                {entry}
              </button>
            ),
          )}
        </div>

        <Button
          variant="secondary"
          size="sm"
          disabled={disabled || currentPage >= totalPages}
          onClick={() => onPageChange(currentPage * limit)}
        >
          <span>{PAGINATION_COPY.next}</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </nav>
    </footer>
  );
}
