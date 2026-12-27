"use client";

import { Download, Plus, Wallet } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { TransactionDrawer } from "@/components/transactions/TransactionDrawer";
import { TransactionFilters } from "@/components/transactions/TransactionFilters";
import { TransactionTable } from "@/components/transactions/TransactionTable";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { Pagination } from "@/components/ui/Pagination";
import { API_CONFIG, API_ERRORS } from "@/lib/constants/api";
import {
  BRAND_CONFIG,
  notifyPendingReviewUpdated,
} from "@/lib/constants/navigation";
import {
  DELETE_CONFIRM_COPY,
  TRANSACTION_FILTER_COPY,
  TRANSACTIONS_PAGE_COPY,
  type DateRangePresetValue,
  type TransactionTypeFilterValue,
} from "@/lib/constants/transactions";
import type {
  TransactionCreate,
  TransactionRead,
  TransactionUpdate,
} from "@/lib/schemas/transaction";
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from "@/lib/services/transactions";
import { exportTransactionsToCsv } from "@/lib/utils/csv";
import { getDateRangeBounds } from "@/lib/utils/format";
import { NumberValues } from "@/lib/constants/numbers";

export default function TransactionsPage() {
  const [items, setItems] = useState<TransactionRead[]>([]);
  const [total, setTotal] = useState(NumberValues.zero);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState<string>(
    TRANSACTION_FILTER_COPY.allCategoriesValue,
  );
  const [typeFilter, setTypeFilter] =
    useState<TransactionTypeFilterValue>("all");
  const [dateRange, setDateRange] = useState<DateRangePresetValue>("all_time");
  const [offset, setOffset] = useState(NumberValues.zero);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"create" | "edit">("create");
  const [editingTransaction, setEditingTransaction] =
    useState<TransactionRead | null>(null);
  const [drawerError, setDrawerError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<TransactionRead | null>(
    null,
  );
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setOffset(NumberValues.zero);
    }, API_CONFIG.searchDebounceMs);
    return () => window.clearTimeout(timer);
  }, [search]);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const bounds = getDateRangeBounds(dateRange);
      const response = await listTransactions({
        search: debouncedSearch || undefined,
        category:
          category !== TRANSACTION_FILTER_COPY.allCategoriesValue
            ? category
            : undefined,
        type: typeFilter !== "all" ? typeFilter : undefined,
        date_from: bounds.date_from,
        date_to: bounds.date_to,
        limit: API_CONFIG.defaultPageSize,
        offset,
      });

      setItems(response.items);
      setTotal(response.total);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.loadTransactionsFailed,
      );
      setItems([]);
      setTotal(NumberValues.zero);
    } finally {
      setLoading(false);
    }
  }, [category, dateRange, debouncedSearch, offset, typeFilter]);

  useEffect(() => {
    let cancelled = false;
    const bounds = getDateRangeBounds(dateRange);

    listTransactions({
      search: debouncedSearch || undefined,
      category:
        category !== TRANSACTION_FILTER_COPY.allCategoriesValue
          ? category
          : undefined,
      type: typeFilter !== "all" ? typeFilter : undefined,
      date_from: bounds.date_from,
      date_to: bounds.date_to,
      limit: API_CONFIG.defaultPageSize,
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
              : API_ERRORS.loadTransactionsFailed,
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
  }, [category, dateRange, debouncedSearch, offset, typeFilter]);

  const handleCategoryChange = (nextCategory: string) => {
    setLoading(true);
    setCategory(nextCategory);
    setOffset(NumberValues.zero);
  };

  const handleTypeFilterChange = (nextType: TransactionTypeFilterValue) => {
    setLoading(true);
    setTypeFilter(nextType);
    setOffset(NumberValues.zero);
  };

  const handleDateRangeChange = (nextRange: DateRangePresetValue) => {
    setLoading(true);
    setDateRange(nextRange);
    setOffset(NumberValues.zero);
  };

  const openCreateDrawer = () => {
    setDrawerMode("create");
    setEditingTransaction(null);
    setDrawerError(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (transaction: TransactionRead) => {
    setDrawerMode("edit");
    setEditingTransaction(transaction);
    setDrawerError(null);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setDrawerError(null);
  };

  const handleCreate = async (payload: TransactionCreate) => {
    setDrawerError(null);
    try {
      await createTransaction(payload);
      setDrawerOpen(false);
      setOffset(NumberValues.zero);
      await fetchTransactions();
      notifyPendingReviewUpdated();
    } catch (caughtError) {
      setDrawerError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.saveTransactionFailed,
      );
    }
  };

  const handleUpdate = async (id: string, payload: TransactionUpdate) => {
    setDrawerError(null);
    try {
      await updateTransaction(id, payload);
      setDrawerOpen(false);
      await fetchTransactions();
      notifyPendingReviewUpdated();
    } catch (caughtError) {
      setDrawerError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.saveTransactionFailed,
      );
    }
  };

  const handleDelete = (transaction: TransactionRead) => {
    setPendingDelete(transaction);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) {
      return;
    }
    const transaction = pendingDelete;
    setDeletingId(transaction.id);
    setError(null);
    try {
      await deleteTransaction(transaction.id);
      setPendingDelete(null);
      notifyPendingReviewUpdated();
      if (items.length === NumberValues.one && offset > NumberValues.zero) {
        setOffset(
          Math.max(NumberValues.zero, offset - API_CONFIG.defaultPageSize),
        );
      } else {
        await fetchTransactions();
      }
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.deleteTransactionFailed,
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCsv = () => {
    exportTransactionsToCsv(items);
  };

  return (
    <>
      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-border bg-surface px-4 lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-on-primary shadow-sm">
            <Wallet className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-on-surface">
            {BRAND_CONFIG.name}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle compact />
          <Button
            variant="secondary"
            size="icon"
            aria-label={TRANSACTIONS_PAGE_COPY.exportCsv}
            disabled={items.length === NumberValues.zero}
            onClick={handleExportCsv}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="primary" size="sm" onClick={openCreateDrawer}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{TRANSACTIONS_PAGE_COPY.addTransactionShort}</span>
          </Button>
        </div>
      </header>

      {/* Desktop Top Header */}
      <header className="hidden min-h-16 flex-wrap items-center justify-between gap-4 border-b border-border bg-surface px-6 py-3.5 lg:flex">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-on-surface">
            {TRANSACTIONS_PAGE_COPY.title}
          </h1>
          <p className="text-[13px] text-on-surface-subtle">
            {TRANSACTIONS_PAGE_COPY.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            disabled={items.length === NumberValues.zero}
            onClick={handleExportCsv}
          >
            <Download
              className="h-4 w-4 text-on-surface-muted"
              aria-hidden="true"
            />
            <span>{TRANSACTIONS_PAGE_COPY.exportCsv}</span>
          </Button>
          <Button variant="primary" onClick={openCreateDrawer}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{TRANSACTIONS_PAGE_COPY.addTransaction}</span>
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="min-h-0 flex-1 lg:overflow-y-auto">
        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 p-4 lg:p-6">
          <div className="lg:hidden">
            <h1 className="text-lg font-semibold tracking-tight text-on-surface">
              {TRANSACTIONS_PAGE_COPY.title}
            </h1>
            <p className="text-[13px] text-on-surface-subtle">
              {TRANSACTIONS_PAGE_COPY.mobileSubtitle}
            </p>
          </div>

          {error ? (
            <ErrorAlert
              message={error}
              dismissLabel={TRANSACTIONS_PAGE_COPY.dismissError}
              onDismiss={() => setError(null)}
            />
          ) : null}

          <TransactionFilters
            search={search}
            onSearchChange={setSearch}
            category={category}
            onCategoryChange={handleCategoryChange}
            typeFilter={typeFilter}
            onTypeFilterChange={handleTypeFilterChange}
            dateRange={dateRange}
            onDateRangeChange={handleDateRangeChange}
          />

          <section
            aria-label={TRANSACTIONS_PAGE_COPY.listAriaLabel}
            className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
          >
            <TransactionTable
              items={items}
              loading={loading}
              deletingId={deletingId}
              onEdit={openEditDrawer}
              onDelete={handleDelete}
              onAddClick={openCreateDrawer}
            />
            <Pagination
              total={total}
              limit={API_CONFIG.defaultPageSize}
              offset={offset}
              onPageChange={setOffset}
              disabled={loading}
            />
          </section>
        </main>
      </div>

      <TransactionDrawer
        open={drawerOpen}
        mode={drawerMode}
        transaction={editingTransaction}
        submitError={drawerError}
        onClose={closeDrawer}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete Transaction"
        description={
          pendingDelete
            ? `${DELETE_CONFIRM_COPY.messagePrefix} "${pendingDelete.merchant}"${DELETE_CONFIRM_COPY.messageSuffix}`
            : ""
        }
        confirmLabel={deletingId ? "Deleting..." : "Delete"}
        busy={deletingId !== null}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
