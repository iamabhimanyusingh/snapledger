import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import { useAuth } from "@/components/auth/AuthProvider";
import { CategoriesCard } from "@/components/settings/CategoriesCard";
import { CategoryDrawer } from "@/components/settings/CategoryDrawer";
import { DataExportCard } from "@/components/settings/DataExportCard";
import { MonthlyBudgetCard } from "@/components/settings/MonthlyBudgetCard";
import { PreferencesCard } from "@/components/settings/PreferencesCard";
import { ProfileSettingsCard } from "@/components/settings/ProfileSettingsCard";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { listInvoices } from "@/lib/services/invoices";
import { removeAvatar, uploadAvatar } from "@/lib/services/settings";
import { listTransactions } from "@/lib/services/transactions";
import { exportInvoicesToCsv, exportTransactionsToCsv } from "@/lib/utils/csv";

jest.mock("@/components/auth/AuthProvider", () => ({
  useAuth: jest.fn(),
}));
jest.mock("@/lib/services/settings", () => ({
  uploadAvatar: jest.fn(),
  removeAvatar: jest.fn(),
}));
jest.mock("@/lib/services/transactions", () => ({
  listTransactions: jest.fn(),
}));
jest.mock("@/lib/services/invoices", () => ({
  listInvoices: jest.fn(),
}));
jest.mock("@/lib/utils/csv", () => ({
  exportTransactionsToCsv: jest.fn(),
  exportInvoicesToCsv: jest.fn(),
}));

const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockedUploadAvatar = uploadAvatar as jest.MockedFunction<
  typeof uploadAvatar
>;
const mockedRemoveAvatar = removeAvatar as jest.MockedFunction<
  typeof removeAvatar
>;
const mockedListTransactions = listTransactions as jest.MockedFunction<
  typeof listTransactions
>;
const mockedListInvoices = listInvoices as jest.MockedFunction<
  typeof listInvoices
>;

const uuid = "11111111-1111-4111-8111-111111111111";

const mockSettings = {
  id: uuid,
  name: "John Doe",
  email: "john@example.com",
  avatar_url: null,
  default_currency: "INR",
  monthly_budget: 80000,
  current_month_spend: 20000,
};

describe("Settings components", () => {
  it("renders ProfileSettingsCard, handles removeAvatar, and signs out", async () => {
    const updateUser = jest.fn();
    const logout = jest.fn();
    mockedUseAuth.mockReturnValue({
      user: {
        id: uuid,
        name: "John Doe",
        email: "john@example.com",
        avatar_url: "data:image/png;base64,old",
        is_verified: true,
        created_at: "2026-12-01T00:00:00Z",
      },
      token: "tok",
      loading: false,
      login: jest.fn(),
      register: jest.fn(),
      verifyOtp: jest.fn(),
      logout,
      updateUser,
    });
    mockedRemoveAvatar.mockResolvedValueOnce({
      ...mockSettings,
      avatar_url: null,
    });
    mockedUploadAvatar.mockResolvedValueOnce(mockSettings);

    render(<ProfileSettingsCard />);
    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("john@example.com")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Profile picture options" }),
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "Remove photo" }));

    await waitFor(() => {
      expect(mockedRemoveAvatar).toHaveBeenCalledTimes(1);
    });
    expect(updateUser).toHaveBeenCalledWith({ avatar_url: null });

    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(logout).toHaveBeenCalledTimes(1);
  });

  it("renders CategoriesCard and triggers add, edit, and delete", () => {
    const onAdd = jest.fn();
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    const categoryItem = {
      id: uuid,
      user_id: uuid,
      name: "Software",
      type: "expense" as const,
      color: "#4F46E5",
      created_at: "2026-12-01T00:00:00Z",
    };

    const { rerender } = render(
      <CategoriesCard
        items={[]}
        loading={false}
        deletingId={null}
        onAdd={onAdd}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );
    expect(screen.getByText("No categories yet")).toBeInTheDocument();

    rerender(
      <CategoriesCard
        items={[categoryItem]}
        loading={false}
        deletingId={null}
        onAdd={onAdd}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );
    expect(screen.getByText("Software")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Edit Software/i }));
    expect(onEdit).toHaveBeenCalledWith(categoryItem);
    fireEvent.click(screen.getByRole("button", { name: /Delete Software/i }));
    expect(onDelete).toHaveBeenCalledWith(categoryItem);
  });

  it("validates and submits CategoryDrawer", async () => {
    const onCreate = jest.fn().mockResolvedValue(undefined);
    render(
      <CategoryDrawer
        open
        mode="create"
        onClose={jest.fn()}
        onCreate={onCreate}
        onUpdate={jest.fn()}
      />,
    );

    const submitButtons = screen.getAllByRole("button", {
      name: "Add Category",
    });
    fireEvent.click(submitButtons[0]);
    expect(
      await screen.findByText("Category name is required."),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Category Name/i), {
      target: { value: "Subscriptions" },
    });
    fireEvent.click(submitButtons[0]);

    await waitFor(() => {
      expect(onCreate).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Subscriptions", type: "expense" }),
      );
    });
  });

  it("saves MonthlyBudgetCard limit and shows progress percentage", async () => {
    const onSave = jest.fn().mockResolvedValue(undefined);
    render(
      <MonthlyBudgetCard
        settings={mockSettings}
        loading={false}
        onSave={onSave}
      />,
    );

    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "25",
    );
    fireEvent.click(screen.getByRole("button", { name: /Save Changes/i }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({
        default_currency: "INR",
        monthly_budget: 80000,
      });
    });
  });

  it("switches theme and saves currency in PreferencesCard", async () => {
    const onSaveSettings = jest.fn().mockResolvedValue(undefined);
    render(
      <ThemeProvider>
        <PreferencesCard
          settings={mockSettings}
          onSaveSettings={onSaveSettings}
        />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /Dark/i }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    fireEvent.change(screen.getByLabelText(/Default Currency/i), {
      target: { value: "USD" },
    });
    await waitFor(() => {
      expect(onSaveSettings).toHaveBeenCalledWith({ default_currency: "USD" });
    });
  });

  it("exports transactions and invoices CSV from DataExportCard", async () => {
    mockedListTransactions.mockResolvedValueOnce({ items: [], total: 0 });
    mockedListInvoices.mockResolvedValueOnce({ items: [], total: 0 });

    render(<DataExportCard />);
    fireEvent.click(
      screen.getByRole("button", { name: /Export Transactions/i }),
    );
    await waitFor(() => {
      expect(exportTransactionsToCsv).toHaveBeenCalledWith([]);
    });

    fireEvent.click(screen.getByRole("button", { name: /Export Invoices/i }));
    await waitFor(() => {
      expect(exportInvoicesToCsv).toHaveBeenCalledWith([]);
    });
  });
});
