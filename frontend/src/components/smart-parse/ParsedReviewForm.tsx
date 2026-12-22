"use client";

import {
  AlertTriangle,
  Check,
  FileScan,
  MessageSquare,
  Save,
  Sparkles,
} from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { API_CONFIG } from "@/lib/constants/api";
import {
  getConfidenceMeta,
  REVIEW_FORM_COPY,
  SMART_PARSE_CATEGORIES,
} from "@/lib/constants/smart-parse";
import {
  CURRENCY_DEFAULTS,
  SOURCE_DISPLAY,
  TYPE_FORM_OPTIONS,
  type TransactionTypeValue,
} from "@/lib/constants/transactions";
import type { SmartParseDraft } from "@/lib/schemas/smart-parse";
import {
  transactionCreateSchema,
  type TransactionCreate,
} from "@/lib/schemas/transaction";

const CATEGORY_OPTIONS = SMART_PARSE_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

export interface ParsedReviewFormProps {
  draft: SmartParseDraft | null;
  extracting: boolean;
  savingMode: "verified" | "draft" | null;
  submitError: string | null;
  onSave: (payload: TransactionCreate, isVerified: boolean) => Promise<void>;
  onDiscard: () => void;
}

export function ParsedReviewForm({
  draft,
  extracting,
  savingMode,
  submitError,
  onSave,
  onDiscard,
}: ParsedReviewFormProps) {
  const [title, setTitle] = useState(draft?.title ?? "");
  const [amount, setAmount] = useState(
    draft && draft.amount > 0 ? String(draft.amount) : "",
  );
  const [type, setType] = useState<TransactionTypeValue>(
    draft?.type ?? "expense",
  );
  const [category, setCategory] = useState(
    draft?.category ?? SMART_PARSE_CATEGORIES[0],
  );
  const [transactionDate, setTransactionDate] = useState(
    draft?.transaction_date ?? "",
  );
  const [notes, setNotes] = useState(draft?.notes ?? "");
  const [userId, setUserId] = useState(API_CONFIG.demoUserId);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  if (extracting) {
    return (
      <section className="flex h-full flex-col gap-5 rounded-xl border border-border bg-surface p-5 shadow-sm lg:p-6">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-6 w-28 rounded-full" />
        </div>
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
        <Skeleton className="h-24 w-full rounded-lg" />
      </section>
    );
  }

  if (!draft) {
    return (
      <section className="flex h-full items-center justify-center rounded-xl border border-border bg-surface p-6 shadow-sm">
        <EmptyState
          icon={<Sparkles className="h-6 w-6" aria-hidden="true" />}
          title={REVIEW_FORM_COPY.emptyTitle}
          description={REVIEW_FORM_COPY.emptyDescription}
        />
      </section>
    );
  }

  const sourceMeta = SOURCE_DISPLAY[draft.source];
  const confidenceMeta = getConfidenceMeta(draft.ai_confidence);
  const isSaving = savingMode !== null;

  const handleTypeChange = (nextType: TransactionTypeValue) => {
    setType(nextType);
    if (nextType === "income" && category !== "Income") {
      setCategory("Income");
    } else if (nextType === "expense" && category === "Income") {
      setCategory(SMART_PARSE_CATEGORIES[0]);
    }
  };

  const handleSubmit = async (isVerified: boolean) => {
    setFieldErrors({});

    const parsed = transactionCreateSchema.safeParse({
      user_id: userId.trim(),
      type,
      merchant: title.trim(),
      amount,
      currency: draft.currency || CURRENCY_DEFAULTS.code,
      category,
      transaction_date: transactionDate,
      notes: notes.trim() ? notes.trim() : null,
      source: draft.source,
      is_verified: isVerified,
      ai_confidence: draft.ai_confidence,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    await onSave(parsed.data, isVerified);
  };

  return (
    <section
      aria-label={REVIEW_FORM_COPY.title}
      className="flex h-full flex-col justify-between gap-6 rounded-xl border border-border bg-surface p-5 shadow-sm lg:p-6"
    >
      <div className="flex flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold tracking-tight text-on-surface">
            {REVIEW_FORM_COPY.title}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={confidenceMeta.tone} className="tabular-nums">
              {confidenceMeta.label}
            </Badge>
            <Badge tone={sourceMeta.tone}>
              {draft.source === "sms_ai" ? (
                <MessageSquare className="h-3 w-3" aria-hidden="true" />
              ) : (
                <FileScan className="h-3 w-3" aria-hidden="true" />
              )}
              <span>{sourceMeta.label}</span>
            </Badge>
          </div>
        </header>

        {/* Amber AI Draft Warning Banner */}
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-lg border border-warning/30 bg-warning-container px-3.5 py-2.5 text-on-warning-container"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="text-xs font-medium">
            {REVIEW_FORM_COPY.warningBanner}
          </p>
        </div>

        {submitError ? <ErrorAlert message={submitError} /> : null}

        <div className="flex flex-col gap-4">
          <Input
            id="sp-title"
            label={REVIEW_FORM_COPY.titleFieldLabel}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            error={fieldErrors.merchant}
            required
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="sp-amount"
              type="number"
              step="0.01"
              min="0.01"
              label={REVIEW_FORM_COPY.amountFieldLabel}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              error={fieldErrors.amount}
              required
            />

            <div>
              <span className="mb-1.5 block text-xs font-medium text-on-surface-muted">
                {REVIEW_FORM_COPY.typeFieldLabel}
              </span>
              <SegmentedControl
                ariaLabel={REVIEW_FORM_COPY.typeFieldLabel}
                options={TYPE_FORM_OPTIONS}
                value={type}
                onChange={handleTypeChange}
                fullWidth
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="sp-date"
              type="date"
              label={REVIEW_FORM_COPY.dateFieldLabel}
              value={transactionDate}
              onChange={(event) => setTransactionDate(event.target.value)}
              error={fieldErrors.transaction_date}
              required
            />

            <Select
              id="sp-category"
              label={REVIEW_FORM_COPY.categoryFieldLabel}
              options={CATEGORY_OPTIONS}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              error={fieldErrors.category}
            />
          </div>

          <div>
            <label
              htmlFor="sp-notes"
              className="mb-1.5 block text-xs font-medium text-on-surface-muted"
            >
              {REVIEW_FORM_COPY.notesFieldLabel}
            </label>
            <textarea
              id="sp-notes"
              rows={2}
              maxLength={500}
              placeholder={REVIEW_FORM_COPY.notesPlaceholder}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className="w-full resize-none rounded-lg border border-border bg-surface px-3 py-2 text-sm text-on-surface tabular-nums placeholder:text-on-surface-subtle transition-colors duration-150 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
            {fieldErrors.notes ? (
              <p className="mt-1 text-xs text-danger" role="alert">
                {fieldErrors.notes}
              </p>
            ) : null}
          </div>

          <Input
            id="sp-user-id"
            label={REVIEW_FORM_COPY.userIdFieldLabel}
            placeholder={REVIEW_FORM_COPY.userIdPlaceholder}
            helperText={REVIEW_FORM_COPY.userIdHelper}
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
            error={fieldErrors.user_id}
            required
          />
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border-subtle pt-4">
        <Button variant="secondary" disabled={isSaving} onClick={onDiscard}>
          {REVIEW_FORM_COPY.discardButton}
        </Button>
        <Button
          variant="secondary"
          disabled={isSaving}
          onClick={() => void handleSubmit(false)}
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>
            {savingMode === "draft"
              ? REVIEW_FORM_COPY.saving
              : REVIEW_FORM_COPY.saveDraftButton}
          </span>
        </Button>
        <Button
          variant="primary"
          disabled={isSaving}
          onClick={() => void handleSubmit(true)}
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          <span>
            {savingMode === "verified"
              ? REVIEW_FORM_COPY.saving
              : REVIEW_FORM_COPY.confirmButton}
          </span>
        </Button>
      </footer>
    </section>
  );
}
