import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import SmartParsePage from "@/app/smart-parse/page";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { useCategories } from "@/lib/hooks/useCategories";
import { parseSmartText } from "@/lib/services/smart-parse";
import { listTransactions } from "@/lib/services/transactions";

jest.mock("@/lib/services/smart-parse", () => ({
  parseSmartText: jest.fn(),
  parseSmartReceipt: jest.fn(),
}));
jest.mock("@/lib/services/transactions", () => ({
  listTransactions: jest.fn(),
  createTransaction: jest.fn(),
  updateTransaction: jest.fn(),
}));
jest.mock("@/lib/hooks/useCategories", () => ({
  useCategories: jest.fn(),
}));

const mockedParseSmartText = parseSmartText as jest.MockedFunction<
  typeof parseSmartText
>;
const mockedListTransactions = listTransactions as jest.MockedFunction<
  typeof listTransactions
>;
const mockedUseCategories = useCategories as jest.MockedFunction<
  typeof useCategories
>;

describe("SmartParsePage", () => {
  it("extracts SMS text, displays review draft, and clears input", async () => {
    mockedUseCategories.mockReturnValue({
      categories: [],
      categoryNames: ["Food & Dining"],
      loading: false,
    });
    mockedListTransactions.mockResolvedValue({ items: [], total: 0 });
    mockedParseSmartText.mockResolvedValueOnce({
      title: "Swiggy",
      amount: 450,
      currency: "INR",
      type: "expense",
      category: "Food & Dining",
      transaction_date: "2026-12-21",
      source: "sms_ai",
      ai_confidence: 0.9,
    });

    render(
      <ThemeProvider>
        <SmartParsePage />
      </ThemeProvider>,
    );

    const textarea = screen.getByPlaceholderText(
      "Paste an SMS or UPI notification here...",
    );
    fireEvent.change(textarea, {
      target: { value: "Rs. 450 spent at Swiggy" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Extract Transaction" }),
    );

    await waitFor(() => {
      expect(screen.getByText("90% confidence")).toBeInTheDocument();
    });
    expect(
      screen.getByPlaceholderText("Paste an SMS or UPI notification here..."),
    ).toHaveValue("");
  });
});
