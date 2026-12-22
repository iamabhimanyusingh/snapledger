import {
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { API_CONFIG } from "@/lib/constants/api";
import {
  INVOICE_ACTION_LABELS,
  INVOICE_EMPTY_STATE_COPY,
  INVOICE_STATUS_DISPLAY,
  INVOICE_TABLE_HEADERS,
} from "@/lib/constants/invoices";
import type { InvoiceRead } from "@/lib/schemas/invoice";
import {
  cn,
  formatCurrencyWhole,
  formatFullDate,
  formatShortDate,
} from "@/lib/utils/format";

export interface InvoiceTableProps {
  items: InvoiceRead[];
  selectedId: string | null;
  loading: boolean;
  busyId: string | null;
  onSelect: (invoice: InvoiceRead) => void;
  onMarkPaid: (invoice: InvoiceRead) => void;
  onDownloadPdf: (invoice: InvoiceRead) => void;
  onEdit: (invoice: InvoiceRead) => void;
  onDelete: (invoice: InvoiceRead) => void;
  onCreateClick: () => void;
}

function InvoiceTableSkeleton() {
  const rows = Array.from(
    { length: Math.min(API_CONFIG.invoicesPageSize, 5) },
    (_, i) => i,
  );

  return (
    <>
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-surface-subtle text-xs font-medium text-on-surface-subtle">
              <th className="px-4 py-3">
                {INVOICE_TABLE_HEADERS.invoiceNumber}
              </th>
              <th className="px-4 py-3">{INVOICE_TABLE_HEADERS.client}</th>
              <th className="px-4 py-3">{INVOICE_TABLE_HEADERS.issueDate}</th>
              <th className="px-4 py-3">{INVOICE_TABLE_HEADERS.dueDate}</th>
              <th className="px-4 py-3">{INVOICE_TABLE_HEADERS.status}</th>
              <th className="px-4 py-3 text-right">
                {INVOICE_TABLE_HEADERS.amount}
              </th>
              <th className="px-4 py-3 text-right">
                {INVOICE_TABLE_HEADERS.actions}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {rows.map((row) => (
              <tr key={row}>
                <td className="px-4 py-3.5">
                  <Skeleton className="h-4 w-24" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-col gap-1.5">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3.5 w-32" />
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <Skeleton className="h-4 w-24" />
                </td>
                <td className="px-4 py-3.5">
                  <Skeleton className="h-4 w-24" />
                </td>
                <td className="px-4 py-3.5">
                  <Skeleton className="h-5 w-16 rounded-full" />
                </td>
                <td className="px-4 py-3.5">
                  <Skeleton className="ml-auto h-4 w-20" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex justify-end gap-1">
                    <Skeleton className="h-8 w-8 rounded-lg" />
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
        {rows.slice(0, 4).map((row) => (
          <div
            key={row}
            className="flex flex-col gap-2.5 rounded-xl border border-border bg-surface p-3.5"
          >
            <div className="flex justify-between gap-2">
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-4 w-36" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>
            <div className="flex items-center justify-between pt-1">
              <Skeleton className="h-5 w-28 rounded-full" />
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

export function InvoiceTable({
  items,
  selectedId,
  loading,
  busyId,
  onSelect,
  onMarkPaid,
  onDownloadPdf,
  onEdit,
  onDelete,
  onCreateClick,
}: InvoiceTableProps) {
  if (loading) {
    return <InvoiceTableSkeleton />;
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<FileText className="h-6 w-6" aria-hidden="true" />}
        title={INVOICE_EMPTY_STATE_COPY.title}
        description={INVOICE_EMPTY_STATE_COPY.description}
        action={
          <Button variant="primary" onClick={onCreateClick}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{INVOICE_EMPTY_STATE_COPY.ctaLabel}</span>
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
                className="px-4 py-3 text-xs font-medium text-on-surface-subtle"
              >
                {INVOICE_TABLE_HEADERS.invoiceNumber}
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-xs font-medium text-on-surface-subtle"
              >
                {INVOICE_TABLE_HEADERS.client}
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-xs font-medium text-on-surface-subtle"
              >
                {INVOICE_TABLE_HEADERS.issueDate}
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-xs font-medium text-on-surface-subtle"
              >
                {INVOICE_TABLE_HEADERS.dueDate}
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-xs font-medium text-on-surface-subtle"
              >
                {INVOICE_TABLE_HEADERS.status}
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-right text-xs font-medium text-on-surface-subtle"
              >
                {INVOICE_TABLE_HEADERS.amount}
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-right text-xs font-medium text-on-surface-subtle"
              >
                {INVOICE_TABLE_HEADERS.actions}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {items.map((invoice) => {
              const statusMeta = INVOICE_STATUS_DISPLAY[invoice.status];
              const isPaid = invoice.status === "paid";
              const isOverdue = invoice.status === "overdue";
              const isSelected = selectedId === invoice.id;
              const isBusy = busyId === invoice.id;

              return (
                <tr
                  key={invoice.id}
                  onClick={() => onSelect(invoice)}
                  className={cn(
                    "cursor-pointer transition-colors duration-150",
                    isSelected
                      ? "bg-primary-container/30 hover:bg-primary-container/40"
                      : "hover:bg-surface-subtle",
                  )}
                >
                  <td className="whitespace-nowrap px-4 py-3">
                    <span
                      className={cn(
                        "font-mono text-xs font-medium",
                        isSelected ? "text-primary-text" : "text-on-surface",
                      )}
                    >
                      {invoice.invoice_number}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-semibold text-on-surface">
                      {invoice.client_name}
                    </p>
                    {invoice.client_email ? (
                      <p className="text-[13px] text-on-surface-subtle">
                        {invoice.client_email}
                      </p>
                    ) : null}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-[13px] text-on-surface-muted tabular-nums">
                    {formatFullDate(invoice.issue_date)}
                  </td>
                  <td
                    className={cn(
                      "whitespace-nowrap px-4 py-3 text-[13px] tabular-nums",
                      isOverdue
                        ? "font-medium text-danger"
                        : "text-on-surface-muted",
                    )}
                  >
                    {formatFullDate(invoice.due_date)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-semibold text-on-surface tabular-nums">
                    {formatCurrencyWhole(invoice.amount, invoice.currency)}
                  </td>
                  <td
                    className="whitespace-nowrap px-4 py-3 text-right"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <div className="inline-flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`${INVOICE_ACTION_LABELS.viewAriaPrefix} ${invoice.invoice_number}`}
                        onClick={() => onSelect(invoice)}
                        className={cn(
                          isSelected &&
                            "bg-primary-container text-on-primary-container hover:bg-primary-container",
                        )}
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={isPaid || isBusy}
                        aria-label={`${INVOICE_ACTION_LABELS.markPaidAriaPrefix} ${invoice.invoice_number} ${INVOICE_ACTION_LABELS.markPaidAriaSuffix}`}
                        onClick={() => onMarkPaid(invoice)}
                        className={cn(
                          isPaid
                            ? "bg-success-container text-on-success-container opacity-100"
                            : "hover:bg-success-container hover:text-on-success-container",
                        )}
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`${INVOICE_ACTION_LABELS.downloadAriaPrefix} ${invoice.invoice_number}`}
                        onClick={() => onDownloadPdf(invoice)}
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={isBusy}
                        aria-label={`${INVOICE_ACTION_LABELS.editAriaPrefix} ${invoice.invoice_number}`}
                        onClick={() => onEdit(invoice)}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="danger-ghost"
                        size="icon"
                        disabled={isBusy}
                        aria-label={`${INVOICE_ACTION_LABELS.deleteAriaPrefix} ${invoice.invoice_number}`}
                        onClick={() => onDelete(invoice)}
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
        {items.map((invoice) => {
          const statusMeta = INVOICE_STATUS_DISPLAY[invoice.status];
          const isPaid = invoice.status === "paid";
          const isSelected = selectedId === invoice.id;
          const isBusy = busyId === invoice.id;

          return (
            <article
              key={invoice.id}
              onClick={() => onSelect(invoice)}
              className={cn(
                "flex cursor-pointer flex-col gap-2 rounded-xl border bg-surface p-3.5 shadow-sm transition-colors duration-150",
                isSelected ? "border-primary/50" : "border-border",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span
                    className={cn(
                      "font-mono text-xs font-medium",
                      isSelected
                        ? "text-primary-text"
                        : "text-on-surface-subtle",
                    )}
                  >
                    {invoice.invoice_number}
                  </span>
                  <h3 className="truncate text-sm font-semibold text-on-surface">
                    {invoice.client_name}
                  </h3>
                </div>
                <span className="shrink-0 text-sm font-semibold text-on-surface tabular-nums">
                  {formatCurrencyWhole(invoice.amount, invoice.currency)}
                </span>
              </div>

              <div
                className="flex items-center justify-between pt-1"
                onClick={(event) => event.stopPropagation()}
              >
                <Badge tone={statusMeta.tone}>
                  {statusMeta.label} · {formatShortDate(invoice.due_date)}
                </Badge>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "h-7 w-7",
                      isPaid &&
                        "bg-success-container text-on-success-container opacity-100",
                    )}
                    disabled={isPaid || isBusy}
                    aria-label={`${INVOICE_ACTION_LABELS.markPaidAriaPrefix} ${invoice.invoice_number} ${INVOICE_ACTION_LABELS.markPaidAriaSuffix}`}
                    onClick={() => onMarkPaid(invoice)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    aria-label={`${INVOICE_ACTION_LABELS.downloadAriaPrefix} ${invoice.invoice_number}`}
                    onClick={() => onDownloadPdf(invoice)}
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={isBusy}
                    aria-label={`${INVOICE_ACTION_LABELS.editAriaPrefix} ${invoice.invoice_number}`}
                    onClick={() => onEdit(invoice)}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="danger-ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={isBusy}
                    aria-label={`${INVOICE_ACTION_LABELS.deleteAriaPrefix} ${invoice.invoice_number}`}
                    onClick={() => onDelete(invoice)}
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
