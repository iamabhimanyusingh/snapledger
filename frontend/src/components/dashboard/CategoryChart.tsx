"use client";

import { PieChart as PieChartIcon, Plus } from "lucide-react";
import Link from "next/link";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  CATEGORY_CHART_COLORS,
  CATEGORY_CHART_COPY,
  DASHBOARD_HEADER_COPY,
} from "@/lib/constants/dashboard";
import { formatCurrencyWhole } from "@/lib/utils/format";
import { NumberValues } from "@/lib/constants/numbers";

export interface CategoryBreakdownItem {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface CategoryChartProps {
  data: CategoryBreakdownItem[];
  totalSpend: number;
  loading: boolean;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: CategoryBreakdownItem;
  }>;
}

function CategoryTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === NumberValues.zero) {
    return null;
  }

  const item = payload[NumberValues.zero]?.payload;
  if (!item) {
    return null;
  }

  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-md">
      <div className="flex items-center gap-2 font-medium text-on-surface">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
          aria-hidden="true"
        />
        <span>{item.category}</span>
      </div>
      <p className="mt-1 font-semibold text-on-surface tabular-nums">
        {formatCurrencyWhole(item.amount)}{" "}
        <span className="font-normal text-on-surface-subtle">
          ({item.percentage.toFixed(NumberValues.one)}%)
        </span>
      </p>
    </div>
  );
}

export function buildCategoryBreakdown(
  expensesByCategory: Map<string, number>,
): { items: CategoryBreakdownItem[]; total: number } {
  const entries = Array.from(expensesByCategory.entries()).sort(
    (a, b) => b[NumberValues.one] - a[NumberValues.one],
  );
  const total = entries.reduce(
    (sum, [, amount]) => sum + amount,
    NumberValues.zero,
  );

  const items: CategoryBreakdownItem[] = entries.map(
    ([category, amount], index) => ({
      category,
      amount,
      percentage:
        total > NumberValues.zero
          ? (amount / total) * NumberValues.oneHundred
          : NumberValues.zero,
      color: CATEGORY_CHART_COLORS[index % CATEGORY_CHART_COLORS.length],
    }),
  );

  return { items, total };
}

export function CategoryChart({
  data,
  totalSpend,
  loading,
}: CategoryChartProps) {
  return (
    <article className="flex h-full flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-sm">
      <header>
        <h2 className="text-base font-semibold tracking-tight text-on-surface">
          {CATEGORY_CHART_COPY.title}
        </h2>
        <p className="text-[13px] text-on-surface-subtle">
          {CATEGORY_CHART_COPY.subtitle}
        </p>
      </header>

      {loading ? (
        <div className="flex flex-col items-center gap-4 py-2">
          <Skeleton className="h-44 w-44 shrink-0 rounded-full" />
          <div className="flex w-full flex-col gap-2.5">
            {Array.from({ length: NumberValues.four }, (_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-3"
              >
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        </div>
      ) : data.length === NumberValues.zero ? (
        <EmptyState
          icon={<PieChartIcon className="h-6 w-6" aria-hidden="true" />}
          title={CATEGORY_CHART_COPY.emptyTitle}
          description={CATEGORY_CHART_COPY.emptyDescription}
          action={
            <Link
              href={DASHBOARD_HEADER_COPY.addTransactionHref}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary shadow-sm transition-colors duration-150 hover:bg-primary-hover"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{CATEGORY_CHART_COPY.emptyCtaLabel}</span>
            </Link>
          }
        />
      ) : (
        <div className="flex flex-1 flex-col items-center gap-4">
          <div className="relative h-44 w-44 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={54}
                  outerRadius={76}
                  paddingAngle={2}
                  stroke="none"
                >
                  {data.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CategoryTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xs font-medium text-on-surface-subtle">
                {CATEGORY_CHART_COPY.centerLabel}
              </span>
              <span className="text-base font-semibold text-on-surface tabular-nums">
                {formatCurrencyWhole(totalSpend)}
              </span>
            </div>
          </div>

          <ul className="flex w-full flex-1 flex-col gap-2.5">
            {data.map((entry) => (
              <li
                key={entry.category}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: entry.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate text-[13px] text-on-surface-muted">
                    {entry.category}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2 text-xs tabular-nums">
                  <span className="font-medium text-on-surface">
                    {formatCurrencyWhole(entry.amount)}
                  </span>
                  <span className="w-10 text-right text-on-surface-subtle">
                    {entry.percentage.toFixed(NumberValues.zero)}%
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
