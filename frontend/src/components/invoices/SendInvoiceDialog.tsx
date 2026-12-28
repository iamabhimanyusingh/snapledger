"use client";

import { Loader2, Mail, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { Input } from "@/components/ui/Input";
import { API_ERRORS } from "@/lib/constants/api";
import { INVOICE_SEND_DIALOG_COPY } from "@/lib/constants/invoices";
import { NumberValues } from "@/lib/constants/numbers";
import {
  invoiceSendRequestSchema,
  type InvoiceRead,
  type InvoiceSendRequest,
} from "@/lib/schemas/invoice";
import { formatCurrencyWhole, formatFullDate } from "@/lib/utils/format";

export interface SendInvoiceDialogProps {
  open: boolean;
  invoice: InvoiceRead | null;
  onClose: () => void;
  onSend: (invoiceId: string, payload: InvoiceSendRequest) => Promise<void>;
}

function SendInvoiceDialogBody({
  invoice,
  onClose,
  onSend,
}: {
  invoice: InvoiceRead;
  onClose: () => void;
  onSend: (invoiceId: string, payload: InvoiceSendRequest) => Promise<void>;
}) {
  const [toEmail, setToEmail] = useState(invoice.client_email ?? "");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !sending) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sending, onClose]);

  const clearFieldError = (field: string) => {
    setFieldErrors((previousValue) => {
      if (!previousValue[field]) {
        return previousValue;
      }
      const next = { ...previousValue };
      delete next[field];
      return next;
    });
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) {
      return;
    }

    setFieldErrors({});
    setSubmitError(null);

    const parsed = invoiceSendRequestSchema.safeParse({
      to_email: toEmail,
      message: message.trim() || undefined,
    });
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

    setSending(true);
    try {
      await onSend(invoice.id, parsed.data);
      onClose();
    } catch (caughtError) {
      setSubmitError(
        caughtError instanceof Error
          ? caughtError.message
          : API_ERRORS.sendInvoiceFailed,
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="send-invoice-title"
    >
      <div
        className="fixed inset-0 bg-on-surface/40 backdrop-blur-[1px]"
        onClick={sending ? undefined : onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 flex w-full max-w-md flex-col gap-5 rounded-2xl border border-border bg-surface p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3
                id="send-invoice-title"
                className="text-base font-semibold text-on-surface"
              >
                {INVOICE_SEND_DIALOG_COPY.title}
              </h3>
              <p className="mt-0.5 text-xs text-on-surface-subtle">
                {INVOICE_SEND_DIALOG_COPY.subtitle}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            disabled={sending}
            aria-label={INVOICE_SEND_DIALOG_COPY.closeAriaLabel}
            onClick={onClose}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-3 rounded-xl border border-border bg-surface-subtle p-3.5 text-xs">
          <div>
            <span className="text-on-surface-subtle">
              {INVOICE_SEND_DIALOG_COPY.invoiceNumberLabel}
            </span>
            <p className="mt-0.5 font-mono font-semibold text-on-surface">
              {invoice.invoice_number}
            </p>
          </div>
          <div>
            <span className="text-on-surface-subtle">
              {INVOICE_SEND_DIALOG_COPY.amountLabel}
            </span>
            <p className="mt-0.5 font-semibold text-on-surface tabular-nums">
              {formatCurrencyWhole(invoice.amount, invoice.currency)}
            </p>
          </div>
          <div>
            <span className="text-on-surface-subtle">
              {INVOICE_SEND_DIALOG_COPY.dueDateLabel}
            </span>
            <p className="mt-0.5 font-medium text-on-surface tabular-nums">
              {formatFullDate(invoice.due_date)}
            </p>
          </div>
        </div>

        {submitError ? <ErrorAlert message={submitError} /> : null}

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
          noValidate
        >
          <Input
            id="send-invoice-email"
            type="email"
            label={INVOICE_SEND_DIALOG_COPY.emailLabel}
            placeholder={INVOICE_SEND_DIALOG_COPY.emailPlaceholder}
            value={toEmail}
            onChange={(event) => {
              setToEmail(event.target.value);
              clearFieldError("to_email");
            }}
            error={fieldErrors.to_email}
            required
          />

          <div>
            <label
              htmlFor="send-invoice-message"
              className="mb-1.5 block text-xs font-medium text-on-surface-muted"
            >
              {INVOICE_SEND_DIALOG_COPY.messageLabel}
            </label>
            <textarea
              id="send-invoice-message"
              rows={NumberValues.three}
              maxLength={NumberValues.oneThousand}
              placeholder={INVOICE_SEND_DIALOG_COPY.messagePlaceholder}
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);
                clearFieldError("message");
              }}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-on-surface placeholder:text-on-surface-subtle transition-colors duration-150 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={sending}
              onClick={onClose}
            >
              {INVOICE_SEND_DIALOG_COPY.cancel}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={sending}
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Mail className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {sending
                  ? INVOICE_SEND_DIALOG_COPY.sending
                  : INVOICE_SEND_DIALOG_COPY.submit}
              </span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SendInvoiceDialog({
  open,
  invoice,
  onClose,
  onSend,
}: SendInvoiceDialogProps) {
  if (!open || !invoice) {
    return null;
  }

  return (
    <SendInvoiceDialogBody
      key={invoice.id}
      invoice={invoice}
      onClose={onClose}
      onSend={onSend}
    />
  );
}
