import {
  ArrowDown,
  FileScan,
  MessageSquare,
  Pencil,
  Plus,
  ReceiptText,
  SquarePen,
  Trash2,
} from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { API_CONFIG } from "@/lib/constants/api";
import {
  CATEGORY_BADGE_TONES,
  EMPTY_STATE_COPY,
  SOURCE_DISPLAY,
  TABLE_ACTION_LABELS,
  TABLE_HEADERS,
  type TransactionSourceValue,
} from "@/lib/constants/transactions";
import type { TransactionRead } from "@/lib/schemas/transaction";
import { cn, formatCurrencyAmount, formatShortDate } from "@/lib/utils/format";
import { NumberValues } from "@/lib/constants/numbers";

export interface TransactionTableProps {
  items: TransactionRead[];
  loading: boolean;
  deletingId: string | null;
  onEdit: (transaction: TransactionRead) => void;
  onDelete: (transaction: TransactionRead) => void;
  onAddClick: () => void;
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

function getCategoryTone(category: string) {
  return CATEGORY_BADGE_TONES[category] ?? "neutral";
}

function TransactionTableSkeleton() {
  const rows = Array.from(
    { length: API_CONFIG.defaultPageSize },
    (_, index) => index,
  );

  return (
    <>
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-surface-subtle text-xs font-medium text-on-surface-subtle">
              <th className="px-4 py-3">{TABLE_HEADERS.date}</th>
              <th className="px-4 py-3">{TABLE_HEADERS.merchant}</th>
              <th className="px-4 py-3">{TABLE_HEADERS.category}</th>
              <th className="px-4 py-3">{TABLE_HEADERS.source}</th>
              <th className="px-4 py-3 text-right">{TABLE_HEADERS.amount}</th>
              <th className="px-4 py-3 text-right">{TABLE_HEADERS.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {rows.map((row) => (
              <tr key={row}>
                <td className="px-4 py-3.5">
                  <Skeleton className="h-4 w-14" />
                </td>
                <td className="px-4 py-3.5">
                  <Skeleton className="h-4 w-44" />
                </td>
                <td className="px-4 py-3.5">
                  <Skeleton className="h-5 w-24 rounded-full" />
                </td>
                <td className="px-4 py-3.5">
                  <Skeleton className="h-5 w-20 rounded-full" />
                </td>
                <td className="px-4 py-3.5">
                  <Skeleton className="ml-auto h-4 w-24" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex justify-end gap-1">
                    <Skeleton className="h-8 w-8 rounded-lg" />
                    <Skeleton className="h-8 w-8 rounded-lg" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-2.5 p-4 md:hidden">
        {rows.slice(NumberValues.zero, NumberValues.four).map((row) => (
          <div
            key={row}
            className="rounded-xl border border-border bg-surface p-3.5 flex flex-col gap-2.5"
          >
            <div className="flex justify-between gap-2">
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3.5 w-16" />
              </div>
              <Skeleton className="h-4 w-20" />
            </div>
            <div className="flex justify-between items-center pt-1">
              <div className="flex gap-1.5">
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <div className="flex gap-1">
                <Skeleton className="h-7 w-7 rounded-lg" />
                <Skeleton className="h-7 w-7 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function TransactionTable({
  items,
  loading,
  deletingId,
  onEdit,
  onDelete,
  onAddClick,
}: TransactionTableProps) {
  if (loading) {
    return <TransactionTableSkeleton />;
  }

  if (items.length === NumberValues.zero) {
    return (
      <EmptyState
        icon={<ReceiptText className="h-6 w-6" aria-hidden="true" />}
        title={EMPTY_STATE_COPY.title}
        description={EMPTY_STATE_COPY.description}
        action={
          <Button variant="primary" onClick={onAddClick}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{EMPTY_STATE_COPY.ctaLabel}</span>
          </Button>
        }
      />
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block w-full overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-surface-subtle">
              <th
                scope="col"
                aria-sort="descending"
                className="px-4 py-3 text-xs font-medium text-on-surface-subtle"
              >
                <span className="inline-flex items-center gap-1">
                  {TABLE_HEADERS.date}
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-xs font-medium text-on-surface-subtle"
              >
                {TABLE_HEADERS.merchant}
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-xs font-medium text-on-surface-subtle"
              >
                {TABLE_HEADERS.category}
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-xs font-medium text-on-surface-subtle"
              >
                {TABLE_HEADERS.source}
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-right text-xs font-medium text-on-surface-subtle"
              >
                {TABLE_HEADERS.amount}
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-right text-xs font-medium text-on-surface-subtle"
              >
                {TABLE_HEADERS.actions}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {items.map((item) => {
              const sourceMeta = SOURCE_DISPLAY[item.source];
              const isDeleting = deletingId === item.id;
              const isIncome = item.type === "income";

              return (
                <tr
                  key={item.id}
                  className="transition-colors duration-150 hover:bg-surface-subtle"
                >
                  <td className="whitespace-nowrap px-4 py-3 text-[13px] text-on-surface-muted tabular-nums">
                    {formatShortDate(item.transaction_date)}
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-on-surface">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>{item.merchant}</span>
                      {!item.is_verified ? (
                        <Badge tone="warning">Draft</Badge>
                      ) : null}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Badge tone={getCategoryTone(item.category)}>
                      {item.category}
                    </Badge>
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
                      isIncome ? "text-on-success-container" : "text-danger",
                    )}
                  >
                    {formatCurrencyAmount(
                      item.amount,
                      item.type,
                      item.currency,
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={isDeleting}
                        aria-label={`${TABLE_ACTION_LABELS.editPrefix} ${item.merchant} ${TABLE_ACTION_LABELS.transactionSuffix}`}
                        onClick={() => onEdit(item)}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="danger-ghost"
                        size="icon"
                        disabled={isDeleting}
                        aria-label={`${TABLE_ACTION_LABELS.deletePrefix} ${item.merchant} ${TABLE_ACTION_LABELS.transactionSuffix}`}
                        onClick={() => onDelete(item)}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="flex flex-col gap-2.5 p-4 md:hidden">
        {items.map((item) => {
          const sourceMeta = SOURCE_DISPLAY[item.source];
          const isDeleting = deletingId === item.id;
          const isIncome = item.type === "income";

          return (
            <article
              key={item.id}
              className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3.5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="flex items-center gap-1.5 truncate text-sm font-semibold text-on-surface">
                    <span className="truncate">{item.merchant}</span>
                    {!item.is_verified ? (
                      <Badge tone="warning">Draft</Badge>
                    ) : null}
                  </h3>
                  <p className="text-[13px] text-on-surface-subtle tabular-nums">
                    {formatShortDate(item.transaction_date)}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 text-sm font-semibold tabular-nums",
                    isIncome ? "text-on-success-container" : "text-danger",
                  )}
                >
                  {formatCurrencyAmount(item.amount, item.type, item.currency)}
                </span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone={getCategoryTone(item.category)}>
                    {item.category}
                  </Badge>
                  <Badge tone={sourceMeta.tone}>{sourceMeta.label}</Badge>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={isDeleting}
                    aria-label={`${TABLE_ACTION_LABELS.editPrefix} ${item.merchant} ${TABLE_ACTION_LABELS.transactionSuffix}`}
                    onClick={() => onEdit(item)}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="danger-ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={isDeleting}
                    aria-label={`${TABLE_ACTION_LABELS.deletePrefix} ${item.merchant} ${TABLE_ACTION_LABELS.transactionSuffix}`}
                    onClick={() => onDelete(item)}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
