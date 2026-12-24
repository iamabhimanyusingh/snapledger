import {
  smartParseDraftSchema,
  smartParseTextRequestSchema,
} from "@/lib/schemas/smart-parse";

describe("smart-parse schemas", () => {
  it("validates non-empty raw_text and rejects blank input", () => {
    expect(
      smartParseTextRequestSchema.safeParse({
        raw_text: "  Rs. 500 at Swiggy ",
      }).success,
    ).toBe(true);
    expect(
      smartParseTextRequestSchema.safeParse({ raw_text: "   " }).success,
    ).toBe(false);
  });

  it("coerces amount and validates ai_confidence bounds", () => {
    const parsed = smartParseDraftSchema.safeParse({
      title: "Swiggy",
      amount: "450.00",
      type: "expense",
      category: "Food & Dining",
      transaction_date: "2026-12-21",
      source: "sms_ai",
      ai_confidence: 0.92,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.amount).toBe(450);
      expect(parsed.data.currency).toBe("INR");
    }

    expect(
      smartParseDraftSchema.safeParse({
        title: "Swiggy",
        amount: 100,
        type: "expense",
        category: "Food & Dining",
        transaction_date: "2026-12-21",
        source: "sms_ai",
        ai_confidence: 1.5,
      }).success,
    ).toBe(false);
  });
});
