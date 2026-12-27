"use client";

import { CheckCircle2, Download, Loader2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { API_CONFIG, API_ERRORS } from "@/lib/constants/api";
import { DATA_EXPORT_COPY, SETTINGS_PAGE_COPY } from "@/lib/constants/settings";
import { listInvoices } from "@/lib/services/invoices";
import { listTransactions } from "@/lib/services/transactions";
import { exportInvoicesToCsv, exportTransactionsToCsv } from "@/lib/utils/csv";
import { NumberValues } from "@/lib/constants/numbers";

export function DataExportCard() {
  const [exportingTransactions, setExportingTransactions] = useState(false);
  const [exportingInvoices, setExportingInvoices] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleExportTransactions = async () => {
    setError(null);
    setSuccessMessage(null);
    setExportingTransactions(true);

    try {
      const response = await listTransactions({
        limit: API_CONFIG.maxPageSize,
        offset: NumberValues.zero,
      });
      exportTransactionsToCsv(response.items);
      setSuccessMessage(
        `${DATA_EXPORT_COPY.exportedTransactionsPrefix} ${response.items.length} ${DATA_EXPORT_COPY.exportedTransactionsSuffix}`,
      );
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.exportTransactionsFailed,
      );
    } finally {
      setExportingTransactions(false);
    }
  };

  const handleExportInvoices = async () => {
    setError(null);
    setSuccessMessage(null);
    setExportingInvoices(true);

    try {
      const response = await listInvoices({
        limit: API_CONFIG.maxPageSize,
        offset: NumberValues.zero,
      });
      exportInvoicesToCsv(response.items);
      setSuccessMessage(
        `${DATA_EXPORT_COPY.exportedInvoicesPrefix} ${response.items.length} ${DATA_EXPORT_COPY.exportedInvoicesSuffix}`,
      );
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.exportInvoicesFailed,
      );
    } finally {
      setExportingInvoices(false);
    }
  };

  return (
    <section
      aria-label={DATA_EXPORT_COPY.title}
      className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
    >
      <header className="border-b border-border px-5 py-4 lg:px-6 lg:py-5">
        <h2 className="text-base font-semibold tracking-tight text-on-surface">
          {DATA_EXPORT_COPY.title}
        </h2>
        <p className="mt-0.5 text-[13px] text-on-surface-subtle">
          {DATA_EXPORT_COPY.subtitle}
        </p>
      </header>

      <div className="flex flex-col gap-4 p-5 lg:p-6">
        {error ? (
          <ErrorAlert
            message={error}
            dismissLabel={SETTINGS_PAGE_COPY.dismissMessage}
            onDismiss={() => setError(null)}
          />
        ) : null}

        {successMessage ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg border border-success/20 bg-success-container px-3.5 py-2.5 text-xs font-medium text-on-success-container"
          >
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-success"
              aria-hidden="true"
            />
            <span>{successMessage}</span>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface-subtle px-4 py-3.5">
          <div>
            <p className="text-sm font-semibold text-on-surface">
              {DATA_EXPORT_COPY.transactionsTitle}
            </p>
            <p className="text-[13px] text-on-surface-subtle">
              {DATA_EXPORT_COPY.transactionsDescription}
            </p>
          </div>
          <Button
            variant="secondary"
            disabled={exportingTransactions}
            onClick={() => void handleExportTransactions()}
          >
            {exportingTransactions ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {exportingTransactions
                ? DATA_EXPORT_COPY.exporting
                : DATA_EXPORT_COPY.transactionsButton}
            </span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface-subtle px-4 py-3.5">
          <div>
            <p className="text-sm font-semibold text-on-surface">
              {DATA_EXPORT_COPY.invoicesTitle}
            </p>
            <p className="text-[13px] text-on-surface-subtle">
              {DATA_EXPORT_COPY.invoicesDescription}
            </p>
          </div>
          <Button
            variant="secondary"
            disabled={exportingInvoices}
            onClick={() => void handleExportInvoices()}
          >
            {exportingInvoices ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {exportingInvoices
                ? DATA_EXPORT_COPY.exporting
                : DATA_EXPORT_COPY.invoicesButton}
            </span>
          </Button>
        </div>
      </div>
    </section>
  );
}
