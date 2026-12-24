import {
  transactionCreateSchema,
  transactionListResponseSchema,
  transactionReadSchema,
  transactionUpdateSchema,
} from "@/lib/schemas/transaction";

const validUuid = "11111111-1111-4111-8111-111111111111";

const validTransaction = {
  type: "expense" as const,
  amount: "450.50",
  currency: "INR",
  merchant: "Swiggy",
  category: "Food & Dining",
  transaction_date: "2026-12-20",
};

describe("transaction schemas", () => {
  it("coerces string amount from FastAPI Decimal and applies defaults", () => {
    const parsed = transactionCreateSchema.safeParse(validTransaction);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.amount).toBe(450.5);
      expect(parsed.data.source).toBe("manual");
      expect(parsed.data.is_verified).toBe(true);
    }
  });

  it("rejects zero/negative amounts, empty merchant, and invalid currency", () => {
    expect(
      transactionCreateSchema.safeParse({ ...validTransaction, amount: 0 })
        .success,
    ).toBe(false);
    expect(
      transactionCreateSchema.safeParse({ ...validTransaction, amount: -10 })
        .success,
    ).toBe(false);
    expect(
      transactionCreateSchema.safeParse({ ...validTransaction, merchant: "  " })
        .success,
    ).toBe(false);
    expect(
      transactionCreateSchema.safeParse({ ...validTransaction, currency: "IN" })
        .success,
    ).toBe(false);
  });

  it("accepts partial update payloads", () => {
    expect(
      transactionUpdateSchema.safeParse({ is_verified: true }).success,
    ).toBe(true);
    expect(transactionUpdateSchema.safeParse({ amount: -1 }).success).toBe(
      false,
    );
  });

  it("validates read and list response schemas", () => {
    const read = {
      ...validTransaction,
      id: validUuid,
      user_id: validUuid,
      created_at: "2026-12-20T10:00:00Z",
    };
    expect(transactionReadSchema.safeParse(read).success).toBe(true);
    expect(
      transactionListResponseSchema.safeParse({ items: [read], total: 1 })
        .success,
    ).toBe(true);
  });
});
