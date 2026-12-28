import { NumberValues } from "@/lib/constants/numbers";

export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000",
  defaultPageSize: NumberValues.eight,
  invoicesPageSize: NumberValues.ten,
  maxPageSize: NumberValues.twoHundred,
  searchDebounceMs: NumberValues.threeHundred,
} as const;

export const API_ENDPOINTS = {
  authRegister: "/api/v1/auth/register",
  authVerifyOtp: "/api/v1/auth/verify-otp",
  authResendOtp: "/api/v1/auth/resend-otp",
  authLogin: "/api/v1/auth/login",
  authMe: "/api/v1/auth/me",
  transactions: "/api/v1/transactions/",
  transactionById: (id: string) => `/api/v1/transactions/${id}`,
  invoices: "/api/v1/invoices/",
  invoiceById: (id: string) => `/api/v1/invoices/${id}`,
  invoiceSendById: (id: string) => `/api/v1/invoices/${id}/send`,
  categories: "/api/v1/categories/",
  categoryById: (id: string) => `/api/v1/categories/${id}`,
  settings: "/api/v1/settings/",
  settingsAvatar: "/api/v1/settings/avatar",
  smartParseText: "/api/v1/smart-parse/text",
  smartParseReceipt: "/api/v1/smart-parse/receipt",
  health: "/health",
} as const;

export const API_ERRORS = {
  networkError:
    "Unable to reach the server. Please check that the API is running.",
  unexpectedError: "Something went wrong. Please try again.",
  invalidResponse: "Received an unexpected response format from the server.",
  loadTransactionsFailed: "Failed to load transactions.",
  saveTransactionFailed: "Failed to save transaction.",
  deleteTransactionFailed: "Failed to delete transaction.",
  loadInvoicesFailed: "Failed to load invoices.",
  saveInvoiceFailed: "Failed to save invoice.",
  updateInvoiceStatusFailed: "Failed to update invoice status.",
  deleteInvoiceFailed: "Failed to delete invoice.",
  sendInvoiceFailed: "Failed to send invoice email.",
  loadCategoriesFailed: "Failed to load categories.",
  saveCategoryFailed: "Failed to save category.",
  deleteCategoryFailed: "Failed to delete category.",
  loadSettingsFailed: "Failed to load settings.",
  saveSettingsFailed: "Failed to save settings.",
  saveAvatarFailed: "Failed to upload profile picture.",
  deleteAvatarFailed: "Failed to remove profile picture.",
  smartParseFailed: "Failed to extract transaction details.",
  verifyTransactionFailed: "Failed to verify transaction.",
  exportTransactionsFailed: "Failed to export transactions CSV.",
  exportInvoicesFailed: "Failed to export invoices CSV.",
  loginFailed: "Invalid email or password.",
  registerFailed: "Failed to create account.",
  verifyOtpFailed: "Failed to verify code. Please try again.",
  resendOtpFailed: "Failed to resend verification code.",
} as const;
