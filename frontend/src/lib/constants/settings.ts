export type SettingsTabValue = "profile" | "categories" | "budget";

export const SETTINGS_STORAGE_KEYS = {
  profile: "snapledger_profile",
  preferences: "snapledger_preferences",
} as const;

export const SETTINGS_PAGE_COPY = {
  title: "Settings",
  subtitle: "Manage your profile, custom categories, and monthly budget",
  mobileSubtitle: "Profile, categories, and monthly budget",
  dismissMessage: "Dismiss",
} as const;

export const SETTINGS_TABS: readonly {
  value: SettingsTabValue;
  label: string;
}[] = [
  { value: "profile", label: "Profile" },
  { value: "categories", label: "Categories" },
  { value: "budget", label: "Monthly Budget" },
];

export const CATEGORIES_CARD_COPY = {
  title: "Expense & Income Categories",
  mobileTitle: "Categories",
  subtitle:
    "Organize transactions and AI smart-parse suggestions with custom categories.",
  addButton: "Add Category",
  addButtonShort: "Add",
  emptyTitle: "No categories yet",
  emptyDescription:
    "Add your first expense or income category to organize entries.",
  editAriaPrefix: "Edit",
  deleteAriaPrefix: "Delete",
  deleteConfirmPrefix: "Delete category",
  deleteConfirmSuffix: "? Existing transactions will keep their category text.",
} as const;

export const CATEGORY_DRAWER_COPY = {
  createTitle: "Add Category",
  createSubtitle:
    "Create a custom category for transactions and AI Smart Parse",
  editTitle: "Edit Category",
  editSubtitle: "Update category name, type, or color dot",
  closeAriaLabel: "Close category drawer",
  nameLabel: "Category Name",
  namePlaceholder: "e.g. Subscriptions",
  typeLabel: "Type",
  colorLabel: "Color",
  cancel: "Cancel",
  createSubmit: "Add Category",
  updateSubmit: "Save Changes",
  saving: "Saving...",
} as const;

export const CATEGORY_COLOR_SWATCHES: readonly {
  value: string;
  label: string;
}[] = [
  { value: "#4F46E5", label: "Indigo" },
  { value: "#0EA5E9", label: "Sky" },
  { value: "#F59E0B", label: "Amber" },
  { value: "#8B5CF6", label: "Violet" },
  { value: "#10B981", label: "Emerald" },
  { value: "#F43F5E", label: "Rose" },
];

export const BUDGET_CARD_COPY = {
  title: "Monthly Budget & Currency",
  subtitle:
    "Set your default reporting currency and monthly spending threshold.",
  currencyLabel: "Default Currency",
  monthlyLimitLabel: "Monthly Spending Limit",
  monthlyLimitPlaceholder: "80000",
  progressLabelPrefix: "Spend Progress",
  progressUsedSuffix: "used",
  noBudgetSet: "Set a monthly spending limit above to track your progress.",
  saveButton: "Save Changes",
  saving: "Saving...",
  savedMessage: "Budget & currency saved.",
} as const;

export const PROFILE_CARD_COPY = {
  title: "Profile",
  subtitle: "Authenticated account details loaded from your session.",
  nameLabel: "Full Name",
  namePlaceholder: "e.g. Aarav Mehta",
  roleLabel: "Role / Title",
  rolePlaceholder: "e.g. Freelance Designer",
  emailLabel: "Email Address",
  emailPlaceholder: "e.g. aarav@snapledger.local",
  demoUserIdLabel: "Account ID",
  demoUserIdUnset: "Not signed in",
  saveButton: "Save Profile",
  savedMessage: "Profile saved.",
} as const;

export const DEFAULT_PROFILE = {
  name: "",
  role: "",
  email: "",
} as const;

export const PREFERENCES_CARD_COPY = {
  title: "Preferences",
  subtitle: "Customize your theme appearance and default reporting currency.",
  appearanceLabel: "Appearance",
  lightTitle: "Light",
  lightDescription: "Bright canvas with high-contrast slate text",
  darkTitle: "Dark",
  darkDescription: "Deep slate surfaces tuned for low-light work",
  currencyLabel: "Default Currency",
  currencySavedMessage: "Default currency updated.",
} as const;

export const CURRENCY_OPTIONS = [
  { value: "INR", label: "INR (₹) — Indian Rupee" },
  { value: "USD", label: "USD ($) — US Dollar" },
  { value: "EUR", label: "EUR (€) — Euro" },
] as const;

export const DATA_EXPORT_COPY = {
  title: "Data & Export",
  subtitle:
    "Download up to 200 recent records from your workspace as CSV files.",
  transactionsTitle: "Transactions CSV",
  transactionsDescription: "Exports recent income and expense entries.",
  transactionsButton: "Export Transactions",
  invoicesTitle: "Invoices CSV",
  invoicesDescription: "Exports recent client invoices and payment statuses.",
  invoicesButton: "Export Invoices",
  exporting: "Exporting...",
  exportedTransactionsPrefix: "Exported",
  exportedTransactionsSuffix: "transactions to snapledger-transactions.csv.",
  exportedInvoicesPrefix: "Exported",
  exportedInvoicesSuffix: "invoices to snapledger-invoices.csv.",
} as const;

export const INVOICE_CSV_CONFIG = {
  filename: "snapledger-invoices.csv",
  headers: [
    "Invoice #",
    "Client Name",
    "Client Email",
    "Issue Date",
    "Due Date",
    "Status",
    "Currency",
    "Amount",
    "Description",
  ] as readonly string[],
} as const;
