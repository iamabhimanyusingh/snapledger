import { render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

import DashboardPage from "@/app/page";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { listInvoices } from "@/lib/services/invoices";
import { listTransactions } from "@/lib/services/transactions";

jest.mock("@/lib/services/transactions", () => ({
  listTransactions: jest.fn(),
}));
jest.mock("@/lib/services/invoices", () => ({
  listInvoices: jest.fn(),
}));
jest.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
  BarChart: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  PieChart: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  CartesianGrid: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
  Bar: () => null,
  Pie: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Cell: () => null,
}));

const mockedListTransactions = listTransactions as jest.MockedFunction<
  typeof listTransactions
>;
const mockedListInvoices = listInvoices as jest.MockedFunction<
  typeof listInvoices
>;

const uuid = "11111111-1111-4111-8111-111111111111";

describe("DashboardPage", () => {
  it("computes and displays live KPI metrics from transactions and invoices", async () => {
    mockedListTransactions.mockResolvedValueOnce({
      items: [
        {
          id: uuid,
          user_id: uuid,
          type: "income",
          amount: 50000,
          currency: "INR",
          merchant: "FinStack",
          category: "Freelance Income",
          transaction_date: "2026-12-20",
          source: "manual",
          is_verified: true,
          created_at: "2026-12-20T00:00:00Z",
        },
        {
          id: "22222222-2222-4222-8222-222222222222",
          user_id: uuid,
          type: "expense",
          amount: 10000,
          currency: "INR",
          merchant: "AWS",
          category: "Software & Tools",
          transaction_date: "2026-12-18",
          source: "manual",
          is_verified: true,
          created_at: "2026-12-18T00:00:00Z",
        },
      ],
      total: 2,
    });
    mockedListInvoices.mockResolvedValueOnce({
      items: [
        {
          id: "33333333-3333-4333-8333-333333333333",
          user_id: uuid,
          invoice_number: "INV-001",
          client_name: "Acme",
          amount: 25000,
          tax_rate: 0,
          currency: "INR",
          status: "sent",
          issue_date: "2026-12-01",
          due_date: "2026-12-30",
          created_at: "2026-12-01T00:00:00Z",
        },
      ],
      total: 1,
    });

    render(
      <ThemeProvider>
        <DashboardPage />
      </ThemeProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText("₹50,000")).toBeInTheDocument();
    });
    expect(screen.getAllByText("₹10,000").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("₹40,000")).toBeInTheDocument();
    expect(screen.getByText("₹25,000")).toBeInTheDocument();
    expect(screen.getByText("1 pending")).toBeInTheDocument();
  });

  it("displays error alert when API requests fail", async () => {
    mockedListTransactions.mockRejectedValueOnce(new Error("Tx API down"));
    mockedListInvoices.mockRejectedValueOnce(new Error("Inv API down"));

    render(
      <ThemeProvider>
        <DashboardPage />
      </ThemeProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText("Tx API down")).toBeInTheDocument();
      expect(screen.getByText("Inv API down")).toBeInTheDocument();
    });
  });
});
