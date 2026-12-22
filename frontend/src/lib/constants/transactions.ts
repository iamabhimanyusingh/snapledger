export type BadgeTone = "indigo" | "success" | "danger" | "warning" | "neutral";

export type TransactionTypeValue = "expense" | "income";
export type TransactionSourceValue = "manual" | "receipt_ai" | "sms_ai";
export type TransactionTypeFilterValue = "all" | TransactionTypeValue;
export type DateRangePresetValue =
  "current_month" | "last_month" | "last_90_days" | "all_time";

export const TRANSACTIONS_PAGE_COPY = {
  metaTitle: "Transactions — SnapLedger",
  title: "Transactions",
  subtitle: "Search, filter, and manage your income and expenses",
  mobileSubtitle: "Search, filter, and manage your entries",
  exportCsv: "Export CSV",
  addTransaction: "Add Transaction",
  addTransactionShort: "Add",
  filtersAriaLabel: "Transaction Filters",
  listAriaLabel: "Transactions List",
  dismissError: "Dismiss",
} as const;

export const TRANSACTION_FILTER_COPY = {
  searchLabel: "Search vendor or title",
  searchPlaceholder: "Search vendor or title...",
  categoryLabel: "Category",
  allCategoriesLabel: "All Categories",
  allCategoriesValue: "all",
  typeGroupAriaLabel: "Transaction type filter",
  dateRangeLabel: "Date range",
} as const;

export const TRANSACTION_CATEGORIES = [
  "Income",
  "Food & Dining",
  "Software",
  "Travel",
  "Bills",
] as const;

export type TransactionCategory = (typeof TRANSACTION_CATEGORIES)[number];

export const CATEGORY_BADGE_TONES: Record<string, BadgeTone> = {
  Income: "success",
  "Food & Dining": "warning",
  Software: "indigo",
  Travel: "neutral",
  Bills: "danger",
};

export const TYPE_FILTER_OPTIONS: readonly {
  value: TransactionTypeFilterValue;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "expense", label: "Expense" },
  { value: "income", label: "Income" },
];

export const TYPE_FORM_OPTIONS: readonly {
  value: TransactionTypeValue;
  label: string;
}[] = [
  { value: "expense", label: "Expense" },
  { value: "income", label: "Income" },
];

export const SOURCE_DISPLAY: Record<
  TransactionSourceValue,
  { label: string; tone: BadgeTone }
> = {
  sms_ai: { label: "AI SMS", tone: "indigo" },
  receipt_ai: { label: "AI Receipt", tone: "indigo" },
  manual: { label: "Manual", tone: "neutral" },
};

export const SOURCE_FORM_OPTIONS: readonly {
  value: TransactionSourceValue;
  label: string;
}[] = [
  { value: "manual", label: "Manual" },
  { value: "receipt_ai", label: "AI Receipt" },
  { value: "sms_ai", label: "AI SMS" },
];

export const DATE_RANGE_OPTIONS: readonly {
  value: DateRangePresetValue;
  label: string;
}[] = [
  { value: "current_month", label: "This month" },
  { value: "last_month", label: "Last month" },
  { value: "last_90_days", label: "Last 90 days" },
  { value: "all_time", label: "All time" },
];

export const TABLE_HEADERS = {
  date: "Date",
  merchant: "Title / Vendor",
  category: "Category",
  source: "Source",
  amount: "Amount",
  actions: "Actions",
} as const;

export const TABLE_ACTION_LABELS = {
  editPrefix: "Edit",
  deletePrefix: "Delete",
  transactionSuffix: "transaction",
} as const;

export const EMPTY_STATE_COPY = {
  title: "No transactions found",
  description:
    "Try adjusting your search or filter criteria, or add your first transaction to get started.",
  ctaLabel: "Add Transaction",
} as const;

export const DELETE_CONFIRM_COPY = {
  messagePrefix: "Delete transaction for",
  messageSuffix: "? This action cannot be undone.",
} as const;

export const PAGINATION_COPY = {
  navAriaLabel: "Pagination",
  showing: "Showing",
  of: "of",
  previous: "Previous",
  next: "Next",
  ellipsis: "…",
  zeroRange: "0",
} as const;

export const DRAWER_COPY = {
  createTitle: "Add Transaction",
  createSubtitle: "Record a new income or expense entry",
  editTitle: "Edit Transaction",
  editSubtitle: "Update the details for this entry",
  closeAriaLabel: "Close drawer",
  cancel: "Cancel",
  createSubmit: "Save Transaction",
  updateSubmit: "Save Changes",
  saving: "Saving...",
} as const;

export const FORM_FIELDS = {
  type: { label: "Transaction Type" },
  merchant: {
    label: "Title / Vendor",
    placeholder: "e.g. Swiggy, Razorpay Retainer",
  },
  amount: {
    label: "Amount (INR)",
    placeholder: "0.00",
  },
  currency: {
    label: "Currency",
    placeholder: "INR",
  },
  category: {
    label: "Category",
    placeholder: "Select a category",
  },
  transactionDate: {
    label: "Date",
  },
  source: {
    label: "Source",
  },
  notes: {
    label: "Notes (optional)",
    placeholder: "Add any extra details or reference numbers...",
  },
  userId: {
    label: "User ID (temporary until auth)",
    placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    helper: "Pre-filled from NEXT_PUBLIC_DEMO_USER_ID when configured.",
  },
} as const;

export const FORM_VALIDATION_MESSAGES = {
  userIdInvalid: "Please enter a valid User UUID.",
  amountPositive: "Amount must be greater than 0.",
  merchantRequired: "Title / Vendor is required.",
  merchantMaxLength: "Title / Vendor must be 150 characters or fewer.",
  categoryRequired: "Category is required.",
  dateRequired: "Date is required.",
  currencyLength: "Currency must be a 3-letter ISO code (e.g. INR).",
  notesMaxLength: "Notes must be 500 characters or fewer.",
} as const;

export const CSV_CONFIG = {
  filename: "snapledger-transactions.csv",
  headers: [
    "Date",
    "Title / Vendor",
    "Type",
    "Category",
    "Source",
    "Currency",
    "Amount",
    "Notes",
  ] as readonly string[],
} as const;

export const CURRENCY_DEFAULTS = {
  code: "INR",
  locale: "en-IN",
  incomePrefix: "+",
  expensePrefix: "-",
} as const;
