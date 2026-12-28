import {
  invoiceCreateSchema,
  invoiceLineItemSchema,
  invoiceListResponseSchema,
  invoiceUpdateSchema,
} from "@/lib/schemas/invoice";

const validUuid = "11111111-1111-4111-8111-111111111111";

const validInvoice = {
  invoice_number: "INV-2026-0001",
  client_name: "FinStack Technologies",
  client_email: "billing@finstack.example",
  amount: "75000.00",
  tax_rate: "18",
  currency: "INR",
  status: "sent" as const,
  issue_date: "2026-12-01",
  due_date: "2026-12-15",
};

describe("invoice schemas", () => {
  it("coerces amount and tax_rate and accepts valid invoice", () => {
    const parsed = invoiceCreateSchema.safeParse(validInvoice);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.amount).toBe(75000);
      expect(parsed.data.tax_rate).toBe(18);
    }
  });

  it("rejects due_date earlier than issue_date", () => {
    expect(
      invoiceCreateSchema.safeParse({
        ...validInvoice,
        invoice_number: "BAD-123",
      }).success,
    ).toBe(false);
    expect(
      invoiceCreateSchema.safeParse({
        ...validInvoice,
        issue_date: "2026-12-20",
        due_date: "2026-12-10",
      }).success,
    ).toBe(false);
  });

  it("rejects invalid email, non-positive amount, and tax_rate > 100", () => {
    expect(
      invoiceCreateSchema.safeParse({
        ...validInvoice,
        client_email: "bad-email",
      }).success,
    ).toBe(false);
    expect(
      invoiceCreateSchema.safeParse({ ...validInvoice, amount: 0 }).success,
    ).toBe(false);
    expect(
      invoiceCreateSchema.safeParse({ ...validInvoice, tax_rate: 150 }).success,
    ).toBe(false);
  });

  it("validates line items and partial updates", () => {
    expect(
      invoiceLineItemSchema.safeParse({
        description: "Design sprint",
        qty: "2",
        rate: "5000",
      }).success,
    ).toBe(true);
    expect(
      invoiceLineItemSchema.safeParse({
        description: "Design sprint",
        qty: 0,
        rate: 5000,
      }).success,
    ).toBe(false);
    expect(invoiceUpdateSchema.safeParse({ status: "paid" }).success).toBe(
      true,
    );
    expect(
      invoiceUpdateSchema.safeParse({
        issue_date: "2026-12-20",
        due_date: "2026-12-01",
      }).success,
    ).toBe(false);
  });

  it("validates list response", () => {
    const read = {
      ...validInvoice,
      id: validUuid,
      user_id: validUuid,
      created_at: "2026-12-01T10:00:00Z",
    };
    expect(
      invoiceListResponseSchema.safeParse({ items: [read], total: 1 }).success,
    ).toBe(true);
  });
});
