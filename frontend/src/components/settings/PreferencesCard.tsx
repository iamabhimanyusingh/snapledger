"use client";

import { CheckCircle2, Moon, Sun } from "lucide-react";
import { useState } from "react";

import { useTheme } from "@/components/theme/ThemeProvider";
import { Select } from "@/components/ui/Select";
import {
  CURRENCY_OPTIONS,
  PREFERENCES_CARD_COPY,
  SETTINGS_STORAGE_KEYS,
} from "@/lib/constants/settings";
import { cn } from "@/lib/utils/format";

function loadStoredCurrency(): string {
  if (typeof window === "undefined") {
    return CURRENCY_OPTIONS[0].value;
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEYS.preferences);
    if (!raw) {
      return CURRENCY_OPTIONS[0].value;
    }
    const parsed = JSON.parse(raw) as { defaultCurrency?: string };
    if (
      parsed.defaultCurrency &&
      CURRENCY_OPTIONS.some((option) => option.value === parsed.defaultCurrency)
    ) {
      return parsed.defaultCurrency;
    }
    return CURRENCY_OPTIONS[0].value;
  } catch {
    return CURRENCY_OPTIONS[0].value;
  }
}

export function PreferencesCard() {
  const { theme, setTheme } = useTheme();
  const [currency, setCurrency] = useState<string>(loadStoredCurrency);
  const [currencySaved, setCurrencySaved] = useState(false);

  const handleCurrencyChange = (nextCurrency: string) => {
    setCurrency(nextCurrency);
    try {
      window.localStorage.setItem(
        SETTINGS_STORAGE_KEYS.preferences,
        JSON.stringify({ defaultCurrency: nextCurrency }),
      );
    } catch {
      // Ignore storage errors.
    }
    setCurrencySaved(true);
    window.setTimeout(() => setCurrencySaved(false), 2500);
  };

  return (
    <section
      aria-label={PREFERENCES_CARD_COPY.title}
      className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
    >
      <header className="border-b border-border px-5 py-4 lg:px-6 lg:py-5">
        <h2 className="text-base font-semibold tracking-tight text-on-surface">
          {PREFERENCES_CARD_COPY.title}
        </h2>
        <p className="mt-0.5 text-[13px] text-on-surface-subtle">
          {PREFERENCES_CARD_COPY.subtitle}
        </p>
      </header>

      <div className="flex flex-col gap-5 p-5 lg:p-6">
        {/* Appearance Selector */}
        <div>
          <span className="mb-2 block text-xs font-medium text-on-surface-muted">
            {PREFERENCES_CARD_COPY.appearanceLabel}
          </span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              aria-pressed={theme === "light"}
              onClick={() => setTheme("light")}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-4 text-left transition-colors duration-150 cursor-pointer",
                theme === "light"
                  ? "border-primary bg-primary-container/40"
                  : "border-border bg-surface-subtle hover:bg-surface-muted",
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                  theme === "light"
                    ? "bg-primary text-on-primary"
                    : "bg-surface-muted text-on-surface-muted",
                )}
              >
                <Sun className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-on-surface">
                  {PREFERENCES_CARD_COPY.lightTitle}
                </span>
                <span className="mt-0.5 block text-xs text-on-surface-subtle">
                  {PREFERENCES_CARD_COPY.lightDescription}
                </span>
              </span>
            </button>

            <button
              type="button"
              aria-pressed={theme === "dark"}
              onClick={() => setTheme("dark")}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-4 text-left transition-colors duration-150 cursor-pointer",
                theme === "dark"
                  ? "border-primary bg-primary-container/40"
                  : "border-border bg-surface-subtle hover:bg-surface-muted",
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                  theme === "dark"
                    ? "bg-primary text-on-primary"
                    : "bg-surface-muted text-on-surface-muted",
                )}
              >
                <Moon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-on-surface">
                  {PREFERENCES_CARD_COPY.darkTitle}
                </span>
                <span className="mt-0.5 block text-xs text-on-surface-subtle">
                  {PREFERENCES_CARD_COPY.darkDescription}
                </span>
              </span>
            </button>
          </div>
        </div>

        {/* Default Currency */}
        <div className="max-w-sm">
          <Select
            id="settings-currency"
            label={PREFERENCES_CARD_COPY.currencyLabel}
            options={CURRENCY_OPTIONS}
            value={currency}
            onChange={(event) => handleCurrencyChange(event.target.value)}
          />
          {currencySaved ? (
            <p
              role="status"
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-on-success-container"
            >
              <CheckCircle2
                className="h-3.5 w-3.5 text-success"
                aria-hidden="true"
              />
              <span>{PREFERENCES_CARD_COPY.currencySavedMessage}</span>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
