import { AlertCircle, CheckCircle2, FileEdit, Send } from "lucide-react";

import {
  INVOICE_STATUS_DISPLAY,
  INVOICE_SUMMARY_STATUSES,
  INVOICES_PAGE_COPY,
  type InvoiceStatusValue,
} from "@/lib/constants/invoices";
import type { InvoiceRead } from "@/lib/schemas/invoice";
import { cn, formatCurrencyWhole } from "@/lib/utils/format";
import { NumberValues } from "@/lib/constants/numbers";

export interface InvoiceSummaryStripProps {
  items: InvoiceRead[];
}

const STATUS_ICON_CLASSES: Record<InvoiceStatusValue, string> = {
  draft: "bg-warning-container text-on-warning-container",
  sent: "bg-primary-container text-on-primary-container",
  paid: "bg-success-container text-on-success-container",
  overdue: "bg-danger-container text-on-danger-container",
};

function renderStatusIcon(status: InvoiceStatusValue) {
  if (status === "draft") {
    return <FileEdit className="h-4 w-4" aria-hidden="true" />;
  }
  if (status === "sent") {
    return <Send className="h-4 w-4" aria-hidden="true" />;
  }
  if (status === "paid") {
    return <CheckCircle2 className="h-4 w-4" aria-hidden="true" />;
  }
  return <AlertCircle className="h-4 w-4" aria-hidden="true" />;
}

export function InvoiceSummaryStrip({ items }: InvoiceSummaryStripProps) {
  const totals = items.reduce<
    Record<InvoiceStatusValue, { amount: number; count: number }>
  >(
    (accumulatorValue, item) => {
      accumulatorValue[item.status].amount += item.amount;
      accumulatorValue[item.status].count += NumberValues.one;
      return accumulatorValue;
    },
    {
      draft: { amount: NumberValues.zero, count: NumberValues.zero },
      sent: { amount: NumberValues.zero, count: NumberValues.zero },
      paid: { amount: NumberValues.zero, count: NumberValues.zero },
      overdue: { amount: NumberValues.zero, count: NumberValues.zero },
    },
  );

  return (
    <section
      aria-label={INVOICES_PAGE_COPY.summaryAriaLabel}
      className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4"
    >
      {INVOICE_SUMMARY_STATUSES.map((status) => {
        const meta = INVOICE_STATUS_DISPLAY[status];
        const summary = totals[status];
        const unitLabel =
          summary.count === NumberValues.one
            ? meta.singularUnit
            : meta.pluralUnit;

        return (
          <article
            key={status}
            className="flex h-full items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3.5 shadow-sm lg:p-4"
          >
            <div className="flex min-w-0 flex-col gap-0.5 lg:gap-1">
              <span className="text-xs font-medium text-on-surface-muted">
                {meta.label}
              </span>
              <p className="truncate text-base font-semibold text-on-surface tabular-nums lg:text-lg">
                {formatCurrencyWhole(summary.amount)}
              </p>
              <span className="hidden text-[13px] text-on-surface-subtle tabular-nums sm:inline">
                {summary.count} {unitLabel}
              </span>
            </div>
            <span
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full lg:h-9 lg:w-9",
                STATUS_ICON_CLASSES[status],
              )}
            >
              {renderStatusIcon(status)}
            </span>
          </article>
        );
      })}
    </section>
  );
}
