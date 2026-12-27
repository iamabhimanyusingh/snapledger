"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { BUDGET_CARD_COPY, CURRENCY_OPTIONS } from "@/lib/constants/settings";
import type { SettingsRead, SettingsUpdate } from "@/lib/schemas/settings";
import { formatCurrencyWhole } from "@/lib/utils/format";
import { NumberValues } from "@/lib/constants/numbers";

export interface MonthlyBudgetCardProps {
  settings: SettingsRead | null;
  loading: boolean;
  onSave: (payload: SettingsUpdate) => Promise<void>;
}

function getCurrencySymbol(code: string): string {
  if (code === "USD") {
    return "$";
  }
  if (code === "EUR") {
    return "€";
  }
  return "₹";
}

function getMonthLabel(): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date());
}

export function MonthlyBudgetCard({
  settings,
  loading,
  onSave,
}: MonthlyBudgetCardProps) {
  const [currency, setCurrency] = useState(
    settings?.default_currency ?? CURRENCY_OPTIONS[NumberValues.zero].value,
  );
  const [limitInput, setLimitInput] = useState(
    settings?.monthly_budget ? String(settings.monthly_budget) : "",
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const currentSpend = settings?.current_month_spend ?? NumberValues.zero;
  const parsedLimit = Number(limitInput.replace(/[^0-9.]/g, ""));
  const hasValidLimit =
    Number.isFinite(parsedLimit) && parsedLimit > NumberValues.zero;
  const percentage = hasValidLimit
    ? Math.min(
        NumberValues.oneHundred,
        Math.round((currentSpend / parsedLimit) * NumberValues.oneHundred),
      )
    : NumberValues.zero;
  const isOverBudget = hasValidLimit && currentSpend > parsedLimit;
  const symbol = getCurrencySymbol(currency);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSaved(false);

    if (limitInput.trim() && !hasValidLimit) {
      setError("Monthly spending limit must be a positive number.");
      return;
    }

    setSaving(true);
    try {
      await onSave({
        default_currency: currency,
        monthly_budget: limitInput.trim() ? parsedLimit : null,
      });
      setSaved(true);
      window.setTimeout(() => setSaved(false), NumberValues.threeThousand);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Failed to save settings.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-label={BUDGET_CARD_COPY.title}
      className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
    >
      <header className="border-b border-border px-5 py-4 lg:px-6 lg:py-5">
        <h2 className="text-base font-semibold tracking-tight text-on-surface">
          {BUDGET_CARD_COPY.title}
        </h2>
        <p className="mt-0.5 text-[13px] text-on-surface-subtle">
          {BUDGET_CARD_COPY.subtitle}
        </p>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2 lg:p-6">
          <Skeleton className="h-11 w-full rounded-lg" />
          <Skeleton className="h-11 w-full rounded-lg" />
          <Skeleton className="h-20 w-full rounded-lg md:col-span-2" />
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2 lg:p-6">
            {error ? (
              <div className="md:col-span-2">
                <ErrorAlert message={error} onDismiss={() => setError(null)} />
              </div>
            ) : null}

            <Select
              id="settings-currency"
              label={BUDGET_CARD_COPY.currencyLabel}
              options={CURRENCY_OPTIONS}
              value={currency}
              onChange={(event) => {
                setSaved(false);
                setCurrency(event.target.value);
              }}
            />

            <div>
              <label
                htmlFor="settings-monthly-limit"
                className="mb-1.5 block text-xs font-medium text-on-surface-muted"
              >
                {BUDGET_CARD_COPY.monthlyLimitLabel}
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-on-surface-subtle">
                  {symbol}
                </span>
                <input
                  id="settings-monthly-limit"
                  type="number"
                  min="1"
                  step="1"
                  placeholder={BUDGET_CARD_COPY.monthlyLimitPlaceholder}
                  value={limitInput}
                  onChange={(event) => {
                    setSaved(false);
                    setLimitInput(event.target.value);
                  }}
                  className="w-full rounded-lg border border-border bg-surface py-2 pl-8 pr-3.5 text-sm text-on-surface tabular-nums placeholder:text-on-surface-subtle transition-colors duration-150 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            {/* Live Progress Bar */}
            <div className="flex flex-col gap-2.5 rounded-lg border border-border-subtle bg-surface-subtle p-4 md:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-on-surface">
                  {getMonthLabel()} {BUDGET_CARD_COPY.progressLabelPrefix}
                </span>
                {hasValidLimit ? (
                  <span className="text-xs font-medium text-on-surface-muted tabular-nums">
                    {formatCurrencyWhole(currentSpend, currency)} /{" "}
                    {formatCurrencyWhole(parsedLimit, currency)} —{" "}
                    <span
                      className={
                        isOverBudget ? "text-danger" : "text-primary-text"
                      }
                    >
                      {percentage}% {BUDGET_CARD_COPY.progressUsedSuffix}
                    </span>
                  </span>
                ) : (
                  <span className="text-xs text-on-surface-subtle">
                    {BUDGET_CARD_COPY.noBudgetSet}
                  </span>
                )}
              </div>
              <div
                className="h-2.5 w-full overflow-hidden rounded-full bg-surface-muted"
                role="progressbar"
                aria-valuenow={percentage}
                aria-valuemin={NumberValues.zero}
                aria-valuemax={NumberValues.oneHundred}
                aria-label="Monthly spending limit usage"
              >
                <div
                  className={
                    isOverBudget
                      ? "h-full rounded-full bg-danger transition-all duration-300"
                      : "h-full rounded-full bg-primary transition-all duration-300"
                  }
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle bg-surface-subtle px-5 py-3.5 lg:px-6">
            <div className="min-h-5">
              {saved ? (
                <p
                  role="status"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-on-success-container"
                >
                  <CheckCircle2
                    className="h-4 w-4 text-success"
                    aria-hidden="true"
                  />
                  <span>{BUDGET_CARD_COPY.savedMessage}</span>
                </p>
              ) : null}
            </div>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : null}
              <span>
                {saving ? BUDGET_CARD_COPY.saving : BUDGET_CARD_COPY.saveButton}
              </span>
            </Button>
          </footer>
        </form>
      )}
    </section>
  );
}
