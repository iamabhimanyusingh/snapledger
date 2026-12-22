import type { BadgeTone } from "@/lib/constants/transactions";
import { NumberValues } from "@/lib/constants/numbers";

export type SmartParseMode = "sms" | "receipt";

export interface SampleSmsItem {
  id: string;
  label: string;
  text: string;
}

export const SMART_PARSE_PAGE_COPY = {
  metaTitle: "AI Smart Parse — SnapLedger",
  title: "AI Smart Parse",
  subtitle:
    "Extract transactions from bank SMS alerts or receipts with human review",
  dismissMessage: "Dismiss",
  savedVerifiedPrefix: "Transaction saved and verified.",
  savedDraftPrefix: "Transaction saved as draft for review.",
  viewTransactionsLabel: "View in Transactions →",
  viewTransactionsHref: "/transactions",
} as const;

export const PARSE_INPUT_COPY = {
  title: "Extract Transaction Details",
  subtitle: "Paste a bank or UPI alert, or upload a receipt image.",
  tabListAriaLabel: "Input source",
  tabSms: "Paste Bank/UPI SMS",
  tabReceipt: "Upload Receipt",
  smsLabel: "Bank or UPI SMS message",
  smsPlaceholder: "Paste an SMS or UPI notification here...",
  samplesLabel: "Try a sample",
  infoText:
    "AI extracts structured data as a draft. Nothing is saved until you confirm.",
  dropTitle: "Drop receipt image or PDF here",
  dropSubtitle: "Supports PNG, JPG, PDF, or TXT up to 10 MB",
  chooseFile: "Choose File",
  removeFile: "Remove file",
  extractButton: "Extract Transaction",
  extracting: "Extracting...",
  emptySmsError: "Please paste a bank SMS or UPI alert before extracting.",
  emptyFileError: "Please choose a receipt file before extracting.",
  fileTooLargeError: "File exceeds the 10 MB limit.",
  invalidFileTypeError: "Unsupported file type. Upload PNG, JPG, PDF, or TXT.",
} as const;

export const RECEIPT_UPLOAD_CONSTRAINTS = {
  maxBytes:
    NumberValues.ten *
    NumberValues.oneThousandTwentyFour *
    NumberValues.oneThousandTwentyFour,
  accept: "image/*,application/pdf,text/plain",
} as const;

export const SAMPLE_SMS_ITEMS: readonly SampleSmsItem[] = [
  {
    id: "swiggy-debit",
    label: "Swiggy Debit",
    text: "Rs. 450.00 debited from A/c XX1234 at Swiggy on 21-Dec-26. UPI Ref: 63541289.",
  },
  {
    id: "razorpay-credit",
    label: "Razorpay Credit",
    text: "INR 75,000.00 credited to A/c XX1234 from FinStack Technologies via Razorpay on 20-Dec-26. Ref: RZP991248.",
  },
  {
    id: "bescom-bill",
    label: "BESCOM Bill",
    text: "Rs. 4,120.00 paid to BESCOM from A/c XX1234 on 15-Dec-26. UPI Ref: 44120987.",
  },
] as const;

export const REVIEW_FORM_COPY = {
  title: "Review & Confirm",
  warningBanner: "AI Draft — Please verify before saving",
  emptyTitle: "No draft extracted yet",
  emptyDescription:
    "Paste a bank SMS or upload a receipt on the left, then click Extract Transaction to review the structured fields here.",
  confidenceSuffix: "confidence",
  titleFieldLabel: "Title / Vendor",
  amountFieldLabel: "Amount (₹)",
  typeFieldLabel: "Type",
  dateFieldLabel: "Date",
  categoryFieldLabel: "Category",
  notesFieldLabel: "Notes",
  notesPlaceholder: "Add any project tag or tax note...",
  userIdFieldLabel: "User ID (temporary until auth)",
  userIdPlaceholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
  userIdHelper: "Pre-filled from NEXT_PUBLIC_DEMO_USER_ID when configured.",
  discardButton: "Discard",
  saveDraftButton: "Save as Draft",
  confirmButton: "Confirm & Save",
  saving: "Saving...",
} as const;

export const SMART_PARSE_CATEGORIES = [
  "Food & Dining",
  "Software",
  "Travel",
  "Bills",
  "Income",
  "Other",
] as const;

export function getConfidenceMeta(confidence: number): {
  label: string;
  tone: BadgeTone;
} {
  const percent = Math.round(confidence * NumberValues.oneHundred);
  if (percent >= NumberValues.eighty) {
    return {
      label: `${percent}% ${REVIEW_FORM_COPY.confidenceSuffix}`,
      tone: "success",
    };
  }
  if (percent >= NumberValues.fiftyFive) {
    return {
      label: `${percent}% ${REVIEW_FORM_COPY.confidenceSuffix}`,
      tone: "warning",
    };
  }
  return {
    label: `${percent}% ${REVIEW_FORM_COPY.confidenceSuffix}`,
    tone: "danger",
  };
}

export const NEEDS_REVIEW_COPY = {
  title: "Pending AI Review",
  subtitle: "Draft transactions saved for verification before finalizing",
  verifyButton: "Verify",
  verifyingButton: "Verifying...",
  emptyTitle: "All caught up",
  emptyDescription:
    "There are no unverified transactions waiting for review right now.",
  verifyAriaPrefix: "Verify transaction",
} as const;
