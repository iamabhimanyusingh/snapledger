"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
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
  type InvoiceLineItem,
  type InvoiceRead,
  type InvoiceUpdate,
} from "@/lib/schemas/invoice";
import { toIsoDateString } from "@/lib/utils/format";
import { NumberValues } from "@/lib/constants/numbers";

export const INVOICE_FORM_ID = "invoice-drawer-form";

function getDefaultDueDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + NumberValues.fourteen);
  return toIsoDateString(date);
}

interface EditableLineItem {
  description: string;
  qty: string;
  rate: string;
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
  const [clientAddress, setClientAddress] = useState(
    initialData?.client_address ?? "",
  );
  const [clientGstin, setClientGstin] = useState(
    initialData?.client_gstin ?? "",
  );
  const [amount, setAmount] = useState(
    initialData ? String(initialData.amount) : "",
  );
  const [taxRate, setTaxRate] = useState(
    initialData?.tax_rate !== undefined ? String(initialData.tax_rate) : "18",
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
  const [lineItems, setLineItems] = useState<EditableLineItem[]>(() =>
    (initialData?.line_items ?? []).map((item) => ({
      description: item.description,
      qty: String(item.qty),
      rate: String(item.rate),
    })),
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const addLineItem = () => {
    setLineItems((previousValue) => [
      ...previousValue,
      { description: "", qty: "1", rate: "" },
    ]);
  };

  const updateLineItem = (
    index: number,
    key: keyof EditableLineItem,
    value: string,
  ) => {
    setLineItems((previousValue) =>
      previousValue.map((item, idx) =>
        idx === index ? { ...item, [key]: value } : item,
      ),
    );
  };

  const removeLineItem = (index: number) => {
    setLineItems((previousValue) =>
      previousValue.filter((_, idx) => idx !== index),
    );
  };

  const computeTotalFromItems = (items: EditableLineItem[], tax: string) => {
    const subtotal = items.reduce((sum, item) => {
      const q = Number(item.qty);
      const r = Number(item.rate);
      if (
        Number.isFinite(q) &&
        q > NumberValues.zero &&
        Number.isFinite(r) &&
        r >= NumberValues.zero
      ) {
        return sum + q * r;
      }
      return sum;
    }, NumberValues.zero);
    const rate = Number(tax);
    const taxMultiplier =
      Number.isFinite(rate) && rate >= NumberValues.zero
        ? NumberValues.one + rate / NumberValues.oneHundred
        : NumberValues.one;
    return Number((subtotal * taxMultiplier).toFixed(NumberValues.two));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});

    const cleanedItems: InvoiceLineItem[] = lineItems
      .filter((item) => item.description.trim() && item.rate.trim())
      .map((item) => ({
        description: item.description.trim(),
        qty: Number(item.qty) || NumberValues.one,
        rate: Number(item.rate) || NumberValues.zero,
      }));

    const resolvedAmount =
      cleanedItems.length > NumberValues.zero
        ? computeTotalFromItems(lineItems, taxRate)
        : amount;

    const rawPayload = {
      invoice_number: invoiceNumber.trim(),
      client_name: clientName.trim(),
      client_email: clientEmail.trim() ? clientEmail.trim() : null,
      client_address: clientAddress.trim() ? clientAddress.trim() : null,
      client_gstin: clientGstin.trim() ? clientGstin.trim() : null,
      amount: resolvedAmount,
      tax_rate: taxRate.trim() ? Number(taxRate) : NumberValues.zero,
      currency: currency.trim().toUpperCase(),
      status,
      issue_date: issueDate,
      due_date: dueDate,
      description: description.trim() ? description.trim() : null,
      line_items: cleanedItems.length > NumberValues.zero ? cleanedItems : null,
    };

    const schema =
      mode === "create" ? invoiceCreateSchema : invoiceUpdateSchema;
    const parsed = schema.safeParse(rawPayload);

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[NumberValues.zero] ?? "form");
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input
          id="inv-client-address"
          label={INVOICE_FORM_FIELDS.clientAddress.label}
          placeholder={INVOICE_FORM_FIELDS.clientAddress.placeholder}
          value={clientAddress}
          onChange={(event) => setClientAddress(event.target.value)}
        />
        <Input
          id="inv-client-gstin"
          label={INVOICE_FORM_FIELDS.clientGstin.label}
          placeholder={INVOICE_FORM_FIELDS.clientGstin.placeholder}
          value={clientGstin}
          onChange={(event) => setClientGstin(event.target.value.toUpperCase())}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Input
          id="inv-amount"
          type="number"
          step="0.01"
          min="0.01"
          label={INVOICE_FORM_FIELDS.amount.label}
          placeholder={INVOICE_FORM_FIELDS.amount.placeholder}
          value={
            lineItems.some(
              (item) => item.description.trim() && item.rate.trim(),
            )
              ? String(computeTotalFromItems(lineItems, taxRate))
              : amount
          }
          onChange={(event) => setAmount(event.target.value)}
          disabled={lineItems.some(
            (item) => item.description.trim() && item.rate.trim(),
          )}
          error={fieldErrors.amount}
          required
        />
        <Input
          id="inv-tax-rate"
          type="number"
          step="0.1"
          min="0"
          max="100"
          label={INVOICE_FORM_FIELDS.taxRate.label}
          placeholder={INVOICE_FORM_FIELDS.taxRate.placeholder}
          value={taxRate}
          onChange={(event) => setTaxRate(event.target.value)}
        />
        <Input
          id="inv-currency"
          label={INVOICE_FORM_FIELDS.currency.label}
          placeholder={INVOICE_FORM_FIELDS.currency.placeholder}
          maxLength={NumberValues.three}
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

      {/* Line Items Editor */}
      <div className="flex flex-col gap-2 rounded-lg border border-border-subtle bg-surface-subtle p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-on-surface-muted">
            {INVOICE_FORM_FIELDS.lineItems.label}
          </span>
          <Button variant="ghost" size="sm" onClick={addLineItem}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{INVOICE_FORM_FIELDS.lineItems.addButton}</span>
          </Button>
        </div>

        {lineItems.map((item, index) => (
          <div key={index} className="grid grid-cols-12 items-center gap-2">
            <div className="col-span-6">
              <input
                type="text"
                placeholder={
                  INVOICE_FORM_FIELDS.lineItems.descriptionPlaceholder
                }
                value={item.description}
                onChange={(event) =>
                  updateLineItem(index, "description", event.target.value)
                }
                className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-on-surface placeholder:text-on-surface-subtle focus:border-primary focus:outline-none"
              />
            </div>
            <div className="col-span-2">
              <input
                type="number"
                min="1"
                step="1"
                placeholder={INVOICE_FORM_FIELDS.lineItems.qtyPlaceholder}
                value={item.qty}
                onChange={(event) =>
                  updateLineItem(index, "qty", event.target.value)
                }
                className="w-full rounded-lg border border-border bg-surface px-2 py-1.5 text-right text-xs text-on-surface tabular-nums focus:border-primary focus:outline-none"
              />
            </div>
            <div className="col-span-3">
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder={INVOICE_FORM_FIELDS.lineItems.ratePlaceholder}
                value={item.rate}
                onChange={(event) =>
                  updateLineItem(index, "rate", event.target.value)
                }
                className="w-full rounded-lg border border-border bg-surface px-2 py-1.5 text-right text-xs text-on-surface tabular-nums focus:border-primary focus:outline-none"
              />
            </div>
            <div className="col-span-1 flex justify-end">
              <Button
                variant="danger-ghost"
                size="icon"
                className="h-7 w-7"
                aria-label={INVOICE_FORM_FIELDS.lineItems.removeAria}
                onClick={() => removeLineItem(index)}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        ))}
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
          rows={NumberValues.two}
          maxLength={NumberValues.oneThousand}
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
    </form>
  );
}
