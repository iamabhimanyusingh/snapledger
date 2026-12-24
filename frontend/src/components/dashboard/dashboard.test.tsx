import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";

import {
  buildMonthlyCashFlow,
  CashFlowChart,
} from "@/components/dashboard/CashFlowChart";
import {
  buildCategoryBreakdown,
  CategoryChart,
} from "@/components/dashboard/CategoryChart";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { InvoiceSummary } from "@/components/dashboard/InvoiceSummary";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import {
  CASH_FLOW_CHART_COPY,
  CATEGORY_CHART_COPY,
  RECENT_TRANSACTIONS_COPY,
} from "@/lib/constants/dashboard";
import type { TransactionRead } from "@/lib/schemas/transaction";

jest.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  BarChart: ({ children }: { children: ReactNode }) => (
    <div data-testid="bar-chart">{children}</div>
  ),
  PieChart: ({ children }: { children: ReactNode }) => (
    <div data-testid="pie-chart">{children}</div>
  ),
  CartesianGrid: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
  Bar: () => null,
  Pie: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Cell: () => null,
}));

const sampleTx: TransactionRead = {
  id: "11111111-1111-4111-8111-111111111111",
  user_id: "22222222-2222-4222-8222-222222222222",
  type: "expense",
  amount: 1200,
  currency: "INR",
  merchant: "Swiggy",
  category: "Food & Dining",
  transaction_date: "2026-12-10",
  source: "sms_ai",
  is_verified: true,
  created_at: "2026-12-10T10:00:00Z",
};

describe("Dashboard helpers", () => {
  it("builds monthly cash flow buckets cleanly", () => {
    expect(buildMonthlyCashFlow([], null)).toEqual([]);

    const ref = new Date(2026, 11, 20);
    const points = buildMonthlyCashFlow(
      [
        sampleTx,
        {
          ...sampleTx,
          id: "33333333-3333-4333-8333-333333333333",
          type: "income",
          amount: 50000,
        },
        {
          ...sampleTx,
          id: "44444444-4444-4444-8444-444444444444",
          transaction_date: "2020-01-01",
        },
      ],
      ref,
      3,
    );

    expect(points).toHaveLength(3);
    expect(points[2].income).toBe(50000);
    expect(points[2].expense).toBe(1200);
  });

  it("builds sorted category breakdown with percentages", () => {
    const map = new Map([
      ["Bills", 250],
      ["Food", 750],
    ]);
    const { items, total } = buildCategoryBreakdown(map);
    expect(total).toBe(1000);
    expect(items[0].category).toBe("Food");
    expect(items[0].percentage).toBe(75);
    expect(items[1].percentage).toBe(25);
  });
});

describe("Dashboard components", () => {
  it("renders DashboardHeader with quick action links", () => {
    render(
      <ThemeProvider>
        <DashboardHeader />
      </ThemeProvider>,
    );
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Smart Parse/i })).toHaveAttribute(
      "href",
      "/smart-parse",
    );
  });

  it("renders KpiCard in loaded, linked, and loading states", () => {
    const { rerender } = render(
      <KpiCard
        label="Total Income"
        value="₹50,000"
        icon={<span>₹</span>}
        tone="success"
        badgeText="+12%"
        hint="this month"
        href="/transactions"
      />,
    );
    expect(screen.getByRole("link")).toHaveAttribute("href", "/transactions");
    expect(screen.getByText("₹50,000")).toBeInTheDocument();
    expect(screen.getByText("+12%")).toBeInTheDocument();

    rerender(
      <KpiCard
        label="Total Income"
        value="₹50,000"
        icon={<span>₹</span>}
        tone="success"
        loading
      />,
    );
    expect(screen.queryByText("₹50,000")).not.toBeInTheDocument();
  });

  it("renders CashFlowChart loading, empty, and populated states", () => {
    const { rerender } = render(<CashFlowChart data={[]} loading />);
    expect(screen.queryByTestId("bar-chart")).not.toBeInTheDocument();

    rerender(<CashFlowChart data={[]} loading={false} />);
    expect(
      screen.getByText(CASH_FLOW_CHART_COPY.emptyTitle),
    ).toBeInTheDocument();

    rerender(
      <CashFlowChart
        data={[{ key: "2026-12", month: "Dec", income: 1000, expense: 400 }]}
        loading={false}
      />,
    );
    expect(screen.getByTestId("bar-chart")).toBeInTheDocument();
  });

  it("renders CategoryChart loading, empty, and populated states", () => {
    const { rerender } = render(
      <CategoryChart data={[]} totalSpend={0} loading />,
    );
    expect(screen.queryByTestId("pie-chart")).not.toBeInTheDocument();

    rerender(<CategoryChart data={[]} totalSpend={0} loading={false} />);
    expect(
      screen.getByText(CATEGORY_CHART_COPY.emptyTitle),
    ).toBeInTheDocument();

    rerender(
      <CategoryChart
        data={[
          {
            category: "Food & Dining",
            amount: 1200,
            percentage: 100,
            color: "#4F46E5",
          },
        ]}
        totalSpend={1200}
        loading={false}
      />,
    );
    expect(screen.getByTestId("pie-chart")).toBeInTheDocument();
    expect(screen.getByText("Food & Dining")).toBeInTheDocument();
  });

  it("renders InvoiceSummary with singular/plural labels", () => {
    render(
      <InvoiceSummary
        loading={false}
        totals={{
          draft: { amount: 0, count: 0 },
          sent: { amount: 5000, count: 1 },
          paid: { amount: 15000, count: 2 },
          overdue: { amount: 0, count: 0 },
        }}
      />,
    );
    expect(screen.getByText("1 invoice")).toBeInTheDocument();
    expect(screen.getByText("2 invoices")).toBeInTheDocument();
  });

  it("renders RecentTransactions empty and populated states", () => {
    const { rerender } = render(
      <RecentTransactions items={[]} loading={false} />,
    );
    expect(
      screen.getByText(RECENT_TRANSACTIONS_COPY.emptyTitle),
    ).toBeInTheDocument();

    rerender(<RecentTransactions items={[sampleTx]} loading={false} />);
    expect(screen.getAllByText("Swiggy").length).toBeGreaterThanOrEqual(1);
  });
});
