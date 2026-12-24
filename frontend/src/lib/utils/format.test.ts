import {
  cn,
  formatCurrencyAmount,
  formatCurrencyWhole,
  formatFullDate,
  formatShortDate,
  getDateRangeBounds,
  toIsoDateString,
} from "@/lib/utils/format";

describe("formatCurrencyAmount", () => {
  it("formats INR income with + prefix and Indian comma grouping", () => {
    expect(formatCurrencyAmount(125000.5, "income")).toBe("+₹1,25,000.50");
  });

  it("formats INR expense with - prefix using absolute value", () => {
    expect(formatCurrencyAmount(-450, "expense")).toBe("-₹450.00");
    expect(formatCurrencyAmount(450, "expense")).toBe("-₹450.00");
  });

  it("formats zero with two decimal places", () => {
    expect(formatCurrencyAmount(0, "expense")).toBe("-₹0.00");
    expect(formatCurrencyAmount(0, "income")).toBe("+₹0.00");
  });

  it("supports custom currency codes", () => {
    expect(formatCurrencyAmount(99.9, "income", "USD")).toContain("99.90");
  });
});

describe("formatCurrencyWhole", () => {
  it("rounds and formats INR without decimal digits", () => {
    expect(formatCurrencyWhole(100000)).toBe("₹1,00,000");
    expect(formatCurrencyWhole(499.6)).toBe("₹500");
    expect(formatCurrencyWhole(0)).toBe("₹0");
  });
});

describe("formatShortDate & formatFullDate", () => {
  it("formats valid ISO dates", () => {
    expect(formatShortDate("2026-12-05")).toBe("Dec 5");
    expect(formatFullDate("2026-12-05")).toBe("Dec 05, 2026");
  });

  it("returns original input for invalid dates", () => {
    expect(formatShortDate("not-a-date")).toBe("not-a-date");
    expect(formatFullDate("invalid")).toBe("invalid");
  });
});

describe("toIsoDateString", () => {
  it("zero-pads single-digit months and days", () => {
    expect(toIsoDateString(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(toIsoDateString(new Date(2026, 11, 25))).toBe("2026-12-25");
  });
});

describe("getDateRangeBounds", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 11, 15)); // Dec 15, 2026
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("returns empty bounds for all_time", () => {
    expect(getDateRangeBounds("all_time")).toEqual({});
  });

  it("returns start and end of current month", () => {
    expect(getDateRangeBounds("current_month")).toEqual({
      date_from: "2026-12-01",
      date_to: "2026-12-31",
    });
  });

  it("returns start and end of last month", () => {
    expect(getDateRangeBounds("last_month")).toEqual({
      date_from: "2026-11-01",
      date_to: "2026-11-30",
    });
  });

  it("returns a 90-day inclusive window for last_90_days", () => {
    const bounds = getDateRangeBounds("last_90_days");
    expect(bounds.date_to).toBe("2026-12-15");
    expect(bounds.date_from).toBe("2026-09-17");
  });
});

describe("cn", () => {
  it("joins truthy class names and omits falsy values", () => {
    expect(cn("base", false, null, undefined, "active", "")).toBe(
      "base active",
    );
  });
});
