import { CheckCircle2, Download, Mail, Send } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  INVOICE_PREVIEW_COPY,
  INVOICE_STATUS_DISPLAY,
} from "@/lib/constants/invoices";
import type { InvoiceLineItem, InvoiceRead } from "@/lib/schemas/invoice";
import { formatCurrencyWhole, formatFullDate } from "@/lib/utils/format";
import { NumberValues } from "@/lib/constants/numbers";

export interface InvoiceDetailPreviewProps {
  invoice: InvoiceRead;
  busy: boolean;
  onMarkSent: (invoice: InvoiceRead) => void;
  onMarkPaid: (invoice: InvoiceRead) => void;
  onSend: (invoice: InvoiceRead) => void;
  onDownloadPdf: (invoice: InvoiceRead) => void;
}

export function getInvoiceLineItems(invoice: InvoiceRead): InvoiceLineItem[] {
  if (invoice.line_items && invoice.line_items.length > NumberValues.zero) {
    return invoice.line_items;
  }

  const taxMultiplier =
    NumberValues.one +
    (invoice.tax_rate || NumberValues.zero) / NumberValues.oneHundred;
  const subtotal =
    taxMultiplier > NumberValues.zero
      ? invoice.amount / taxMultiplier
      : invoice.amount;

  return [
    {
      description:
        invoice.description?.trim() ||
        INVOICE_PREVIEW_COPY.defaultLineDescription,
      qty: NumberValues.one,
      rate: Number(subtotal.toFixed(NumberValues.two)),
    },
  ];
}

export function computeInvoiceTotals(invoice: InvoiceRead): {
  items: InvoiceLineItem[];
  subtotal: number;
  taxAmount: number;
  grandTotal: number;
} {
  const items = getInvoiceLineItems(invoice);
  const taxRate = invoice.tax_rate ?? NumberValues.zero;

  if (invoice.line_items && invoice.line_items.length > NumberValues.zero) {
    const subtotal = items.reduce(
      (sum, item) => sum + item.qty * item.rate,
      NumberValues.zero,
    );
    const taxAmount = (subtotal * taxRate) / NumberValues.oneHundred;
    return {
      items,
      subtotal,
      taxAmount,
      grandTotal: subtotal + taxAmount,
    };
  }

  const grandTotal = invoice.amount;
  const subtotal =
    taxRate > NumberValues.zero
      ? grandTotal / (NumberValues.one + taxRate / NumberValues.oneHundred)
      : grandTotal;
  const taxAmount = grandTotal - subtotal;

  return { items, subtotal, taxAmount, grandTotal };
}

export function InvoiceDetailPreview({
  invoice,
  busy,
  onMarkSent,
  onMarkPaid,
  onSend,
  onDownloadPdf,
}: InvoiceDetailPreviewProps) {
  const statusMeta = INVOICE_STATUS_DISPLAY[invoice.status];
  const isSent = invoice.status === "sent";
  const isPaid = invoice.status === "paid";
  const taxRate = invoice.tax_rate ?? NumberValues.zero;
  const { items, subtotal, taxAmount, grandTotal } =
    computeInvoiceTotals(invoice);

  return (
    <section
      id="invoice-detail-drawer"
      aria-label={INVOICE_PREVIEW_COPY.sectionAriaLabel}
      className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-surface-subtle px-5 py-4 lg:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-md bg-primary-container px-2.5 py-1 font-mono text-xs font-medium text-on-primary-container">
            {invoice.invoice_number}
          </span>
          <h2 className="text-base font-semibold tracking-tight text-on-surface">
            {INVOICE_PREVIEW_COPY.title}
          </h2>
          <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={busy}
            onClick={() => onSend(invoice)}
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{INVOICE_PREVIEW_COPY.sendToClient}</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={busy || isSent || isPaid}
            onClick={() => onMarkSent(invoice)}
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{INVOICE_PREVIEW_COPY.markAsSent}</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={busy || isPaid}
            onClick={() => onMarkPaid(invoice)}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{INVOICE_PREVIEW_COPY.markAsPaid}</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onDownloadPdf(invoice)}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{INVOICE_PREVIEW_COPY.downloadPdf}</span>
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-12 lg:p-6">
        {/* Client Details */}
        <div className="flex flex-col gap-4 border-b border-border-subtle pb-4 lg:col-span-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
          <div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-on-surface-subtle">
              {INVOICE_PREVIEW_COPY.billedTo}
            </span>
            <p className="mt-1 text-base font-semibold text-on-surface">
              {invoice.client_name}
            </p>
            {invoice.client_email ? (
              <p className="text-[13px] text-on-surface-muted">
                {invoice.client_email}
              </p>
            ) : null}
            {invoice.client_address ? (
              <p className="mt-1 text-[13px] text-on-surface-subtle">
                {invoice.client_address}
              </p>
            ) : null}
            {invoice.client_gstin ? (
              <p className="mt-1 font-mono text-xs text-on-surface-subtle">
                {INVOICE_PREVIEW_COPY.gstinPrefix} {invoice.client_gstin}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-border-subtle pt-3">
            <div>
              <span className="text-xs font-medium text-on-surface-subtle">
                {INVOICE_PREVIEW_COPY.issueDate}
              </span>
              <p className="mt-0.5 text-[13px] text-on-surface tabular-nums">
                {formatFullDate(invoice.issue_date)}
              </p>
            </div>
            <div>
              <span className="text-xs font-medium text-on-surface-subtle">
                {INVOICE_PREVIEW_COPY.dueDate}
              </span>
              <p className="mt-0.5 text-[13px] text-on-surface tabular-nums">
                {formatFullDate(invoice.due_date)}
              </p>
            </div>
          </div>
        </div>

        {/* Line Items & Totals */}
        <div className="flex flex-col gap-4 lg:col-span-8">
          <div className="overflow-x-auto rounded-lg border border-border-subtle">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-surface-subtle">
                  <th
                    scope="col"
                    className="px-4 py-2 text-xs font-medium text-on-surface-subtle"
                  >
                    {INVOICE_PREVIEW_COPY.descriptionHeader}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2 text-right text-xs font-medium text-on-surface-subtle"
                  >
                    {INVOICE_PREVIEW_COPY.qtyHeader}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2 text-right text-xs font-medium text-on-surface-subtle"
                  >
                    {INVOICE_PREVIEW_COPY.rateHeader}
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2 text-right text-xs font-medium text-on-surface-subtle"
                  >
                    {INVOICE_PREVIEW_COPY.lineTotalHeader}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {items.map((item, index) => (
                  <tr key={`${item.description}-${index}`}>
                    <td className="px-4 py-2.5 text-[13px] text-on-surface">
                      {item.description}
                    </td>
                    <td className="px-4 py-2.5 text-right text-[13px] text-on-surface-muted tabular-nums">
                      {item.qty}
                    </td>
                    <td className="px-4 py-2.5 text-right text-[13px] text-on-surface-muted tabular-nums">
                      {formatCurrencyWhole(item.rate, invoice.currency)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-sm font-semibold text-on-surface tabular-nums">
                      {formatCurrencyWhole(
                        item.qty * item.rate,
                        invoice.currency,
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <dl className="flex w-full max-w-xs flex-col gap-2">
              <div className="flex items-center justify-between">
                <dt className="text-[13px] text-on-surface-muted">
                  {INVOICE_PREVIEW_COPY.subtotal}
                </dt>
                <dd className="text-[13px] text-on-surface tabular-nums">
                  {formatCurrencyWhole(subtotal, invoice.currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[13px] text-on-surface-muted">
                  {INVOICE_PREVIEW_COPY.taxPrefix} ({taxRate}%)
                </dt>
                <dd className="text-[13px] text-on-surface tabular-nums">
                  {formatCurrencyWhole(taxAmount, invoice.currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2">
                <dt className="text-sm font-semibold text-on-surface">
                  {INVOICE_PREVIEW_COPY.grandTotal}
                </dt>
                <dd className="text-lg font-semibold text-on-surface tabular-nums">
                  {formatCurrencyWhole(grandTotal, invoice.currency)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
