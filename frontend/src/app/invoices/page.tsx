"use client";

import { CheckCircle2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  computeInvoiceTotals,
  InvoiceDetailPreview,
} from "@/components/invoices/InvoiceDetailPreview";
import { InvoiceDrawer } from "@/components/invoices/InvoiceDrawer";
import { InvoiceHeader } from "@/components/invoices/InvoiceHeader";
import { InvoiceSummaryStrip } from "@/components/invoices/InvoiceSummaryStrip";
import { InvoiceTable } from "@/components/invoices/InvoiceTable";
import { InvoiceTabs } from "@/components/invoices/InvoiceTabs";
import { SendInvoiceDialog } from "@/components/invoices/SendInvoiceDialog";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { Pagination } from "@/components/ui/Pagination";
import { API_CONFIG, API_ERRORS } from "@/lib/constants/api";
import {
  INVOICE_DELETE_CONFIRM_COPY,
  INVOICES_PAGE_COPY,
  type InvoiceStatusFilterValue,
} from "@/lib/constants/invoices";
import type {
  InvoiceCreate,
  InvoiceRead,
  InvoiceSendRequest,
  InvoiceUpdate,
} from "@/lib/schemas/invoice";
import {
  createInvoice,
  deleteInvoice,
  listInvoices,
  markInvoicePaid,
  sendInvoiceEmail,
  updateInvoice,
} from "@/lib/services/invoices";
import { formatCurrencyWhole, formatFullDate } from "@/lib/utils/format";
import { NumberValues } from "@/lib/constants/numbers";

function openPrintableInvoice(invoice: InvoiceRead) {
  const { items, subtotal, taxAmount, grandTotal } =
    computeInvoiceTotals(invoice);
  const taxRate = invoice.tax_rate ?? NumberValues.zero;

  const rowsHtml = items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;">${item.description}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;">${item.qty}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;">${formatCurrencyWhole(item.rate, invoice.currency)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;">${formatCurrencyWhole(item.qty * item.rate, invoice.currency)}</td>
      </tr>`,
    )
    .join("");

  const win = window.open("", "_blank", "width=820,height=900");
  if (!win) {
    return;
  }

  win.document.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${invoice.invoice_number} — SnapLedger</title>
  </head>
  <body style="font-family:Inter,system-ui,sans-serif;color:#0f172a;padding:40px;max-width:720px;margin:0 auto;">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:32px;">
      <div>
        <h1 style="margin:0;font-size:22px;color:#4f46e5;">SnapLedger</h1>
        <p style="margin:4px 0 0;color:#64748b;font-size:13px;">Invoice ${invoice.invoice_number}</p>
      </div>
      <div style="text-align:right;font-size:13px;color:#475569;">
        <div><strong>Issue Date:</strong> ${formatFullDate(invoice.issue_date)}</div>
        <div><strong>Due Date:</strong> ${formatFullDate(invoice.due_date)}</div>
        <div><strong>Status:</strong> ${invoice.status.toUpperCase()}</div>
      </div>
    </div>
    <div style="margin-bottom:24px;padding:16px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;">
      <div style="font-size:11px;text-transform:uppercase;color:#64748b;margin-bottom:4px;">Billed To</div>
      <div style="font-size:15px;font-weight:600;">${invoice.client_name}</div>
      ${invoice.client_email ? `<div style="font-size:13px;color:#475569;">${invoice.client_email}</div>` : ""}
      ${invoice.client_address ? `<div style="font-size:13px;color:#64748b;">${invoice.client_address}</div>` : ""}
      ${invoice.client_gstin ? `<div style="font-size:12px;color:#64748b;font-family:monospace;">GSTIN: ${invoice.client_gstin}</div>` : ""}
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:24px;">
      <thead>
        <tr style="background:#f8fafc;border-bottom:2px solid #e2e8f0;text-align:left;color:#64748b;">
          <th style="padding:10px 12px;">Description</th>
          <th style="padding:10px 12px;text-align:right;">Qty</th>
          <th style="padding:10px 12px;text-align:right;">Rate</th>
          <th style="padding:10px 12px;text-align:right;">Line Total</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <div style="margin-left:auto;max-width:260px;font-size:13px;">
      <div style="display:flex;justify-content:space-between;padding:4px 0;"><span style="color:#64748b;">Subtotal</span><span>${formatCurrencyWhole(subtotal, invoice.currency)}</span></div>
      <div style="display:flex;justify-content:space-between;padding:4px 0;"><span style="color:#64748b;">GST / Tax (${taxRate}%)</span><span>${formatCurrencyWhole(taxAmount, invoice.currency)}</span></div>
      <div style="display:flex;justify-content:space-between;padding:10px 0;margin-top:6px;border-top:2px solid #e2e8f0;font-size:16px;font-weight:700;"><span>Grand Total</span><span>${formatCurrencyWhole(grandTotal, invoice.currency)}</span></div>
    </div>
    <script>window.onload = function(){ window.print(); }</script>
  </body>
</html>`);
  win.document.close();
}

export default function InvoicesPage() {
  const [items, setItems] = useState<InvoiceRead[]>([]);
  const [total, setTotal] = useState(NumberValues.zero);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<InvoiceStatusFilterValue>("all");
  const [offset, setOffset] = useState(NumberValues.zero);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"create" | "edit">("create");
  const [editingInvoice, setEditingInvoice] = useState<InvoiceRead | null>(
    null,
  );
  const [drawerError, setDrawerError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<InvoiceRead | null>(null);
  const [sendingInvoice, setSendingInvoice] = useState<InvoiceRead | null>(
    null,
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const selectedInvoice = useMemo(() => {
    if (items.length === NumberValues.zero) {
      return null;
    }
    return (
      items.find((item) => item.id === selectedId) ?? items[NumberValues.zero]
    );
  }, [items, selectedId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setOffset(NumberValues.zero);
    }, API_CONFIG.searchDebounceMs);
    return () => window.clearTimeout(timer);
  }, [search]);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await listInvoices({
        status: statusFilter !== "all" ? statusFilter : undefined,
        search: debouncedSearch || undefined,
        limit: API_CONFIG.invoicesPageSize,
        offset,
      });
      setItems(response.items);
      setTotal(response.total);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.loadInvoicesFailed,
      );
      setItems([]);
      setTotal(NumberValues.zero);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, offset, statusFilter]);

  useEffect(() => {
    let cancelled = false;

    listInvoices({
      status: statusFilter !== "all" ? statusFilter : undefined,
      search: debouncedSearch || undefined,
      limit: API_CONFIG.invoicesPageSize,
      offset,
    })
      .then((response) => {
        if (!cancelled) {
          setItems(response.items);
          setTotal(response.total);
          setError(null);
        }
      })
      .catch((caughtError: unknown) => {
        if (!cancelled) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : API_ERRORS.loadInvoicesFailed,
          );
          setItems([]);
          setTotal(NumberValues.zero);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, offset, statusFilter]);

  const handleStatusFilterChange = (nextStatus: InvoiceStatusFilterValue) => {
    setLoading(true);
    setStatusFilter(nextStatus);
    setOffset(NumberValues.zero);
  };

  const openCreateDrawer = () => {
    setDrawerMode("create");
    setEditingInvoice(null);
    setDrawerError(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (invoice: InvoiceRead) => {
    setDrawerMode("edit");
    setEditingInvoice(invoice);
    setDrawerError(null);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setDrawerError(null);
  };

  const handleCreate = async (payload: InvoiceCreate) => {
    setDrawerError(null);
    try {
      const created = await createInvoice(payload);
      setDrawerOpen(false);
      setSelectedId(created.id);
      setOffset(NumberValues.zero);
      await fetchInvoices();
    } catch (caughtError) {
      setDrawerError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.saveInvoiceFailed,
      );
    }
  };

  const handleUpdate = async (id: string, payload: InvoiceUpdate) => {
    setDrawerError(null);
    try {
      await updateInvoice(id, payload);
      setDrawerOpen(false);
      await fetchInvoices();
    } catch (caughtError) {
      setDrawerError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.saveInvoiceFailed,
      );
    }
  };

  const handleMarkSent = async (invoice: InvoiceRead) => {
    setBusyId(invoice.id);
    setError(null);
    try {
      await updateInvoice(invoice.id, { status: "sent" });
      await fetchInvoices();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.updateInvoiceStatusFailed,
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkPaid = async (invoice: InvoiceRead) => {
    setBusyId(invoice.id);
    setError(null);
    try {
      await markInvoicePaid(invoice.id);
      await fetchInvoices();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.updateInvoiceStatusFailed,
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = (invoice: InvoiceRead) => {
    setPendingDelete(invoice);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) {
      return;
    }
    const invoice = pendingDelete;
    setBusyId(invoice.id);
    setError(null);
    try {
      await deleteInvoice(invoice.id);
      setPendingDelete(null);
      if (selectedId === invoice.id) {
        setSelectedId(null);
      }
      if (items.length === NumberValues.one && offset > NumberValues.zero) {
        setOffset(
          Math.max(NumberValues.zero, offset - API_CONFIG.invoicesPageSize),
        );
      } else {
        await fetchInvoices();
      }
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.deleteInvoiceFailed,
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleSendEmail = async (
    invoiceId: string,
    payload: InvoiceSendRequest,
  ) => {
    setError(null);
    setSuccessMessage(null);
    const response = await sendInvoiceEmail(invoiceId, payload);
    setItems((previousItems) =>
      previousItems.map((item) =>
        item.id === response.invoice.id ? response.invoice : item,
      ),
    );
    setSuccessMessage(response.message);
  };

  return (
    <>
      <InvoiceHeader onCreateClick={openCreateDrawer} />

      <div className="min-h-0 flex-1 lg:overflow-y-auto">
        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 p-4 lg:p-6">
          <div className="lg:hidden">
            <h1 className="text-lg font-semibold tracking-tight text-on-surface">
              {INVOICES_PAGE_COPY.title}
            </h1>
            <p className="text-[13px] text-on-surface-subtle">
              {INVOICES_PAGE_COPY.mobileSubtitle}
            </p>
          </div>

          {error ? (
            <ErrorAlert
              message={error}
              dismissLabel={INVOICES_PAGE_COPY.dismissError}
              onDismiss={() => setError(null)}
            />
          ) : null}

          {successMessage ? (
            <div
              role="status"
              className="flex items-center justify-between gap-3 rounded-xl border border-success/20 bg-success-container px-4 py-3 text-sm font-medium text-on-success-container"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>{successMessage}</span>
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={INVOICES_PAGE_COPY.dismissError}
                onClick={() => setSuccessMessage(null)}
                className="h-6 w-6 text-on-success-container hover:bg-success/10"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          ) : null}

          <InvoiceSummaryStrip items={items} />

          <InvoiceTabs
            search={search}
            onSearchChange={setSearch}
            statusFilter={statusFilter}
            onStatusFilterChange={handleStatusFilterChange}
          />

          <section
            aria-label={INVOICES_PAGE_COPY.listAriaLabel}
            className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
          >
            <InvoiceTable
              items={items}
              selectedId={selectedInvoice?.id ?? null}
              loading={loading}
              busyId={busyId}
              onSelect={(invoice) => setSelectedId(invoice.id)}
              onSend={(invoice) => setSendingInvoice(invoice)}
              onDownloadPdf={openPrintableInvoice}
              onEdit={openEditDrawer}
              onDelete={handleDelete}
              onCreateClick={openCreateDrawer}
            />
            <Pagination
              total={total}
              limit={API_CONFIG.invoicesPageSize}
              offset={offset}
              onPageChange={setOffset}
              disabled={loading}
            />
          </section>

          {selectedInvoice ? (
            <InvoiceDetailPreview
              invoice={selectedInvoice}
              busy={busyId === selectedInvoice.id}
              onMarkSent={handleMarkSent}
              onMarkPaid={handleMarkPaid}
              onSend={(invoice) => setSendingInvoice(invoice)}
              onDownloadPdf={openPrintableInvoice}
            />
          ) : null}
        </main>
      </div>

      <InvoiceDrawer
        open={drawerOpen}
        mode={drawerMode}
        invoice={editingInvoice}
        submitError={drawerError}
        onClose={closeDrawer}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />

      <SendInvoiceDialog
        open={sendingInvoice !== null}
        invoice={sendingInvoice}
        onClose={() => setSendingInvoice(null)}
        onSend={handleSendEmail}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete Invoice"
        description={
          pendingDelete
            ? `${INVOICE_DELETE_CONFIRM_COPY.messagePrefix} "${pendingDelete.invoice_number}"${INVOICE_DELETE_CONFIRM_COPY.messageSuffix}`
            : ""
        }
        confirmLabel={busyId ? "Deleting..." : "Delete"}
        busy={busyId !== null}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
