"use client";

import { useState } from "react";

import {
  INVOICE_FORM_ID,
  InvoiceForm,
} from "@/components/invoices/InvoiceForm";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { INVOICE_DRAWER_COPY } from "@/lib/constants/invoices";
import type {
  InvoiceCreate,
  InvoiceRead,
  InvoiceUpdate,
} from "@/lib/schemas/invoice";

export interface InvoiceDrawerProps {
  open: boolean;
  mode: "create" | "edit";
  invoice?: InvoiceRead | null;
  submitError?: string | null;
  onClose: () => void;
  onCreate: (payload: InvoiceCreate) => Promise<void>;
  onUpdate: (id: string, payload: InvoiceUpdate) => Promise<void>;
}

export function InvoiceDrawer({
  open,
  mode,
  invoice,
  submitError,
  onClose,
  onCreate,
  onUpdate,
}: InvoiceDrawerProps) {
  const [submitting, setSubmitting] = useState(false);

  const title =
    mode === "create"
      ? INVOICE_DRAWER_COPY.createTitle
      : INVOICE_DRAWER_COPY.editTitle;
  const subtitle =
    mode === "create"
      ? INVOICE_DRAWER_COPY.createSubtitle
      : INVOICE_DRAWER_COPY.editSubtitle;
  const submitLabel = submitting
    ? INVOICE_DRAWER_COPY.saving
    : mode === "create"
      ? INVOICE_DRAWER_COPY.createSubmit
      : INVOICE_DRAWER_COPY.updateSubmit;

  const formKey = mode === "edit" && invoice ? invoice.id : "create";

  return (
    <Drawer
      open={open}
      title={title}
      subtitle={subtitle}
      closeAriaLabel={INVOICE_DRAWER_COPY.closeAriaLabel}
      onClose={onClose}
      footer={
        <div className="flex items-center justify-end gap-2.5">
          <Button variant="secondary" disabled={submitting} onClick={onClose}>
            {INVOICE_DRAWER_COPY.cancel}
          </Button>
          <Button
            type="submit"
            form={INVOICE_FORM_ID}
            variant="primary"
            disabled={submitting}
          >
            {submitLabel}
          </Button>
        </div>
      }
    >
      <InvoiceForm
        key={formKey}
        mode={mode}
        initialData={invoice}
        submitError={submitError}
        onCreate={onCreate}
        onUpdate={onUpdate}
        onSubmittingChange={setSubmitting}
      />
    </Drawer>
  );
}
