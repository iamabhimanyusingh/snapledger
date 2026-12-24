import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { TransactionDrawer } from "@/components/transactions/TransactionDrawer";
import { TransactionFilters } from "@/components/transactions/TransactionFilters";
import { TransactionTable } from "@/components/transactions/TransactionTable";
import { useCategories } from "@/lib/hooks/useCategories";
import type { TransactionRead } from "@/lib/schemas/transaction";

jest.mock("@/lib/hooks/useCategories", () => ({
  useCategories: jest.fn(),
}));

const mockedUseCategories = useCategories as jest.MockedFunction<
  typeof useCategories
>;

const sampleTx: TransactionRead = {
  id: "11111111-1111-4111-8111-111111111111",
  user_id: "22222222-2222-4222-8222-222222222222",
  type: "expense",
  amount: 450,
  currency: "INR",
  merchant: "Swiggy",
  category: "Food & Dining",
  transaction_date: "2026-12-20",
  source: "sms_ai",
  is_verified: false,
  created_at: "2026-12-20T10:00:00Z",
};

describe("TransactionFilters", () => {
  it("triggers search, category, type, and date range handlers", () => {
    mockedUseCategories.mockReturnValue({
      categories: [],
      categoryNames: ["Food & Dining", "Bills"],
      loading: false,
    });
    const onSearch = jest.fn();
    const onCategory = jest.fn();
    const onType = jest.fn();
    const onDateRange = jest.fn();

    render(
      <TransactionFilters
        search=""
        onSearchChange={onSearch}
        category="all"
        onCategoryChange={onCategory}
        typeFilter="all"
        onTypeFilterChange={onType}
        dateRange="all_time"
        onDateRangeChange={onDateRange}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText("Search vendor or title..."), {
      target: { value: "Uber" },
    });
    expect(onSearch).toHaveBeenCalledWith("Uber");

    fireEvent.change(screen.getByLabelText("Category"), {
      target: { value: "Bills" },
    });
    expect(onCategory).toHaveBeenCalledWith("Bills");

    fireEvent.click(screen.getByRole("button", { name: "Income" }));
    expect(onType).toHaveBeenCalledWith("income");

    fireEvent.change(screen.getByLabelText("Date range"), {
      target: { value: "current_month" },
    });
    expect(onDateRange).toHaveBeenCalledWith("current_month");
  });
});

describe("TransactionTable", () => {
  it("renders empty state and handles add click", () => {
    const onAdd = jest.fn();
    render(
      <TransactionTable
        items={[]}
        loading={false}
        deletingId={null}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
        onAddClick={onAdd}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Add Transaction/i }));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it("renders Draft badge for unverified rows and triggers edit/delete", () => {
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    render(
      <TransactionTable
        items={[sampleTx]}
        loading={false}
        deletingId={null}
        onEdit={onEdit}
        onDelete={onDelete}
        onAddClick={jest.fn()}
      />,
    );

    expect(screen.getAllByText("Draft").length).toBeGreaterThanOrEqual(1);
    fireEvent.click(
      screen.getAllByRole("button", { name: /Edit Swiggy transaction/i })[0],
    );
    expect(onEdit).toHaveBeenCalledWith(sampleTx);

    fireEvent.click(
      screen.getAllByRole("button", { name: /Delete Swiggy transaction/i })[0],
    );
    expect(onDelete).toHaveBeenCalledWith(sampleTx);
  });
});

describe("TransactionDrawer & TransactionForm", () => {
  beforeEach(() => {
    mockedUseCategories.mockReturnValue({
      categories: [],
      categoryNames: ["Income", "Food & Dining"],
      loading: false,
    });
  });

  it("shows validation errors on empty submit and calls onCreate with valid input", async () => {
    const onCreate = jest.fn().mockResolvedValue(undefined);
    render(
      <TransactionDrawer
        open
        mode="create"
        onClose={jest.fn()}
        onCreate={onCreate}
        onUpdate={jest.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Save Transaction" }));
    expect(
      await screen.findByText("Title / Vendor is required."),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Title \/ Vendor/i), {
      target: { value: "Swiggy" },
    });
    fireEvent.change(screen.getByLabelText(/Amount/i), {
      target: { value: "350" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save Transaction" }));

    await waitFor(() => {
      expect(onCreate).toHaveBeenCalledTimes(1);
    });
    expect(onCreate.mock.calls[0][0]).toMatchObject({
      merchant: "Swiggy",
      amount: 350,
      type: "expense",
    });
  });
});
