"use client";

import { useState, type FormEvent } from "react";

import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { API_CONFIG } from "@/lib/constants/api";
import {
  INVOICE_FORM_FIELDS,
  INVOICE_STATUS_FORM_OPTIONS,
  type InvoiceStatusValue,
} from "@/lib/constants/invoices";
import { CURRENCY_DEFAULTS } from "@/lib/constants/transactions";
import {
  invoiceCreateSchema,
  invoiceUpdateSchema,
  type InvoiceCreate,
  type InvoiceRead,
  type InvoiceUpdate,
} from "@/lib/schemas/invoice";
import { toIsoDateString } from "@/lib/utils/format";

export const INVOICE_FORM_ID = "invoice-drawer-form";

function getDefaultDueDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 14);
  return toIsoDateString(date);
}

export interface InvoiceFormProps {
  mode: "create" | "edit";
  initialData?: InvoiceRead | null;
  submitError?: string | null;
  onCreate: (payload: InvoiceCreate) => Promise<void>;
  onUpdate: (id: string, payload: InvoiceUpdate) => Promise<void>;
  onSubmittingChange?: (submitting: boolean) => void;
}

export function InvoiceForm({
  mode,
  initialData,
  submitError,
  onCreate,
  onUpdate,
  onSubmittingChange,
}: InvoiceFormProps) {
  const [invoiceNumber, setInvoiceNumber] = useState(
    initialData?.invoice_number ?? "",
  );
  const [clientName, setClientName] = useState(initialData?.client_name ?? "");
  const [clientEmail, setClientEmail] = useState(
    initialData?.client_email ?? "",
  );
  const [amount, setAmount] = useState(
    initialData ? String(initialData.amount) : "",
  );
  const [currency, setCurrency] = useState(
    initialData?.currency ?? CURRENCY_DEFAULTS.code,
  );
  const [status, setStatus] = useState<InvoiceStatusValue>(
    initialData?.status ?? "draft",
  );
  const [issueDate, setIssueDate] = useState(
    initialData?.issue_date ?? toIsoDateString(new Date()),
  );
  const [dueDate, setDueDate] = useState(
    initialData?.due_date ?? getDefaultDueDate(),
  );
  const [description, setDescription] = useState(
    initialData?.description ?? "",
  );
  const [userId, setUserId] = useState(
    initialData?.user_id ?? API_CONFIG.demoUserId,
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});

    const rawPayload = {
      invoice_number: invoiceNumber.trim(),
      client_name: clientName.trim(),
      client_email: clientEmail.trim() ? clientEmail.trim() : null,
      amount,
      currency: currency.trim().toUpperCase(),
      status,
      issue_date: issueDate,
      due_date: dueDate,
      description: description.trim() ? description.trim() : null,
      ...(mode === "create" ? { user_id: userId.trim() } : {}),
    };

    const schema =
      mode === "create" ? invoiceCreateSchema : invoiceUpdateSchema;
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
        await onCreate(parsed.data as InvoiceCreate);
      } else if (initialData) {
        await onUpdate(initialData.id, parsed.data as InvoiceUpdate);
      }
    } finally {
      onSubmittingChange?.(false);
    }
  };

  return (
    <form
      id={INVOICE_FORM_ID}
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
      noValidate
    >
      {submitError ? <ErrorAlert message={submitError} /> : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input
          id="inv-number"
          label={INVOICE_FORM_FIELDS.invoiceNumber.label}
          placeholder={INVOICE_FORM_FIELDS.invoiceNumber.placeholder}
          value={invoiceNumber}
          onChange={(event) => setInvoiceNumber(event.target.value)}
          error={fieldErrors.invoice_number}
          required
        />
        <Select
          id="inv-status"
          label={INVOICE_FORM_FIELDS.status.label}
          options={INVOICE_STATUS_FORM_OPTIONS}
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as InvoiceStatusValue)
          }
          error={fieldErrors.status}
        />
      </div>

      <Input
        id="inv-client-name"
        label={INVOICE_FORM_FIELDS.clientName.label}
        placeholder={INVOICE_FORM_FIELDS.clientName.placeholder}
        value={clientName}
        onChange={(event) => setClientName(event.target.value)}
        error={fieldErrors.client_name}
        required
      />

      <Input
        id="inv-client-email"
        type="email"
        label={INVOICE_FORM_FIELDS.clientEmail.label}
        placeholder={INVOICE_FORM_FIELDS.clientEmail.placeholder}
        value={clientEmail}
        onChange={(event) => setClientEmail(event.target.value)}
        error={fieldErrors.client_email}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Input
            id="inv-amount"
            type="number"
            step="0.01"
            min="0.01"
            label={INVOICE_FORM_FIELDS.amount.label}
            placeholder={INVOICE_FORM_FIELDS.amount.placeholder}
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            error={fieldErrors.amount}
            required
          />
        </div>
        <Input
          id="inv-currency"
          label={INVOICE_FORM_FIELDS.currency.label}
          placeholder={INVOICE_FORM_FIELDS.currency.placeholder}
          maxLength={3}
          value={currency}
          onChange={(event) => setCurrency(event.target.value.toUpperCase())}
          error={fieldErrors.currency}
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input
          id="inv-issue-date"
          type="date"
          label={INVOICE_FORM_FIELDS.issueDate.label}
          value={issueDate}
          onChange={(event) => setIssueDate(event.target.value)}
          error={fieldErrors.issue_date}
          required
        />
        <Input
          id="inv-due-date"
          type="date"
          label={INVOICE_FORM_FIELDS.dueDate.label}
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
          error={fieldErrors.due_date}
          required
        />
      </div>

      <div>
        <label
          htmlFor="inv-description"
          className="mb-1.5 block text-xs font-medium text-on-surface-muted"
        >
          {INVOICE_FORM_FIELDS.description.label}
        </label>
        <textarea
          id="inv-description"
          rows={3}
          maxLength={1000}
          placeholder={INVOICE_FORM_FIELDS.description.placeholder}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-on-surface placeholder:text-on-surface-subtle transition-colors duration-150 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
        {fieldErrors.description ? (
          <p className="mt-1 text-xs text-danger" role="alert">
            {fieldErrors.description}
          </p>
        ) : null}
      </div>

      {mode === "create" ? (
        <Input
          id="inv-user-id"
          label={INVOICE_FORM_FIELDS.userId.label}
          placeholder={INVOICE_FORM_FIELDS.userId.placeholder}
          helperText={INVOICE_FORM_FIELDS.userId.helper}
          value={userId}
          onChange={(event) => setUserId(event.target.value)}
          error={fieldErrors.user_id}
          required
        />
      ) : null}
    </form>
  );
}
