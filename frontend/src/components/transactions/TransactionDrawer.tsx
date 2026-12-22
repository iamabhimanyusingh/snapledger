"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import {
  TRANSACTION_FORM_ID,
  TransactionForm,
} from "@/components/transactions/TransactionForm";
import { DRAWER_COPY } from "@/lib/constants/transactions";
import type {
  TransactionCreate,
  TransactionRead,
  TransactionUpdate,
} from "@/lib/schemas/transaction";

export interface TransactionDrawerProps {
  open: boolean;
  mode: "create" | "edit";
  transaction?: TransactionRead | null;
  submitError?: string | null;
  onClose: () => void;
  onCreate: (payload: TransactionCreate) => Promise<void>;
  onUpdate: (id: string, payload: TransactionUpdate) => Promise<void>;
}

export function TransactionDrawer({
  open,
  mode,
  transaction,
  submitError,
  onClose,
  onCreate,
  onUpdate,
}: TransactionDrawerProps) {
  const [submitting, setSubmitting] = useState(false);

  const title =
    mode === "create" ? DRAWER_COPY.createTitle : DRAWER_COPY.editTitle;
  const subtitle =
    mode === "create" ? DRAWER_COPY.createSubtitle : DRAWER_COPY.editSubtitle;
  const submitLabel = submitting
    ? DRAWER_COPY.saving
    : mode === "create"
      ? DRAWER_COPY.createSubmit
      : DRAWER_COPY.updateSubmit;

  const formKey = mode === "edit" && transaction ? transaction.id : "create";

  return (
    <Drawer
      open={open}
      title={title}
      subtitle={subtitle}
      closeAriaLabel={DRAWER_COPY.closeAriaLabel}
      onClose={onClose}
      footer={
        <div className="flex items-center justify-end gap-2.5">
          <Button variant="secondary" disabled={submitting} onClick={onClose}>
            {DRAWER_COPY.cancel}
          </Button>
          <Button
            type="submit"
            form={TRANSACTION_FORM_ID}
            variant="primary"
            disabled={submitting}
          >
            {submitLabel}
          </Button>
        </div>
      }
    >
      <TransactionForm
        key={formKey}
        mode={mode}
        initialData={transaction}
        submitError={submitError}
        onCreate={onCreate}
        onUpdate={onUpdate}
        onSubmittingChange={setSubmitting}
      />
    </Drawer>
  );
}
