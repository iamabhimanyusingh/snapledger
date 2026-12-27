import { API_CONFIG, API_ENDPOINTS } from "@/lib/constants/api";
import { PUBLIC_AUTH_ROUTES } from "@/lib/constants/auth";
import { CATEGORY_CHART_COLORS } from "@/lib/constants/dashboard";
import {
  INVOICE_STATUS_DISPLAY,
  INVOICE_STATUS_FORM_OPTIONS,
  INVOICE_SUMMARY_STATUSES,
  INVOICE_TAB_OPTIONS,
} from "@/lib/constants/invoices";
import { NAV_ITEMS } from "@/lib/constants/navigation";
import { NOT_FOUND_COPY } from "@/lib/constants/not-found";
import { NumberValues } from "@/lib/constants/numbers";
import {
  CATEGORY_COLOR_SWATCHES,
  CURRENCY_OPTIONS,
  SETTINGS_TABS,
} from "@/lib/constants/settings";
import {
  getConfidenceMeta,
  SAMPLE_SMS_ITEMS,
  SMART_PARSE_CATEGORIES,
} from "@/lib/constants/smart-parse";
import { THEME_CONFIG } from "@/lib/constants/theme";
import {
  DATE_RANGE_OPTIONS,
  SOURCE_DISPLAY,
  SOURCE_FORM_OPTIONS,
  TYPE_FILTER_OPTIONS,
  TYPE_FORM_OPTIONS,
} from "@/lib/constants/transactions";

describe("Frontend constants integrity", () => {
  it("defines unique navigation IDs and hrefs", () => {
    const ids = NAV_ITEMS.map((item) => item.id);
    const hrefs = NAV_ITEMS.map((item) => item.href);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(hrefs).toContain("/");
  });

  it("builds parameterized API endpoints correctly", () => {
    expect(API_ENDPOINTS.transactionById("tx-1")).toBe(
      "/api/v1/transactions/tx-1",
    );
    expect(API_ENDPOINTS.invoiceById("inv-1")).toBe("/api/v1/invoices/inv-1");
    expect(API_ENDPOINTS.categoryById("cat-1")).toBe(
      "/api/v1/categories/cat-1",
    );
    expect(API_CONFIG.defaultPageSize).toBeGreaterThan(0);
    expect(API_CONFIG.maxPageSize).toBeGreaterThanOrEqual(
      API_CONFIG.defaultPageSize,
    );
  });

  it("covers all invoice statuses across display maps and tabs", () => {
    for (const status of INVOICE_SUMMARY_STATUSES) {
      expect(INVOICE_STATUS_DISPLAY[status]).toBeDefined();
      expect(
        INVOICE_STATUS_FORM_OPTIONS.some(
          (optionItem) => optionItem.value === status,
        ),
      ).toBe(true);
      expect(
        INVOICE_TAB_OPTIONS.some((optionItem) => optionItem.value === status),
      ).toBe(true);
    }
  });

  it("covers all transaction sources and types in display maps", () => {
    for (const option of SOURCE_FORM_OPTIONS) {
      expect(SOURCE_DISPLAY[option.value]).toBeDefined();
    }
    expect(TYPE_FORM_OPTIONS.map((o) => o.value)).toEqual([
      "expense",
      "income",
    ]);
    expect(TYPE_FILTER_OPTIONS.map((o) => o.value)).toEqual([
      "all",
      "expense",
      "income",
    ]);
    expect(DATE_RANGE_OPTIONS.length).toBeGreaterThan(0);
  });

  it("defines unique settings tabs, currencies, and color swatches", () => {
    expect(new Set(SETTINGS_TABS.map((t) => t.value)).size).toBe(
      SETTINGS_TABS.length,
    );
    expect(new Set(CURRENCY_OPTIONS.map((c) => c.value)).size).toBe(
      CURRENCY_OPTIONS.length,
    );
    expect(CATEGORY_COLOR_SWATCHES.length).toBeGreaterThan(0);
    expect(CATEGORY_CHART_COLORS.length).toBeGreaterThan(0);
  });

  it("computes Smart Parse confidence badge metadata accurately", () => {
    expect(getConfidenceMeta(0.95)).toEqual({
      label: "95% confidence",
      tone: "success",
    });
    expect(getConfidenceMeta(0.8)).toEqual({
      label: "80% confidence",
      tone: "success",
    });
    expect(getConfidenceMeta(0.65)).toEqual({
      label: "65% confidence",
      tone: "warning",
    });
    expect(getConfidenceMeta(0.55)).toEqual({
      label: "55% confidence",
      tone: "warning",
    });
    expect(getConfidenceMeta(0.4)).toEqual({
      label: "40% confidence",
      tone: "danger",
    });
    expect(SAMPLE_SMS_ITEMS.length).toBeGreaterThan(0);
    expect(SMART_PARSE_CATEGORIES.length).toBeGreaterThan(0);
  });

  it("defines valid theme, auth, not-found, and NumberValues constants", () => {
    expect(THEME_CONFIG.storageKey).toBeTruthy();
    expect(PUBLIC_AUTH_ROUTES).toEqual(
      expect.arrayContaining(["/login", "/register"]),
    );
    expect(NOT_FOUND_COPY.primaryActionHref).toBe("/");
    expect(NumberValues.zero).toBe(0);
    expect(NumberValues.one).toBe(1);
    expect(NumberValues.oneHundredThousand).toBe(100000);
  });
});
