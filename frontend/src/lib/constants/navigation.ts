export type NavIconKey =
  "dashboard" | "transactions" | "smart-parse" | "invoices" | "settings";

export interface NavItem {
  id: NavIconKey;
  label: string;
  mobileLabel: string;
  href: string;
}

export const BRAND_CONFIG = {
  name: "SnapLedger",
  tagline: "AI-assisted personal & freelance ledger",
} as const;

export const NAV_ITEMS: readonly NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    mobileLabel: "Home",
    href: "/",
  },
  {
    id: "transactions",
    label: "Transactions",
    mobileLabel: "Ledger",
    href: "/transactions",
  },
  {
    id: "smart-parse",
    label: "AI Smart Parse",
    mobileLabel: "AI Parse",
    href: "/smart-parse",
  },
  {
    id: "invoices",
    label: "Invoices",
    mobileLabel: "Invoices",
    href: "/invoices",
  },
  {
    id: "settings",
    label: "Settings",
    mobileLabel: "Settings",
    href: "/settings",
  },
] as const;

export const AUTH_PROMPT_LABELS = {
  guestName: "Not signed in",
  signInPrompt: "Sign in to continue",
  initialsFallback: "SL",
} as const;

export const NAV_ARIA_LABELS = {
  primaryNav: "Primary",
  mobileNav: "Mobile Navigation",
} as const;

export const PENDING_REVIEW_EVENT = "snapledger:pending-review-updated";

export function notifyPendingReviewUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(PENDING_REVIEW_EVENT));
  }
}
