import {
  categoryCreateSchema,
  categoryListResponseSchema,
  settingsReadSchema,
  settingsUpdateSchema,
} from "@/lib/schemas/settings";

const validUuid = "11111111-1111-4111-8111-111111111111";

describe("settings schemas", () => {
  it("validates category creation with defaults and rejects empty names", () => {
    const parsed = categoryCreateSchema.safeParse({
      name: "  Subscriptions  ",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe("Subscriptions");
      expect(parsed.data.type).toBe("expense");
      expect(parsed.data.color).toBe("#4F46E5");
    }
    expect(categoryCreateSchema.safeParse({ name: "   " }).success).toBe(false);
  });

  it("validates category list response", () => {
    expect(
      categoryListResponseSchema.safeParse({
        items: [
          {
            id: validUuid,
            user_id: validUuid,
            name: "Travel",
            type: "expense",
            color: "#0EA5E9",
            created_at: "2026-12-01T00:00:00Z",
          },
        ],
        total: 1,
      }).success,
    ).toBe(true);
  });

  it("validates settings read and update schemas", () => {
    const read = settingsReadSchema.safeParse({
      id: validUuid,
      name: "John Doe",
      email: "john@example.com",
      avatar_url: null,
      default_currency: "INR",
      monthly_budget: "80000",
      current_month_spend: "12500.50",
    });
    expect(read.success).toBe(true);
    if (read.success) {
      expect(read.data.monthly_budget).toBe(80000);
      expect(read.data.current_month_spend).toBe(12500.5);
    }

    expect(
      settingsUpdateSchema.safeParse({
        default_currency: "USD",
        monthly_budget: 50000,
      }).success,
    ).toBe(true);
    expect(settingsUpdateSchema.safeParse({ monthly_budget: 0 }).success).toBe(
      false,
    );
  });
});
