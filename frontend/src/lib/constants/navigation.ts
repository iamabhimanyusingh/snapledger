export type NavIconKey =
  "dashboard" | "transactions" | "smart-parse" | "invoices" | "settings";

export interface NavItem {
  id: NavIconKey;
  label: string;
  mobileLabel: string;
  href: string;
  badgeCount?: number;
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
    badgeCount: 2,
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

export const USER_PROFILE_PLACEHOLDER = {
  initials: "AM",
  name: "Aarav Mehta",
  role: "Freelance Designer",
} as const;

export const NAV_ARIA_LABELS = {
  primaryNav: "Primary",
  mobileNav: "Mobile Navigation",
} as const;
