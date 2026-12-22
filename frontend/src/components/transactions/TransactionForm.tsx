"use client";

import { useState, type FormEvent } from "react";

import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Select } from "@/components/ui/Select";
import { API_CONFIG } from "@/lib/constants/api";
import {
  CURRENCY_DEFAULTS,
  FORM_FIELDS,
  SOURCE_FORM_OPTIONS,
  TRANSACTION_CATEGORIES,
  TYPE_FORM_OPTIONS,
  type TransactionSourceValue,
  type TransactionTypeValue,
} from "@/lib/constants/transactions";
import {
  transactionCreateSchema,
  transactionUpdateSchema,
  type TransactionCreate,
  type TransactionRead,
  type TransactionUpdate,
} from "@/lib/schemas/transaction";
import { toIsoDateString } from "@/lib/utils/format";

export const TRANSACTION_FORM_ID = "transaction-drawer-form";

const CATEGORY_SELECT_OPTIONS = TRANSACTION_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

export interface TransactionFormProps {
  mode: "create" | "edit";
  initialData?: TransactionRead | null;
  submitError?: string | null;
  onCreate: (payload: TransactionCreate) => Promise<void>;
  onUpdate: (id: string, payload: TransactionUpdate) => Promise<void>;
  onSubmittingChange?: (submitting: boolean) => void;
}

export function TransactionForm({
  mode,
  initialData,
  submitError,
  onCreate,
  onUpdate,
  onSubmittingChange,
}: TransactionFormProps) {
  const [type, setType] = useState<TransactionTypeValue>(
    initialData?.type ?? "expense",
  );
  const [merchant, setMerchant] = useState(initialData?.merchant ?? "");
  const [amount, setAmount] = useState(
    initialData ? String(initialData.amount) : "",
  );
  const [currency, setCurrency] = useState(
    initialData?.currency ?? CURRENCY_DEFAULTS.code,
  );
  const [category, setCategory] = useState(
    initialData?.category ?? TRANSACTION_CATEGORIES[1],
  );
  const [transactionDate, setTransactionDate] = useState(
    initialData?.transaction_date ?? toIsoDateString(new Date()),
  );
  const [source, setSource] = useState<TransactionSourceValue>(
    initialData?.source ?? "manual",
  );
  const [notes, setNotes] = useState(initialData?.notes ?? "");
  const [userId, setUserId] = useState(
    initialData?.user_id ?? API_CONFIG.demoUserId,
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleTypeChange = (nextType: TransactionTypeValue) => {
    setType(nextType);
    if (nextType === "income" && category !== "Income") {
      setCategory("Income");
    } else if (nextType === "expense" && category === "Income") {
      setCategory(TRANSACTION_CATEGORIES[1]);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});

    const rawPayload = {
      type,
      merchant: merchant.trim(),
      amount,
      currency: currency.trim().toUpperCase(),
      category,
      transaction_date: transactionDate,
      source,
      notes: notes.trim() ? notes.trim() : null,
      ...(mode === "create" ? { user_id: userId.trim() } : {}),
    };

    const schema =
      mode === "create" ? transactionCreateSchema : transactionUpdateSchema;
    const parsed = schema.safeParse(rawPayload);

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

    onSubmittingChange?.(true);
    try {
      if (mode === "create") {
        await onCreate(parsed.data as TransactionCreate);
      } else if (initialData) {
        await onUpdate(initialData.id, parsed.data as TransactionUpdate);
      }
    } finally {
      onSubmittingChange?.(false);
    }
  };

  return (
    <form
      id={TRANSACTION_FORM_ID}
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
      noValidate
    >
      {submitError ? <ErrorAlert message={submitError} /> : null}

      <div>
        <span className="mb-1.5 block text-xs font-medium text-on-surface-muted">
          {FORM_FIELDS.type.label}
        </span>
        <SegmentedControl
          ariaLabel={FORM_FIELDS.type.label}
          options={TYPE_FORM_OPTIONS}
          value={type}
          onChange={handleTypeChange}
          fullWidth
        />
      </div>

      <Input
        id="tx-merchant"
        label={FORM_FIELDS.merchant.label}
        placeholder={FORM_FIELDS.merchant.placeholder}
        value={merchant}
        onChange={(event) => setMerchant(event.target.value)}
        error={fieldErrors.merchant}
        required
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Input
            id="tx-amount"
            type="number"
            step="0.01"
            min="0.01"
            label={FORM_FIELDS.amount.label}
            placeholder={FORM_FIELDS.amount.placeholder}
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            error={fieldErrors.amount}
            required
          />
        </div>
        <Input
          id="tx-currency"
          label={FORM_FIELDS.currency.label}
          placeholder={FORM_FIELDS.currency.placeholder}
          maxLength={3}
          value={currency}
          onChange={(event) => setCurrency(event.target.value.toUpperCase())}
          error={fieldErrors.currency}
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Select
          id="tx-category"
          label={FORM_FIELDS.category.label}
          placeholder={FORM_FIELDS.category.placeholder}
          options={CATEGORY_SELECT_OPTIONS}
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          error={fieldErrors.category}
        />
        <Input
          id="tx-date"
          type="date"
          label={FORM_FIELDS.transactionDate.label}
          value={transactionDate}
          onChange={(event) => setTransactionDate(event.target.value)}
          error={fieldErrors.transaction_date}
          required
        />
      </div>

      <Select
        id="tx-source"
        label={FORM_FIELDS.source.label}
        options={SOURCE_FORM_OPTIONS}
        value={source}
        onChange={(event) =>
          setSource(event.target.value as TransactionSourceValue)
        }
        error={fieldErrors.source}
      />

      <div>
        <label
          htmlFor="tx-notes"
          className="mb-1.5 block text-xs font-medium text-on-surface-muted"
        >
          {FORM_FIELDS.notes.label}
        </label>
        <textarea
          id="tx-notes"
          rows={3}
          maxLength={500}
          placeholder={FORM_FIELDS.notes.placeholder}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-on-surface placeholder:text-on-surface-subtle transition-colors duration-150 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
        {fieldErrors.notes ? (
          <p className="mt-1 text-xs text-danger" role="alert">
            {fieldErrors.notes}
          </p>
        ) : null}
      </div>

      {mode === "create" ? (
        <Input
          id="tx-user-id"
          label={FORM_FIELDS.userId.label}
          placeholder={FORM_FIELDS.userId.placeholder}
          helperText={FORM_FIELDS.userId.helper}
          value={userId}
          onChange={(event) => setUserId(event.target.value)}
          error={fieldErrors.user_id}
          required
        />
      ) : null}
    </form>
  );
}
