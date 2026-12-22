import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { PAGINATION_COPY } from "@/lib/constants/transactions";
import { cn } from "@/lib/utils/format";
import { NumberValues } from "@/lib/constants/numbers";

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
  if (totalPages <= NumberValues.five) {
    return Array.from(
      { length: totalPages },
      (_, index) => index + NumberValues.one,
    );
  }

  const pages: Array<number | "ellipsis"> = [NumberValues.one];

  if (currentPage > NumberValues.three) {
    pages.push("ellipsis");
  }

  const start = Math.max(NumberValues.two, currentPage - NumberValues.one);
  const end = Math.min(
    totalPages - NumberValues.one,
    currentPage + NumberValues.one,
  );

  for (let page = start; page <= end; page += NumberValues.one) {
    pages.push(page);
  }

  if (currentPage < totalPages - NumberValues.two) {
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
  const totalPages = Math.max(NumberValues.one, Math.ceil(total / limit));
  const currentPage = Math.min(
    totalPages,
    Math.floor(offset / limit) + NumberValues.one,
  );
  const startItem =
    total === NumberValues.zero ? NumberValues.zero : offset + NumberValues.one;
  const endItem =
    total === NumberValues.zero
      ? NumberValues.zero
      : Math.min(total, offset + limit);
  const rangeLabel =
    total === NumberValues.zero
      ? PAGINATION_COPY.zeroRange
      : `${startItem}–${endItem}`;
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
          disabled={disabled || currentPage <= NumberValues.one}
          onClick={() =>
            onPageChange(
              Math.max(
                NumberValues.zero,
                (currentPage - NumberValues.two) * limit,
              ),
            )
          }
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
                onClick={() => onPageChange((entry - NumberValues.one) * limit)}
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
