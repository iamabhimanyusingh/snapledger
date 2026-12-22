import { NumberValues } from "@/lib/constants/numbers";

export const DASHBOARD_CONFIG = {
  fetchLimit: NumberValues.twoHundred,
  recentTransactionsLimit: NumberValues.six,
  trendMonthsCount: NumberValues.six,
} as const;

export const DASHBOARD_HEADER_COPY = {
  title: "Dashboard",
  subtitle: "Financial overview for SnapLedger",
  smartParseLabel: "Smart Parse",
  smartParseHref: "/smart-parse",
  addTransactionLabel: "Add Transaction",
  addTransactionShort: "Add",
  addTransactionHref: "/transactions",
} as const;

export const DASHBOARD_KPI_COPY = {
  sectionAriaLabel: "Key Financial Metrics",
  totalIncome: {
    label: "Total Income",
    hint: "Across income entries",
  },
  totalExpenses: {
    label: "Total Expenses",
    hint: "Across expense entries",
  },
  netCashFlow: {
    label: "Net Cash Flow",
    positiveHint: "Surplus this period",
    negativeHint: "Deficit this period",
  },
  pendingInvoices: {
    label: "Pending Invoices",
    badgeSuffix: "pending",
    hint: "owed by clients",
    href: "/invoices",
  },
} as const;

export const CASH_FLOW_CHART_COPY = {
  title: "Cash Flow Trend (6 Months)",
  subtitle: "Monthly income vs expenses",
  incomeLabel: "Income",
  expenseLabel: "Expenses",
  incomeColor: "#10B981",
  expenseColor: "#F43F5E",
  emptyTitle: "No cash flow data yet",
  emptyDescription:
    "Add income or expense entries to visualize your 6-month cash flow trend.",
} as const;

export const CATEGORY_CHART_COPY = {
  title: "Spending by Category",
  subtitle: "Expense breakdown across categories",
  centerLabel: "Total",
  emptyTitle: "No expenses yet",
  emptyDescription:
    "Add your first expense transaction to see your category spending breakdown.",
  emptyCtaLabel: "Add Transaction",
} as const;

export const CATEGORY_CHART_COLORS: readonly string[] = [
  "#4F46E5", // Indigo
  "#0EA5E9", // Sky
  "#F59E0B", // Amber
  "#10B981", // Emerald
  "#F43F5E", // Rose
  "#8B5CF6", // Violet
];

export const INVOICE_SUMMARY_COPY = {
  title: "Invoice Snapshot",
  subtitle: "Totals grouped by current status",
  manageLabel: "Manage invoices →",
  manageHref: "/invoices",
} as const;

export const RECENT_TRANSACTIONS_COPY = {
  title: "Recent Transactions",
  subtitle: "Latest entries across income and expenses",
  viewAllLabel: "View all →",
  viewAllHref: "/transactions",
  emptyTitle: "No transactions yet",
  emptyDescription:
    "Once you add income or expenses, your latest entries will appear here.",
  emptyCtaLabel: "Add Transaction",
} as const;

export const DASHBOARD_ERRORS = {
  loadTransactionsFailed: "Failed to load transactions for the dashboard.",
  loadInvoicesFailed: "Failed to load invoices for the dashboard.",
  dismissLabel: "Dismiss",
} as const;
