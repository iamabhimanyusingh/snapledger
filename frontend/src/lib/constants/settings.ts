import { USER_PROFILE_PLACEHOLDER } from "@/lib/constants/navigation";

export const SETTINGS_STORAGE_KEYS = {
  profile: "snapledger_profile",
  preferences: "snapledger_preferences",
} as const;

export const SETTINGS_PAGE_COPY = {
  title: "Settings",
  subtitle: "Manage your profile, preferences, and data exports",
  dismissMessage: "Dismiss",
} as const;

export const PROFILE_CARD_COPY = {
  title: "Profile",
  subtitle:
    "Update your local display details until authentication is enabled.",
  nameLabel: "Full Name",
  namePlaceholder: "e.g. Aarav Mehta",
  roleLabel: "Role / Title",
  rolePlaceholder: "e.g. Freelance Designer",
  emailLabel: "Email Address",
  emailPlaceholder: "e.g. aarav@snapledger.local",
  demoUserIdLabel: "Active Demo User ID",
  demoUserIdUnset: "Not configured (NEXT_PUBLIC_DEMO_USER_ID)",
  saveButton: "Save Profile",
  savedMessage: "Profile saved locally.",
} as const;

export const DEFAULT_PROFILE = {
  name: USER_PROFILE_PLACEHOLDER.name,
  role: USER_PROFILE_PLACEHOLDER.role,
  email: "aarav@snapledger.local",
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

export const API_STATUS_COPY = {
  title: "System & API Status",
  subtitle: "Live connectivity check against the configured FastAPI backend.",
  endpointLabel: "API Base URL",
  statusLabel: "Backend Status",
  checking: "Checking…",
  connected: "Connected",
  unreachable: "Unreachable",
  refreshButton: "Recheck",
} as const;
