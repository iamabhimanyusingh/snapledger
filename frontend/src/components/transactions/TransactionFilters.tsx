"use client";

import { Calendar, Search } from "lucide-react";

import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select } from "@/components/ui/Select";
import {
  DATE_RANGE_OPTIONS,
  TRANSACTION_CATEGORIES,
  TRANSACTION_FILTER_COPY,
  TRANSACTIONS_PAGE_COPY,
  TYPE_FILTER_OPTIONS,
  type DateRangePresetValue,
  type TransactionTypeFilterValue,
} from "@/lib/constants/transactions";
import { useCategories } from "@/lib/hooks/useCategories";

export interface TransactionFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  typeFilter: TransactionTypeFilterValue;
  onTypeFilterChange: (value: TransactionTypeFilterValue) => void;
  dateRange: DateRangePresetValue;
  onDateRangeChange: (value: DateRangePresetValue) => void;
}

export function TransactionFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  typeFilter,
  onTypeFilterChange,
  dateRange,
  onDateRangeChange,
}: TransactionFiltersProps) {
  const { categoryNames } = useCategories(TRANSACTION_CATEGORIES);

  const categoryOptions = [
    {
      value: TRANSACTION_FILTER_COPY.allCategoriesValue,
      label: TRANSACTION_FILTER_COPY.allCategoriesLabel,
    },
    ...categoryNames.map((name) => ({
      value: name,
      label: name,
    })),
  ];

  return (
    <section
      aria-label={TRANSACTIONS_PAGE_COPY.filtersAriaLabel}
      className="rounded-xl border border-border bg-surface p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-[220px] flex-1">
          <Input
            id="search-transactions"
            type="search"
            label={TRANSACTION_FILTER_COPY.searchLabel}
            hideLabel
            placeholder={TRANSACTION_FILTER_COPY.searchPlaceholder}
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            leadingIcon={<Search className="h-4 w-4" />}
          />
        </div>

        <div className="w-full sm:w-44 shrink-0">
          <Select
            id="filter-category"
            label={TRANSACTION_FILTER_COPY.categoryLabel}
            hideLabel
            value={category}
            onChange={(event) => onCategoryChange(event.target.value)}
            options={categoryOptions}
          />
        </div>

        <div className="w-full sm:w-auto shrink-0">
          <SegmentedControl
            ariaLabel={TRANSACTION_FILTER_COPY.typeGroupAriaLabel}
            options={TYPE_FILTER_OPTIONS}
            value={typeFilter}
            onChange={onTypeFilterChange}
            fullWidth
            className="sm:inline-flex sm:w-auto"
          />
        </div>

        <div className="w-full sm:w-48 shrink-0">
          <Select
            id="filter-date-range"
            label={TRANSACTION_FILTER_COPY.dateRangeLabel}
            hideLabel
            value={dateRange}
            onChange={(event) =>
              onDateRangeChange(event.target.value as DateRangePresetValue)
            }
            options={DATE_RANGE_OPTIONS}
            leadingIcon={<Calendar className="h-4 w-4" />}
          />
        </div>
      </div>
    </section>
  );
}
