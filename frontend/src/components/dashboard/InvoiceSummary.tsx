import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { INVOICE_SUMMARY_COPY } from "@/lib/constants/dashboard";
import {
  INVOICE_STATUS_DISPLAY,
  INVOICE_SUMMARY_STATUSES,
  type InvoiceStatusValue,
} from "@/lib/constants/invoices";
import { formatCurrencyWhole } from "@/lib/utils/format";
import { NumberValues } from "@/lib/constants/numbers";

export type InvoiceStatusTotals = Record<
  InvoiceStatusValue,
  { amount: number; count: number }
>;

export interface InvoiceSummaryProps {
  totals: InvoiceStatusTotals;
  loading: boolean;
}

export function InvoiceSummary({ totals, loading }: InvoiceSummaryProps) {
  return (
    <article className="flex h-full flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-sm">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-on-surface">
            {INVOICE_SUMMARY_COPY.title}
          </h2>
          <p className="text-[13px] text-on-surface-subtle">
            {INVOICE_SUMMARY_COPY.subtitle}
          </p>
        </div>
        <Link
          href={INVOICE_SUMMARY_COPY.manageHref}
          className="shrink-0 text-xs font-medium text-primary-text transition-colors duration-150 hover:underline"
        >
          {INVOICE_SUMMARY_COPY.manageLabel}
        </Link>
      </header>

      <div className="flex flex-col divide-y divide-border-subtle">
        {INVOICE_SUMMARY_STATUSES.map((status) => {
          const meta = INVOICE_STATUS_DISPLAY[status];
          const entry = totals[status];
          const unitLabel =
            entry.count === NumberValues.one
              ? meta.singularUnit
              : meta.pluralUnit;

          return (
            <div
              key={status}
              className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
            >
              <div className="flex items-center gap-2.5">
                <Badge tone={meta.tone}>{meta.label}</Badge>
                {loading ? (
                  <Skeleton className="h-4 w-16" />
                ) : (
                  <span className="text-[13px] text-on-surface-subtle tabular-nums">
                    {entry.count} {unitLabel}
                  </span>
                )}
              </div>
              {loading ? (
                <Skeleton className="h-4 w-20" />
              ) : (
                <span className="text-sm font-semibold text-on-surface tabular-nums">
                  {formatCurrencyWhole(entry.amount)}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </article>
  );
}
