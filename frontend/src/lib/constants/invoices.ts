import type { BadgeTone } from "@/lib/constants/transactions";

export type InvoiceStatusValue = "draft" | "sent" | "paid" | "overdue";
export type InvoiceStatusFilterValue = "all" | InvoiceStatusValue;

export const INVOICES_PAGE_COPY = {
  metaTitle: "Invoices — SnapLedger",
  title: "Invoices",
  subtitle: "Create client invoices and track payment status",
  mobileSubtitle: "Track client invoices and payments",
  createButton: "New Invoice",
  createButtonShort: "New",
  summaryAriaLabel: "Invoice Status Summary",
  filtersAriaLabel: "Invoice Filters",
  listAriaLabel: "Invoices List",
  dismissError: "Dismiss",
} as const;

export const INVOICE_STATUS_DISPLAY: Record<
  InvoiceStatusValue,
  { label: string; tone: BadgeTone; singularUnit: string; pluralUnit: string }
> = {
  draft: {
    label: "Draft",
    tone: "warning",
    singularUnit: "invoice",
    pluralUnit: "invoices",
  },
  sent: {
    label: "Sent",
    tone: "indigo",
    singularUnit: "invoice",
    pluralUnit: "invoices",
  },
  paid: {
    label: "Paid",
    tone: "success",
    singularUnit: "invoice",
    pluralUnit: "invoices",
  },
  overdue: {
    label: "Overdue",
    tone: "danger",
    singularUnit: "invoice",
    pluralUnit: "invoices",
  },
};

export const INVOICE_SUMMARY_STATUSES: readonly InvoiceStatusValue[] = [
  "draft",
  "sent",
  "paid",
  "overdue",
];

export const INVOICE_TAB_OPTIONS: readonly {
  value: InvoiceStatusFilterValue;
  label: string;
  mobileLabel: string;
}[] = [
  { value: "all", label: "All", mobileLabel: "All" },
  { value: "draft", label: "Draft", mobileLabel: "Draft" },
  { value: "sent", label: "Sent", mobileLabel: "Sent" },
  { value: "paid", label: "Paid", mobileLabel: "Paid" },
  { value: "overdue", label: "Overdue", mobileLabel: "Due" },
];

export const INVOICE_STATUS_FORM_OPTIONS: readonly {
  value: InvoiceStatusValue;
  label: string;
}[] = [
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
];

export const INVOICE_FILTER_COPY = {
  searchLabel: "Search client or invoice number",
  searchPlaceholder: "Search client or invoice #...",
  tabsAriaLabel: "Invoice status filter",
} as const;

export const INVOICE_TABLE_HEADERS = {
  invoiceNumber: "Invoice #",
  client: "Client Name & Email",
  issueDate: "Issue Date",
  dueDate: "Due Date",
  status: "Status",
  amount: "Total Amount",
  actions: "Actions",
} as const;

export const INVOICE_ACTION_LABELS = {
  viewAriaPrefix: "View invoice",
  sendAriaPrefix: "Send invoice",
  sendToClient: "Send to Client",
  downloadAriaPrefix: "Download PDF for",
  markPaid: "Mark Paid",
  alreadyPaid: "Paid",
  markPaidAriaPrefix: "Mark",
  markPaidAriaSuffix: "as paid",
  editAriaPrefix: "Edit invoice",
  deleteAriaPrefix: "Delete invoice",
} as const;

export const INVOICE_PREVIEW_COPY = {
  sectionAriaLabel: "Selected Invoice Detail Preview",
  title: "Invoice Detail Preview",
  sendToClient: "Send to Client",
  markAsSent: "Mark as Sent",
  markAsPaid: "Mark as Paid",
  downloadPdf: "Download PDF",
  billedTo: "Billed To",
  gstinPrefix: "GSTIN:",
  issueDate: "Issue Date",
  dueDate: "Due Date",
  descriptionHeader: "Description",
  qtyHeader: "Qty",
  rateHeader: "Rate",
  lineTotalHeader: "Line Total",
  defaultLineDescription: "Professional services",
  subtotal: "Subtotal",
  taxPrefix: "GST / Tax",
  grandTotal: "Grand Total",
} as const;

export const INVOICE_EMPTY_STATE_COPY = {
  title: "No invoices found",
  description:
    "Try changing your status filter or search query, or create your first client invoice.",
  ctaLabel: "New Invoice",
} as const;

export const INVOICE_DELETE_CONFIRM_COPY = {
  messagePrefix: "Delete invoice",
  messageSuffix: "? This action cannot be undone.",
} as const;

export const INVOICE_SEND_DIALOG_COPY = {
  title: "Send Invoice to Client",
  subtitle: "Email this invoice summary and link directly to your client.",
  emailLabel: "Recipient Email",
  emailPlaceholder: "billing@company.com",
  messageLabel: "Custom Note (optional)",
  messagePlaceholder: "Add a short note or payment instructions...",
  cancel: "Cancel",
  submit: "Send Email",
  sending: "Sending...",
  closeAriaLabel: "Close send invoice dialog",
  invoiceNumberLabel: "Invoice",
  amountLabel: "Amount",
  dueDateLabel: "Due Date",
} as const;

export const INVOICE_DRAWER_COPY = {
  createTitle: "New Invoice",
  createSubtitle: "Create a client invoice and set a due date",
  editTitle: "Edit Invoice",
  editSubtitle: "Update client details, status, or amount",
  closeAriaLabel: "Close invoice drawer",
  cancel: "Cancel",
  createSubmit: "Create Invoice",
  updateSubmit: "Save Changes",
  saving: "Saving...",
} as const;

export const INVOICE_FORM_FIELDS = {
  invoiceNumber: {
    label: "Invoice #",
    placeholder: "e.g. INV-2026-0042",
  },
  clientName: {
    label: "Client Name",
    placeholder: "e.g. FinStack Technologies",
  },
  clientEmail: {
    label: "Client Email (optional)",
    placeholder: "billing@company.com",
  },
  clientAddress: {
    label: "Client Address (optional)",
    placeholder: "Indiranagar, Bengaluru 560038",
  },
  clientGstin: {
    label: "GSTIN (optional)",
    placeholder: "e.g. 29AABCF1234D1Z5",
  },
  taxRate: {
    label: "GST / Tax (%)",
    placeholder: "18",
  },
  lineItems: {
    label: "Line Items (optional)",
    addButton: "Add Line Item",
    descriptionPlaceholder: "Item or service description",
    qtyPlaceholder: "Qty",
    ratePlaceholder: "Rate",
    removeAria: "Remove line item",
  },
  amount: {
    label: "Amount",
    placeholder: "0.00",
  },
  currency: {
    label: "Currency",
    placeholder: "INR",
  },
  status: {
    label: "Status",
  },
  issueDate: {
    label: "Issue Date",
  },
  dueDate: {
    label: "Due Date",
  },
  description: {
    label: "Description / Notes (optional)",
    placeholder: "Scope of work, line items, or payment instructions...",
  },
  userId: {
    label: "User ID (temporary until auth)",
    placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    helper: "Pre-filled from NEXT_PUBLIC_DEMO_USER_ID when configured.",
  },
} as const;

export const INVOICE_VALIDATION_MESSAGES = {
  userIdInvalid: "Please enter a valid User UUID.",
  invoiceNumberRequired: "Invoice number is required.",
  invoiceNumberPattern: "Invoice number must follow the format INV-YYYY-0001.",
  invoiceNumberMaxLength: "Invoice number must be 50 characters or fewer.",
  clientNameRequired: "Client name is required.",
  clientNameMaxLength: "Client name must be 150 characters or fewer.",
  clientEmailInvalid: "Please enter a valid email address.",
  clientEmailMaxLength: "Client email must be 255 characters or fewer.",
  amountPositive: "Amount must be greater than 0.",
  currencyLength: "Currency must be a 3-letter ISO code (e.g. INR).",
  issueDateRequired: "Issue date is required.",
  dueDateRequired: "Due date is required.",
  dueDateBeforeIssue: "Due date cannot be earlier than the issue date.",
  descriptionMaxLength: "Description must be 1000 characters or fewer.",
} as const;
