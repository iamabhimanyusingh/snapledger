"use client";

import { CheckCircle2, Wallet, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { NeedsReviewList } from "@/components/smart-parse/NeedsReviewList";
import { ParsedReviewForm } from "@/components/smart-parse/ParsedReviewForm";
import { ParseInputPanel } from "@/components/smart-parse/ParseInputPanel";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { API_CONFIG, API_ERRORS } from "@/lib/constants/api";
import {
  BRAND_CONFIG,
  notifyPendingReviewUpdated,
} from "@/lib/constants/navigation";
import {
  SMART_PARSE_PAGE_COPY,
  type SmartParseMode,
} from "@/lib/constants/smart-parse";
import type { SmartParseDraft } from "@/lib/schemas/smart-parse";
import type {
  TransactionCreate,
  TransactionRead,
} from "@/lib/schemas/transaction";
import { parseSmartReceipt, parseSmartText } from "@/lib/services/smart-parse";
import {
  createTransaction,
  listTransactions,
  updateTransaction,
} from "@/lib/services/transactions";
import { NumberValues } from "@/lib/constants/numbers";

export default function SmartParsePage() {
  const [mode, setMode] = useState<SmartParseMode>("sms");
  const [rawText, setRawText] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileResetTick, setFileResetTick] = useState(NumberValues.zero);

  const [extracting, setExtracting] = useState(false);
  const [draft, setDraft] = useState<SmartParseDraft | null>(null);
  const [draftVersion, setDraftVersion] = useState(NumberValues.zero);
  const [savingMode, setSavingMode] = useState<"verified" | "draft" | null>(
    null,
  );

  const [error, setError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [pendingItems, setPendingItems] = useState<TransactionRead[]>([]);
  const [loadingPending, setLoadingPending] = useState(true);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const fetchPendingItems = useCallback(async () => {
    try {
      const response = await listTransactions({
        limit: API_CONFIG.maxPageSize,
        offset: NumberValues.zero,
      });
      setPendingItems(response.items.filter((item) => !item.is_verified));
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.loadTransactionsFailed,
      );
    } finally {
      setLoadingPending(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    listTransactions({
      limit: API_CONFIG.maxPageSize,
      offset: NumberValues.zero,
    })
      .then((response) => {
        if (!cancelled) {
          setPendingItems(response.items.filter((item) => !item.is_verified));
        }
      })
      .catch((caughtError: unknown) => {
        if (!cancelled) {
          setError(
            caughtError instanceof Error
              ? caughtError.message
              : API_ERRORS.loadTransactionsFailed,
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingPending(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleExtract = async () => {
    setError(null);
    setSubmitError(null);
    setSuccessMessage(null);
    setExtracting(true);

    try {
      const extracted =
        mode === "sms"
          ? await parseSmartText(rawText)
          : selectedFile
            ? await parseSmartReceipt(selectedFile)
            : null;

      if (extracted) {
        setDraft(extracted);
        setDraftVersion((previousValue) => previousValue + NumberValues.one);
        setRawText("");
        setSelectedFile(null);
        setFileResetTick((previousValue) => previousValue + NumberValues.one);
      }
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.smartParseFailed,
      );
    } finally {
      setExtracting(false);
    }
  };

  const handleSave = async (
    payload: TransactionCreate,
    isVerified: boolean,
  ) => {
    setSubmitError(null);
    setSuccessMessage(null);
    setSavingMode(isVerified ? "verified" : "draft");

    try {
      await createTransaction(payload);
      setDraft(null);
      setSuccessMessage(
        isVerified
          ? SMART_PARSE_PAGE_COPY.savedVerifiedPrefix
          : SMART_PARSE_PAGE_COPY.savedDraftPrefix,
      );
      if (!isVerified) {
        await fetchPendingItems();
      }
      notifyPendingReviewUpdated();
    } catch (caughtError) {
      setSubmitError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.saveTransactionFailed,
      );
    } finally {
      setSavingMode(null);
    }
  };

  const handleDiscard = () => {
    setDraft(null);
    setSubmitError(null);
  };

  const handleVerify = async (transaction: TransactionRead) => {
    setVerifyingId(transaction.id);
    setError(null);
    try {
      await updateTransaction(transaction.id, { is_verified: true });
      setPendingItems((previousValue) =>
        previousValue.filter((item) => item.id !== transaction.id),
      );
      notifyPendingReviewUpdated();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.verifyTransactionFailed,
      );
    } finally {
      setVerifyingId(null);
    }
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
        <ThemeToggle compact />
      </header>

      {/* Desktop Top Header */}
      <header className="hidden min-h-16 flex-wrap items-center justify-between gap-4 border-b border-border bg-surface px-6 py-3.5 lg:flex">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-on-surface">
            {SMART_PARSE_PAGE_COPY.title}
          </h1>
          <p className="text-[13px] text-on-surface-subtle">
            {SMART_PARSE_PAGE_COPY.subtitle}
          </p>
        </div>
      </header>

      <div className="min-h-0 flex-1 lg:overflow-y-auto">
        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 p-4 lg:p-6">
          <div className="lg:hidden">
            <h1 className="text-lg font-semibold tracking-tight text-on-surface">
              {SMART_PARSE_PAGE_COPY.title}
            </h1>
            <p className="text-[13px] text-on-surface-subtle">
              {SMART_PARSE_PAGE_COPY.subtitle}
            </p>
          </div>

          {error ? (
            <ErrorAlert
              message={error}
              dismissLabel={SMART_PARSE_PAGE_COPY.dismissMessage}
              onDismiss={() => setError(null)}
            />
          ) : null}

          {successMessage ? (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success/20 bg-success-container px-4 py-3 text-sm text-on-success-container"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <p className="font-medium">{successMessage}</p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href={SMART_PARSE_PAGE_COPY.viewTransactionsHref}
                  className="font-semibold underline underline-offset-2"
                >
                  {SMART_PARSE_PAGE_COPY.viewTransactionsLabel}
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={SMART_PARSE_PAGE_COPY.dismissMessage}
                  onClick={() => setSuccessMessage(null)}
                  className="h-6 w-6 text-on-success-container hover:bg-success/10"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : null}

          {/* 2-Column Split: Input Panel + HITL Review Form */}
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
            <ParseInputPanel
              key={fileResetTick}
              mode={mode}
              onModeChange={setMode}
              rawText={rawText}
              onRawTextChange={setRawText}
              selectedFile={selectedFile}
              onFileSelect={setSelectedFile}
              extracting={extracting}
              onExtract={() => void handleExtract()}
            />

            <ParsedReviewForm
              key={draft ? `draft-${draftVersion}` : "empty"}
              draft={draft}
              extracting={extracting}
              savingMode={savingMode}
              submitError={submitError}
              onSave={handleSave}
              onDiscard={handleDiscard}
            />
          </div>

          {/* Pending AI Review Queue */}
          <NeedsReviewList
            items={pendingItems}
            loading={loadingPending}
            verifyingId={verifyingId}
            onVerify={(item) => void handleVerify(item)}
          />
        </main>
      </div>
    </>
  );
}
