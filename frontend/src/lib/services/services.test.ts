import { apiFetch } from "@/lib/api";
import { API_ERRORS } from "@/lib/constants/api";
import {
  getCurrentUser,
  loginUser,
  registerUser,
  resendOtpCode,
  verifyOtpCode,
} from "@/lib/services/auth";
import {
  createInvoice,
  deleteInvoice,
  listInvoices,
  markInvoicePaid,
  updateInvoice,
} from "@/lib/services/invoices";
import {
  createCategory,
  deleteCategory,
  getSettings,
  listCategories,
  removeAvatar,
  updateCategory,
  updateSettings,
  uploadAvatar,
} from "@/lib/services/settings";
import { parseSmartReceipt, parseSmartText } from "@/lib/services/smart-parse";
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from "@/lib/services/transactions";

jest.mock("@/lib/api", () => ({
  apiFetch: jest.fn(),
}));

const mockedApiFetch = apiFetch as jest.MockedFunction<typeof apiFetch>;
const uuid = "11111111-1111-4111-8111-111111111111";

const mockUser = {
  id: uuid,
  name: "John Doe",
  email: "john@example.com",
  avatar_url: null,
  is_verified: true,
  created_at: "2026-12-01T00:00:00Z",
};

const mockTx = {
  id: uuid,
  user_id: uuid,
  type: "expense" as const,
  amount: 450,
  currency: "INR",
  merchant: "Swiggy",
  category: "Food & Dining",
  transaction_date: "2026-12-20",
  source: "manual" as const,
  is_verified: true,
  created_at: "2026-12-20T00:00:00Z",
};

const mockInvoice = {
  id: uuid,
  user_id: uuid,
  invoice_number: "INV-2026-0001",
  client_name: "Acme",
  amount: 1000,
  tax_rate: 0,
  currency: "INR",
  status: "sent" as const,
  issue_date: "2026-12-01",
  due_date: "2026-12-15",
  created_at: "2026-12-01T00:00:00Z",
};

const mockCategory = {
  id: uuid,
  user_id: uuid,
  name: "Travel",
  type: "expense" as const,
  color: "#0EA5E9",
  created_at: "2026-12-01T00:00:00Z",
};

const mockSettings = {
  id: uuid,
  name: "John Doe",
  email: "john@example.com",
  avatar_url: null,
  default_currency: "INR",
  monthly_budget: 80000,
  current_month_spend: 12000,
};

describe("auth service", () => {
  it("validates login, register, and getCurrentUser responses", async () => {
    const tokenPayload = {
      access_token: "tok",
      token_type: "bearer",
      user: mockUser,
    };
    const registerPayload = {
      message: "Verification code sent.",
      email: "john@example.com",
      requires_verification: true,
    };
    mockedApiFetch.mockResolvedValueOnce(registerPayload);
    expect(
      await loginUser({ email: "john@example.com", password: "pw" }),
    ).toEqual(registerPayload);

    mockedApiFetch.mockResolvedValueOnce(registerPayload);
    expect(
      await registerUser({
        name: "John Doe",
        email: "john@example.com",
        password: "password123",
      }),
    ).toEqual(registerPayload);

    mockedApiFetch.mockResolvedValueOnce(tokenPayload);
    expect(
      await verifyOtpCode({ email: "john@example.com", code: "123456" }),
    ).toEqual(tokenPayload);

    mockedApiFetch.mockResolvedValueOnce({ message: "Sent" });
    expect(await resendOtpCode("john@example.com")).toEqual({
      message: "Sent",
    });

    mockedApiFetch.mockResolvedValueOnce(mockUser);
    expect(await getCurrentUser()).toEqual(mockUser);
  });

  it("throws invalidResponse on malformed auth payload", async () => {
    mockedApiFetch.mockResolvedValueOnce({ bad: true });
    await expect(getCurrentUser()).rejects.toThrow(API_ERRORS.invalidResponse);
  });
});

describe("transactions service", () => {
  it("handles list, create, update, and delete", async () => {
    mockedApiFetch.mockResolvedValueOnce({ items: [mockTx], total: 1 });
    expect((await listTransactions()).total).toBe(1);

    mockedApiFetch.mockResolvedValueOnce(mockTx);
    expect(
      await createTransaction({
        type: "expense",
        amount: 450,
        currency: "INR",
        merchant: "Swiggy",
        category: "Food & Dining",
        transaction_date: "2026-12-20",
        source: "manual",
        is_verified: true,
      }),
    ).toEqual(mockTx);

    mockedApiFetch.mockResolvedValueOnce(mockTx);
    expect(await updateTransaction(uuid, { merchant: "Zomato" })).toEqual(
      mockTx,
    );

    mockedApiFetch.mockResolvedValueOnce(undefined);
    await deleteTransaction(uuid);
    expect(mockedApiFetch).toHaveBeenLastCalledWith(
      `/api/v1/transactions/${uuid}`,
      { method: "DELETE" },
    );
  });
});

describe("invoices service", () => {
  it("handles list, create, update, markInvoicePaid, and delete", async () => {
    mockedApiFetch.mockResolvedValueOnce({ items: [mockInvoice], total: 1 });
    expect((await listInvoices()).items).toHaveLength(1);

    mockedApiFetch.mockResolvedValueOnce(mockInvoice);
    expect(
      await createInvoice({
        invoice_number: "INV-2026-0001",
        client_name: "Acme",
        amount: 1000,
        tax_rate: 0,
        currency: "INR",
        status: "sent",
        issue_date: "2026-12-01",
        due_date: "2026-12-15",
      }),
    ).toEqual(mockInvoice);

    mockedApiFetch.mockResolvedValueOnce({ ...mockInvoice, status: "paid" });
    expect((await markInvoicePaid(uuid)).status).toBe("paid");

    mockedApiFetch.mockResolvedValueOnce(mockInvoice);
    expect(await updateInvoice(uuid, { client_name: "Acme 2" })).toEqual(
      mockInvoice,
    );

    mockedApiFetch.mockResolvedValueOnce(undefined);
    await deleteInvoice(uuid);
  });
});

describe("settings & categories service", () => {
  it("handles category and settings CRUD plus avatar upload/remove", async () => {
    mockedApiFetch.mockResolvedValueOnce({ items: [mockCategory], total: 1 });
    expect((await listCategories()).total).toBe(1);

    mockedApiFetch.mockResolvedValueOnce(mockCategory);
    expect(
      await createCategory({
        name: "Travel",
        type: "expense",
        color: "#0EA5E9",
      }),
    ).toEqual(mockCategory);

    mockedApiFetch.mockResolvedValueOnce(mockCategory);
    expect(await updateCategory(uuid, { name: "Trips" })).toEqual(mockCategory);

    mockedApiFetch.mockResolvedValueOnce(undefined);
    await deleteCategory(uuid);

    mockedApiFetch.mockResolvedValueOnce(mockSettings);
    expect(await getSettings()).toEqual(mockSettings);

    mockedApiFetch.mockResolvedValueOnce(mockSettings);
    expect(await updateSettings({ default_currency: "USD" })).toEqual(
      mockSettings,
    );

    const file = new File(["img"], "avatar.png", { type: "image/png" });
    mockedApiFetch.mockResolvedValueOnce(mockSettings);
    expect(await uploadAvatar(file)).toEqual(mockSettings);

    mockedApiFetch.mockResolvedValueOnce(mockSettings);
    expect(await removeAvatar()).toEqual(mockSettings);
  });
});

describe("smart-parse service", () => {
  const mockDraft = {
    title: "Swiggy",
    amount: 450,
    currency: "INR",
    type: "expense" as const,
    category: "Food & Dining",
    transaction_date: "2026-12-21",
    source: "sms_ai" as const,
    ai_confidence: 0.9,
  };

  it("parses text and receipt uploads", async () => {
    mockedApiFetch.mockResolvedValueOnce(mockDraft);
    expect(await parseSmartText("Rs. 450 at Swiggy")).toEqual(mockDraft);

    const file = new File(["receipt"], "bill.txt", { type: "text/plain" });
    mockedApiFetch.mockResolvedValueOnce({
      ...mockDraft,
      source: "receipt_ai",
    });
    expect((await parseSmartReceipt(file)).source).toBe("receipt_ai");
  });
});
