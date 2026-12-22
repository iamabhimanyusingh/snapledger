"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { Input } from "@/components/ui/Input";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import {
  CATEGORY_COLOR_SWATCHES,
  CATEGORY_DRAWER_COPY,
} from "@/lib/constants/settings";
import {
  TYPE_FORM_OPTIONS,
  type TransactionTypeValue,
} from "@/lib/constants/transactions";
import {
  categoryCreateSchema,
  type CategoryCreate,
  type CategoryRead,
  type CategoryUpdate,
} from "@/lib/schemas/settings";
import { cn } from "@/lib/utils/format";
import { NumberValues } from "@/lib/constants/numbers";

const FORM_ID = "category-drawer-form";

interface CategoryFormBodyProps {
  mode: "create" | "edit";
  initialData?: CategoryRead | null;
  submitError?: string | null;
  onCreate: (payload: CategoryCreate) => Promise<void>;
  onUpdate: (id: string, payload: CategoryUpdate) => Promise<void>;
  onSubmittingChange: (submitting: boolean) => void;
}

function CategoryFormBody({
  mode,
  initialData,
  submitError,
  onCreate,
  onUpdate,
  onSubmittingChange,
}: CategoryFormBodyProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [type, setType] = useState<TransactionTypeValue>(
    initialData?.type ?? "expense",
  );
  const [color, setColor] = useState(
    initialData?.color ?? CATEGORY_COLOR_SWATCHES[NumberValues.zero].value,
  );
  const [fieldError, setFieldError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldError(null);

    const parsed = categoryCreateSchema.safeParse({ name, type, color });
    if (!parsed.success) {
      setFieldError(
        parsed.error.issues[NumberValues.zero]?.message ?? "Invalid category",
      );
      return;
    }

    onSubmittingChange(true);
    try {
      if (mode === "create") {
        await onCreate(parsed.data);
      } else if (initialData) {
        await onUpdate(initialData.id, parsed.data);
      }
    } finally {
      onSubmittingChange(false);
    }
  };

  return (
    <form
      id={FORM_ID}
      onSubmit={handleSubmit}
      className="flex flex-col gap-5"
      noValidate
    >
      {submitError ? <ErrorAlert message={submitError} /> : null}

      <Input
        id="cat-name"
        label={CATEGORY_DRAWER_COPY.nameLabel}
        placeholder={CATEGORY_DRAWER_COPY.namePlaceholder}
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={fieldError ?? undefined}
        required
      />

      <div>
        <span className="mb-1.5 block text-xs font-medium text-on-surface-muted">
          {CATEGORY_DRAWER_COPY.typeLabel}
        </span>
        <SegmentedControl
          ariaLabel={CATEGORY_DRAWER_COPY.typeLabel}
          options={TYPE_FORM_OPTIONS}
          value={type}
          onChange={setType}
          fullWidth
        />
      </div>

      <div>
        <span className="mb-2 block text-xs font-medium text-on-surface-muted">
          {CATEGORY_DRAWER_COPY.colorLabel}
        </span>
        <div className="flex flex-wrap items-center gap-2.5">
          {CATEGORY_COLOR_SWATCHES.map((swatch) => {
            const isSelected =
              color.toLowerCase() === swatch.value.toLowerCase();
            return (
              <button
                key={swatch.value}
                type="button"
                aria-label={swatch.label}
                aria-pressed={isSelected}
                onClick={() => setColor(swatch.value)}
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full border-2 transition-transform duration-150 cursor-pointer",
                  isSelected
                    ? "scale-110 border-on-surface"
                    : "border-transparent hover:scale-105",
                )}
              >
                <span
                  className="h-6 w-6 rounded-full"
                  style={{ backgroundColor: swatch.value }}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-center gap-3">
          <label
            htmlFor="cat-color-picker"
            className="text-xs font-medium text-on-surface-muted"
          >
            Custom color
          </label>
          <input
            id="cat-color-picker"
            type="color"
            value={/^#[0-9a-fA-F]{6}$/.test(color) ? color : "#4F46E5"}
            onChange={(event) => setColor(event.target.value.toUpperCase())}
            className="h-8 w-12 cursor-pointer rounded border border-border bg-surface p-0.5"
          />
          <span className="font-mono text-xs uppercase text-on-surface-subtle">
            {color}
          </span>
        </div>
      </div>
    </form>
  );
}

export interface CategoryDrawerProps {
  open: boolean;
  mode: "create" | "edit";
  category?: CategoryRead | null;
  submitError?: string | null;
  onClose: () => void;
  onCreate: (payload: CategoryCreate) => Promise<void>;
  onUpdate: (id: string, payload: CategoryUpdate) => Promise<void>;
}

export function CategoryDrawer({
  open,
  mode,
  category,
  submitError,
  onClose,
  onCreate,
  onUpdate,
}: CategoryDrawerProps) {
  const [submitting, setSubmitting] = useState(false);

  const title =
    mode === "create"
      ? CATEGORY_DRAWER_COPY.createTitle
      : CATEGORY_DRAWER_COPY.editTitle;
  const subtitle =
    mode === "create"
      ? CATEGORY_DRAWER_COPY.createSubtitle
      : CATEGORY_DRAWER_COPY.editSubtitle;
  const submitLabel = submitting
    ? CATEGORY_DRAWER_COPY.saving
    : mode === "create"
      ? CATEGORY_DRAWER_COPY.createSubmit
      : CATEGORY_DRAWER_COPY.updateSubmit;

  const formKey = mode === "edit" && category ? category.id : "create";

  return (
    <Drawer
      open={open}
      title={title}
      subtitle={subtitle}
      closeAriaLabel={CATEGORY_DRAWER_COPY.closeAriaLabel}
      onClose={onClose}
      footer={
        <div className="flex items-center justify-end gap-2.5">
          <Button variant="secondary" disabled={submitting} onClick={onClose}>
            {CATEGORY_DRAWER_COPY.cancel}
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            variant="primary"
            disabled={submitting}
          >
            {submitLabel}
          </Button>
        </div>
      }
    >
      <CategoryFormBody
        key={formKey}
        mode={mode}
        initialData={category}
        submitError={submitError}
        onCreate={onCreate}
        onUpdate={onUpdate}
        onSubmittingChange={setSubmitting}
      />
    </Drawer>
  );
}
