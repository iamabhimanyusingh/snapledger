import {
  FileScan,
  MessageSquare,
  Plus,
  ReceiptText,
  SquarePen,
} from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  DASHBOARD_CONFIG,
  DASHBOARD_HEADER_COPY,
  RECENT_TRANSACTIONS_COPY,
} from "@/lib/constants/dashboard";
import {
  CATEGORY_BADGE_TONES,
  SOURCE_DISPLAY,
  TABLE_HEADERS,
  type TransactionSourceValue,
} from "@/lib/constants/transactions";
import type { TransactionRead } from "@/lib/schemas/transaction";
import { cn, formatCurrencyAmount, formatShortDate } from "@/lib/utils/format";
import { NumberValues } from "@/lib/constants/numbers";

export interface RecentTransactionsProps {
  items: TransactionRead[];
  loading: boolean;
}

function renderSourceIcon(source: TransactionSourceValue) {
  if (source === "sms_ai") {
    return <MessageSquare className="h-3 w-3" aria-hidden="true" />;
  }
  if (source === "receipt_ai") {
    return <FileScan className="h-3 w-3" aria-hidden="true" />;
  }
  return <SquarePen className="h-3 w-3" aria-hidden="true" />;
}

export function RecentTransactions({
  items,
  loading,
}: RecentTransactionsProps) {
  return (
    <section
      aria-label={RECENT_TRANSACTIONS_COPY.title}
      className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
    >
      <header className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-on-surface">
            {RECENT_TRANSACTIONS_COPY.title}
          </h2>
          <p className="text-[13px] text-on-surface-subtle">
            {RECENT_TRANSACTIONS_COPY.subtitle}
          </p>
        </div>
        <Link
          href={RECENT_TRANSACTIONS_COPY.viewAllHref}
          className="shrink-0 text-sm font-medium text-primary-text transition-colors duration-150 hover:underline"
        >
          {RECENT_TRANSACTIONS_COPY.viewAllLabel}
        </Link>
      </header>

      {loading ? (
        <div className="divide-y divide-border-subtle">
          {Array.from(
            { length: DASHBOARD_CONFIG.recentTransactionsLimit },
            (_, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4 px-5 py-3.5"
              >
                <div className="flex items-center gap-4">
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-4 w-40" />
                </div>
                <Skeleton className="h-4 w-20" />
              </div>
            ),
          )}
        </div>
      ) : items.length === NumberValues.zero ? (
        <EmptyState
          icon={<ReceiptText className="h-6 w-6" aria-hidden="true" />}
          title={RECENT_TRANSACTIONS_COPY.emptyTitle}
          description={RECENT_TRANSACTIONS_COPY.emptyDescription}
          action={
            <Link
              href={DASHBOARD_HEADER_COPY.addTransactionHref}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary shadow-sm transition-colors duration-150 hover:bg-primary-hover"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{RECENT_TRANSACTIONS_COPY.emptyCtaLabel}</span>
            </Link>
          }
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block w-full overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-surface-subtle">
                  <th
                    scope="col"
                    className="px-4 py-2.5 text-xs font-medium text-on-surface-subtle"
                  >
                    {TABLE_HEADERS.date}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 text-xs font-medium text-on-surface-subtle"
                  >
                    {TABLE_HEADERS.merchant}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 text-xs font-medium text-on-surface-subtle"
                  >
                    {TABLE_HEADERS.category}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 text-xs font-medium text-on-surface-subtle"
                  >
                    {TABLE_HEADERS.source}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 text-right text-xs font-medium text-on-surface-subtle"
                  >
                    {TABLE_HEADERS.amount}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {items.map((item) => {
                  const sourceMeta = SOURCE_DISPLAY[item.source];
                  const isIncome = item.type === "income";
                  const categoryTone =
                    CATEGORY_BADGE_TONES[item.category] ?? "neutral";

                  return (
                    <tr
                      key={item.id}
                      className="transition-colors duration-150 hover:bg-surface-subtle"
                    >
                      <td className="whitespace-nowrap px-4 py-3 text-[13px] text-on-surface-muted tabular-nums">
                        {formatShortDate(item.transaction_date)}
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-on-surface">
                        {item.merchant}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Badge tone={categoryTone}>{item.category}</Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Badge tone={sourceMeta.tone}>
                          {renderSourceIcon(item.source)}
                          <span>{sourceMeta.label}</span>
                        </Badge>
                      </td>
                      <td
                        className={cn(
                          "whitespace-nowrap px-4 py-3 text-right text-sm font-semibold tabular-nums",
                          isIncome
                            ? "text-on-success-container"
                            : "text-danger",
                        )}
                      >
                        {formatCurrencyAmount(
                          item.amount,
                          item.type,
                          item.currency,
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile List */}
          <ul className="divide-y divide-border-subtle md:hidden">
            {items.map((item) => {
              const sourceMeta = SOURCE_DISPLAY[item.source];
              const isIncome = item.type === "income";

              return (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-on-surface">
                      {item.merchant}
                    </p>
                    <p className="text-[13px] text-on-surface-subtle">
                      {formatShortDate(item.transaction_date)} · {item.category}{" "}
                      · {sourceMeta.label}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 text-sm font-semibold tabular-nums",
                      isIncome ? "text-on-success-container" : "text-danger",
                    )}
                  >
                    {formatCurrencyAmount(
                      item.amount,
                      item.type,
                      item.currency,
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
