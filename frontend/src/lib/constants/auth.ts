export const AUTH_CONFIG = {
  tokenStorageKey: "snapledger_token",
  loginRoute: "/login",
  registerRoute: "/register",
  homeRoute: "/",
} as const;

export const PUBLIC_AUTH_ROUTES: readonly string[] = [
  AUTH_CONFIG.loginRoute,
  AUTH_CONFIG.registerRoute,
];

export const AUTH_BRAND_PANEL_COPY = {
  headline: "Track every rupee with human-verified AI.",
  features: [
    {
      id: "parse",
      title: "Instant Receipt & UPI SMS Parsing",
      description:
        "Extract merchant, amount, and GST details into reviewable drafts.",
    },
    {
      id: "invoices",
      title: "Freelance Invoicing in INR",
      description:
        "Track pending client retainers and monthly cash-flow deltas.",
    },
    {
      id: "hitl",
      title: "Human-in-the-Loop Control",
      description:
        "Every AI extraction stays a draft until you confirm and save.",
    },
  ] as const,
  previewCard: {
    label: "Net Cash Flow · Overview",
    badge: "Live",
    value: "₹1,20,800",
    subValue: "INR Workspace",
  },
} as const;

export const LOGIN_COPY = {
  title: "Sign in to SnapLedger",
  subtitle: "Enter your email and password to access your ledger.",
  emailLabel: "Email",
  emailPlaceholder: "you@domain.com",
  passwordLabel: "Password",
  passwordPlaceholder: "Enter your password",
  showPasswordAria: "Show password",
  hidePasswordAria: "Hide password",
  submitButton: "Sign In",
  submitting: "Signing in...",
  footerPrompt: "New to SnapLedger?",
  footerLink: "Create an account",
} as const;

export const REGISTER_COPY = {
  title: "Create your account",
  subtitle: "Start tracking your income, expenses, and invoices in minutes.",
  nameLabel: "Full Name",
  namePlaceholder: "e.g. Aarav Mehta",
  emailLabel: "Email",
  emailPlaceholder: "you@domain.com",
  passwordLabel: "Password",
  passwordPlaceholder: "At least 8 characters",
  confirmPasswordLabel: "Confirm Password",
  confirmPasswordPlaceholder: "Re-enter your password",
  submitButton: "Create Account",
  submitting: "Creating account...",
  footerPrompt: "Already have an account?",
  footerLink: "Sign in",
} as const;

export const AUTH_VALIDATION_MESSAGES = {
  nameRequired: "Full name is required.",
  nameMaxLength: "Full name must be 120 characters or fewer.",
  emailInvalid: "Please enter a valid email address.",
  passwordRequired: "Password is required.",
  passwordMinLength: "Password must be at least 8 characters.",
  passwordsMismatch: "Passwords do not match.",
} as const;

export const AUTH_ACTIONS = {
  signOut: "Sign out",
} as const;
