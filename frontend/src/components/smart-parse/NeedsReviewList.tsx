import { CheckCircle2, FileScan, MessageSquare, SquarePen } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { NEEDS_REVIEW_COPY } from "@/lib/constants/smart-parse";
import {
  CATEGORY_BADGE_TONES,
  SOURCE_DISPLAY,
  TABLE_HEADERS,
  type TransactionSourceValue,
} from "@/lib/constants/transactions";
import type { TransactionRead } from "@/lib/schemas/transaction";
import { cn, formatCurrencyAmount, formatShortDate } from "@/lib/utils/format";
import { NumberValues } from "@/lib/constants/numbers";

export interface NeedsReviewListProps {
  items: TransactionRead[];
  loading: boolean;
  verifyingId: string | null;
  onVerify: (transaction: TransactionRead) => void;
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

export function NeedsReviewList({
  items,
  loading,
  verifyingId,
  onVerify,
}: NeedsReviewListProps) {
  return (
    <section
      aria-label={NEEDS_REVIEW_COPY.title}
      className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-on-surface">
            {NEEDS_REVIEW_COPY.title}
          </h2>
          <p className="text-[13px] text-on-surface-subtle">
            {NEEDS_REVIEW_COPY.subtitle}
          </p>
        </div>
        {!loading ? (
          <Badge
            tone={items.length > NumberValues.zero ? "warning" : "success"}
            className="tabular-nums"
          >
            {items.length}
          </Badge>
        ) : null}
      </header>

      {loading ? (
        <div className="divide-y divide-border-subtle">
          {Array.from({ length: NumberValues.two }, (_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 px-5 py-3.5"
            >
              <div className="flex items-center gap-4">
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-44" />
              </div>
              <Skeleton className="h-8 w-20 rounded-lg" />
            </div>
          ))}
        </div>
      ) : items.length === NumberValues.zero ? (
        <EmptyState
          icon={
            <CheckCircle2 className="h-6 w-6 text-success" aria-hidden="true" />
          }
          title={NEEDS_REVIEW_COPY.emptyTitle}
          description={NEEDS_REVIEW_COPY.emptyDescription}
        />
      ) : (
        <>
          <div className="hidden md:block w-full overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-surface-subtle">
                  <th className="px-4 py-2.5 text-xs font-medium text-on-surface-subtle">
                    {TABLE_HEADERS.date}
                  </th>
                  <th className="px-4 py-2.5 text-xs font-medium text-on-surface-subtle">
                    {TABLE_HEADERS.merchant}
                  </th>
                  <th className="px-4 py-2.5 text-xs font-medium text-on-surface-subtle">
                    {TABLE_HEADERS.category}
                  </th>
                  <th className="px-4 py-2.5 text-xs font-medium text-on-surface-subtle">
                    {TABLE_HEADERS.source}
                  </th>
                  <th className="px-4 py-2.5 text-right text-xs font-medium text-on-surface-subtle">
                    {TABLE_HEADERS.amount}
                  </th>
                  <th className="px-4 py-2.5 text-right text-xs font-medium text-on-surface-subtle">
                    {TABLE_HEADERS.actions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {items.map((item) => {
                  const sourceMeta = SOURCE_DISPLAY[item.source];
                  const categoryTone =
                    CATEGORY_BADGE_TONES[item.category] ?? "neutral";
                  const isIncome = item.type === "income";
                  const isVerifying = verifyingId === item.id;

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
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={isVerifying}
                          aria-label={`${NEEDS_REVIEW_COPY.verifyAriaPrefix} ${item.merchant}`}
                          onClick={() => onVerify(item)}
                          className="hover:border-success/30 hover:bg-success-container hover:text-on-success-container"
                        >
                          <CheckCircle2
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>
                            {isVerifying
                              ? NEEDS_REVIEW_COPY.verifyingButton
                              : NEEDS_REVIEW_COPY.verifyButton}
                          </span>
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <ul className="divide-y divide-border-subtle md:hidden">
            {items.map((item) => {
              const sourceMeta = SOURCE_DISPLAY[item.source];
              const isIncome = item.type === "income";
              const isVerifying = verifyingId === item.id;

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
                      {formatShortDate(item.transaction_date)} ·{" "}
                      {sourceMeta.label}
                    </p>
                    <p
                      className={cn(
                        "mt-0.5 text-sm font-semibold tabular-nums",
                        isIncome ? "text-on-success-container" : "text-danger",
                      )}
                    >
                      {formatCurrencyAmount(
                        item.amount,
                        item.type,
                        item.currency,
                      )}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={isVerifying}
                    aria-label={`${NEEDS_REVIEW_COPY.verifyAriaPrefix} ${item.merchant}`}
                    onClick={() => onVerify(item)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isVerifying
                        ? NEEDS_REVIEW_COPY.verifyingButton
                        : NEEDS_REVIEW_COPY.verifyButton}
                    </span>
                  </Button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
