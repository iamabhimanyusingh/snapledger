import { Search } from "lucide-react";

import { Input } from "@/components/ui/Input";
import {
  INVOICE_FILTER_COPY,
  INVOICE_TAB_OPTIONS,
  INVOICES_PAGE_COPY,
  type InvoiceStatusFilterValue,
} from "@/lib/constants/invoices";
import { cn } from "@/lib/utils/format";

export interface InvoiceTabsProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: InvoiceStatusFilterValue;
  onStatusFilterChange: (value: InvoiceStatusFilterValue) => void;
}

export function InvoiceTabs({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
}: InvoiceTabsProps) {
  return (
    <section
      aria-label={INVOICES_PAGE_COPY.filtersAriaLabel}
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3.5 shadow-sm lg:p-4"
    >
      <div className="w-full min-w-[220px] flex-1 sm:max-w-sm">
        <Input
          id="search-invoices"
          type="search"
          label={INVOICE_FILTER_COPY.searchLabel}
          hideLabel
          placeholder={INVOICE_FILTER_COPY.searchPlaceholder}
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          leadingIcon={<Search className="h-4 w-4" />}
        />
      </div>

      <div
        role="tablist"
        aria-label={INVOICE_FILTER_COPY.tabsAriaLabel}
        className="grid w-full grid-cols-5 gap-1 rounded-lg bg-surface-muted p-1 sm:inline-flex sm:w-auto sm:flex-wrap"
      >
        {INVOICE_TAB_OPTIONS.map((tab) => {
          const isSelected = tab.value === statusFilter;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onStatusFilterChange(tab.value)}
              className={cn(
                "rounded-sm px-2 py-1.5 text-center text-xs font-medium transition-colors duration-150 cursor-pointer sm:px-3",
                isSelected
                  ? "bg-surface text-on-surface shadow-sm"
                  : "text-on-surface-muted hover:text-on-surface",
              )}
            >
              <span className="sm:hidden">{tab.mobileLabel}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
