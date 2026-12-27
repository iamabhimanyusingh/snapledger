"use client";

import { BarChart3 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  CASH_FLOW_CHART_COPY,
  DASHBOARD_CONFIG,
} from "@/lib/constants/dashboard";
import type { TransactionRead } from "@/lib/schemas/transaction";
import { formatCurrencyWhole } from "@/lib/utils/format";
import { NumberValues } from "@/lib/constants/numbers";

export interface MonthlyCashFlowPoint {
  key: string;
  month: string;
  income: number;
  expense: number;
}

export interface CashFlowChartProps {
  data: MonthlyCashFlowPoint[];
  loading: boolean;
}

function formatCompactInr(value: number): string {
  if (value === NumberValues.zero) {
    return "₹0";
  }
  if (value >= NumberValues.oneHundredThousand) {
    return `₹${(value / NumberValues.oneHundredThousand).toFixed(value % NumberValues.oneHundredThousand === NumberValues.zero ? NumberValues.zero : NumberValues.one)}L`;
  }
  if (value >= NumberValues.oneThousand) {
    return `₹${Math.round(value / NumberValues.oneThousand)}k`;
  }
  return `₹${Math.round(value)}`;
}

interface CustomTooltipProps {
  active?: boolean;
  label?: string;
  payload?: Array<{
    dataKey?: string;
    value?: number;
  }>;
}

function CashFlowTooltip({ active, label, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === NumberValues.zero) {
    return null;
  }

  const incomeEntry = payload.find((entry) => entry.dataKey === "income");
  const expenseEntry = payload.find((entry) => entry.dataKey === "expense");

  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 text-xs shadow-md">
      <p className="mb-1.5 font-semibold text-on-surface">{label}</p>
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-on-surface-muted">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: CASH_FLOW_CHART_COPY.incomeColor }}
              aria-hidden="true"
            />
            {CASH_FLOW_CHART_COPY.incomeLabel}
          </span>
          <span className="font-semibold text-on-surface tabular-nums">
            {formatCurrencyWhole(incomeEntry?.value ?? NumberValues.zero)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-on-surface-muted">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: CASH_FLOW_CHART_COPY.expenseColor }}
              aria-hidden="true"
            />
            {CASH_FLOW_CHART_COPY.expenseLabel}
          </span>
          <span className="font-semibold text-on-surface tabular-nums">
            {formatCurrencyWhole(expenseEntry?.value ?? NumberValues.zero)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function buildMonthlyCashFlow(
  transactions: TransactionRead[],
  referenceDate: Date | null,
  monthsCount: number = DASHBOARD_CONFIG.trendMonthsCount,
): MonthlyCashFlowPoint[] {
  if (!referenceDate) {
    return [];
  }
  const now = referenceDate;
  const buckets = new Map<string, MonthlyCashFlowPoint>();

  for (
    let offset = monthsCount - NumberValues.one;
    offset >= NumberValues.zero;
    offset -= NumberValues.one
  ) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - offset,
      NumberValues.one,
    );
    const key = `${date.getFullYear()}-${String(date.getMonth() + NumberValues.one).padStart(NumberValues.two, "0")}`;
    const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(
      date,
    );
    buckets.set(key, {
      key,
      month,
      income: NumberValues.zero,
      expense: NumberValues.zero,
    });
  }

  for (const transactionItem of transactions) {
    const key = transactionItem.transaction_date.slice(
      NumberValues.zero,
      NumberValues.seven,
    );
    const bucket = buckets.get(key);
    if (!bucket) {
      continue;
    }
    if (transactionItem.type === "income") {
      bucket.income += transactionItem.amount;
    } else {
      bucket.expense += transactionItem.amount;
    }
  }

  return Array.from(buckets.values());
}

export function CashFlowChart({ data, loading }: CashFlowChartProps) {
  const hasAnyData = data.some(
    (point) =>
      point.income > NumberValues.zero || point.expense > NumberValues.zero,
  );

  return (
    <article className="flex h-full flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-on-surface">
            {CASH_FLOW_CHART_COPY.title}
          </h2>
          <p className="text-[13px] text-on-surface-subtle">
            {CASH_FLOW_CHART_COPY.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: CASH_FLOW_CHART_COPY.incomeColor }}
              aria-hidden="true"
            />
            <span className="text-xs font-medium text-on-surface-muted">
              {CASH_FLOW_CHART_COPY.incomeLabel}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: CASH_FLOW_CHART_COPY.expenseColor }}
              aria-hidden="true"
            />
            <span className="text-xs font-medium text-on-surface-muted">
              {CASH_FLOW_CHART_COPY.expenseLabel}
            </span>
          </div>
        </div>
      </header>

      {loading ? (
        <div className="flex h-60 items-end justify-around gap-4 px-2 pt-4">
          {Array.from({ length: NumberValues.six }, (_, index) => (
            <div key={index} className="flex items-end gap-1.5">
              <Skeleton className="h-32 w-5 rounded-t" />
              <Skeleton className="h-16 w-5 rounded-t" />
            </div>
          ))}
        </div>
      ) : !hasAnyData ? (
        <EmptyState
          icon={<BarChart3 className="h-6 w-6" aria-hidden="true" />}
          title={CASH_FLOW_CHART_COPY.emptyTitle}
          description={CASH_FLOW_CHART_COPY.emptyDescription}
        />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--sl-border)"
              />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "var(--sl-on-surface-subtle)", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickFormatter={formatCompactInr}
                tick={{ fill: "var(--sl-on-surface-subtle)", fontSize: 11 }}
                width={52}
              />
              <Tooltip
                cursor={{ fill: "var(--sl-surface-muted)", opacity: 0.45 }}
                content={<CashFlowTooltip />}
              />
              <Bar
                dataKey="income"
                fill={CASH_FLOW_CHART_COPY.incomeColor}
                radius={[4, 4, 0, 0]}
                maxBarSize={26}
              />
              <Bar
                dataKey="expense"
                fill={CASH_FLOW_CHART_COPY.expenseColor}
                radius={[4, 4, 0, 0]}
                maxBarSize={26}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </article>
  );
}
