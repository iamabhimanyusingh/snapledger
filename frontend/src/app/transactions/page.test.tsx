import { render, screen, waitFor } from "@testing-library/react";

import TransactionsPage from "@/app/transactions/page";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { useCategories } from "@/lib/hooks/useCategories";
import { listTransactions } from "@/lib/services/transactions";

jest.mock("@/lib/services/transactions", () => ({
  listTransactions: jest.fn(),
  createTransaction: jest.fn(),
  updateTransaction: jest.fn(),
  deleteTransaction: jest.fn(),
}));
jest.mock("@/lib/hooks/useCategories", () => ({
  useCategories: jest.fn(),
}));

const mockedListTransactions = listTransactions as jest.MockedFunction<
  typeof listTransactions
>;
const mockedUseCategories = useCategories as jest.MockedFunction<
  typeof useCategories
>;

describe("TransactionsPage", () => {
  it("loads and displays transactions from API", async () => {
    mockedUseCategories.mockReturnValue({
      categories: [],
      categoryNames: ["Food & Dining"],
      loading: false,
    });
    mockedListTransactions.mockResolvedValueOnce({
      items: [
        {
          id: "11111111-1111-4111-8111-111111111111",
          user_id: "22222222-2222-4222-8222-222222222222",
          type: "expense",
          amount: 450,
          currency: "INR",
          merchant: "Swiggy Order",
          category: "Food & Dining",
          transaction_date: "2026-12-20",
          source: "manual",
          is_verified: true,
          created_at: "2026-12-20T00:00:00Z",
        },
      ],
      total: 1,
    });

    render(
      <ThemeProvider>
        <TransactionsPage />
      </ThemeProvider>,
    );

    await waitFor(() => {
      expect(screen.getAllByText("Swiggy Order").length).toBeGreaterThanOrEqual(
        1,
      );
    });
  });
});
