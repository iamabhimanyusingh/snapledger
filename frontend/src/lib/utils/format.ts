import {
  CURRENCY_DEFAULTS,
  type DateRangePresetValue,
  type TransactionTypeValue,
} from "@/lib/constants/transactions";
import { NumberValues } from "@/lib/constants/numbers";

export function formatCurrencyAmount(
  amount: number,
  type: TransactionTypeValue,
  currency: string = CURRENCY_DEFAULTS.code,
): string {
  const prefix =
    type === "income"
      ? CURRENCY_DEFAULTS.incomePrefix
      : CURRENCY_DEFAULTS.expensePrefix;

  const formatted = new Intl.NumberFormat(CURRENCY_DEFAULTS.locale, {
    style: "currency",
    currency,
    minimumFractionDigits: NumberValues.two,
    maximumFractionDigits: NumberValues.two,
  }).format(Math.abs(amount));

  return `${prefix}${formatted}`;
}

export function formatShortDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(parsed);
}

export function formatFullDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(parsed);
}

export function formatCurrencyWhole(
  amount: number,
  currency: string = CURRENCY_DEFAULTS.code,
): string {
  return new Intl.NumberFormat(CURRENCY_DEFAULTS.locale, {
    style: "currency",
    currency,
    minimumFractionDigits: NumberValues.zero,
    maximumFractionDigits: NumberValues.zero,
  }).format(amount);
}

export function toIsoDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + NumberValues.one).padStart(
    NumberValues.two,
    "0",
  );
  const day = String(date.getDate()).padStart(NumberValues.two, "0");
  return `${year}-${month}-${day}`;
}

export function getDateRangeBounds(preset: DateRangePresetValue): {
  date_from?: string;
  date_to?: string;
} {
  if (preset === "all_time") {
    return {};
  }

  const now = new Date();
  if (preset === "current_month") {
    const start = new Date(now.getFullYear(), now.getMonth(), NumberValues.one);
    const end = new Date(
      now.getFullYear(),
      now.getMonth() + NumberValues.one,
      NumberValues.zero,
    );
    return {
      date_from: toIsoDateString(start),
      date_to: toIsoDateString(end),
    };
  }

  if (preset === "last_month") {
    const start = new Date(
      now.getFullYear(),
      now.getMonth() - NumberValues.one,
      NumberValues.one,
    );
    const end = new Date(now.getFullYear(), now.getMonth(), NumberValues.zero);
    return {
      date_from: toIsoDateString(start),
      date_to: toIsoDateString(end),
    };
  }

  const start = new Date(now);
  start.setDate(start.getDate() - NumberValues.eightyNine);
  return {
    date_from: toIsoDateString(start),
    date_to: toIsoDateString(now),
  };
}

export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}
