"use client";

import { useCallback, useEffect, useState } from "react";

import { InvoiceDrawer } from "@/components/invoices/InvoiceDrawer";
import { InvoiceHeader } from "@/components/invoices/InvoiceHeader";
import { InvoiceSummaryStrip } from "@/components/invoices/InvoiceSummaryStrip";
import { InvoiceTable } from "@/components/invoices/InvoiceTable";
import { InvoiceTabs } from "@/components/invoices/InvoiceTabs";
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
  InvoiceUpdate,
} from "@/lib/schemas/invoice";
import {
  createInvoice,
  deleteInvoice,
  listInvoices,
  markInvoicePaid,
  updateInvoice,
} from "@/lib/services/invoices";

export default function InvoicesPage() {
  const [items, setItems] = useState<InvoiceRead[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<InvoiceStatusFilterValue>("all");
  const [offset, setOffset] = useState(0);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"create" | "edit">("create");
  const [editingInvoice, setEditingInvoice] = useState<InvoiceRead | null>(
    null,
  );
  const [drawerError, setDrawerError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setOffset(0);
    }, API_CONFIG.searchDebounceMs);
    return () => window.clearTimeout(timer);
  }, [search]);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await listInvoices({
        user_id: API_CONFIG.demoUserId || undefined,
        status: statusFilter !== "all" ? statusFilter : undefined,
        search: debouncedSearch || undefined,
        limit: API_CONFIG.invoicesPageSize,
        offset,
      });
      setItems(response.items);
      setTotal(response.total);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : API_ERRORS.loadInvoicesFailed,
      );
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, offset, statusFilter]);

  useEffect(() => {
    let cancelled = false;

    listInvoices({
      user_id: API_CONFIG.demoUserId || undefined,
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
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : API_ERRORS.loadInvoicesFailed,
          );
          setItems([]);
          setTotal(0);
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
    setOffset(0);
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
      await createInvoice(payload);
      setDrawerOpen(false);
      setOffset(0);
      await fetchInvoices();
    } catch (err) {
      setDrawerError(
        err instanceof Error ? err.message : API_ERRORS.saveInvoiceFailed,
      );
    }
  };

  const handleUpdate = async (id: string, payload: InvoiceUpdate) => {
    setDrawerError(null);
    try {
      await updateInvoice(id, payload);
      setDrawerOpen(false);
      await fetchInvoices();
    } catch (err) {
      setDrawerError(
        err instanceof Error ? err.message : API_ERRORS.saveInvoiceFailed,
      );
    }
  };

  const handleMarkPaid = async (invoice: InvoiceRead) => {
    setBusyId(invoice.id);
    setError(null);
    try {
      await markInvoicePaid(invoice.id);
      await fetchInvoices();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : API_ERRORS.updateInvoiceStatusFailed,
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (invoice: InvoiceRead) => {
    const confirmed = window.confirm(
      `${INVOICE_DELETE_CONFIRM_COPY.messagePrefix} "${invoice.invoice_number}"${INVOICE_DELETE_CONFIRM_COPY.messageSuffix}`,
    );
    if (!confirmed) {
      return;
    }

    setBusyId(invoice.id);
    setError(null);
    try {
      await deleteInvoice(invoice.id);
      if (items.length === 1 && offset > 0) {
        setOffset(Math.max(0, offset - API_CONFIG.invoicesPageSize));
      } else {
        await fetchInvoices();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : API_ERRORS.deleteInvoiceFailed,
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <InvoiceHeader onCreateClick={openCreateDrawer} />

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
            loading={loading}
            busyId={busyId}
            onMarkPaid={handleMarkPaid}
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
      </main>

      <InvoiceDrawer
        open={drawerOpen}
        mode={drawerMode}
        invoice={editingInvoice}
        submitError={drawerError}
        onClose={closeDrawer}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />
    </>
  );
}
