export const AUTH_CONFIG = {
  tokenStorageKey: "snapledger_token",
  loginRoute: "/login",
  registerRoute: "/register",
  verifyEmailRoute: "/verify-email",
  homeRoute: "/",
} as const;

export const PUBLIC_AUTH_ROUTES: readonly string[] = [
  AUTH_CONFIG.loginRoute,
  AUTH_CONFIG.registerRoute,
  AUTH_CONFIG.verifyEmailRoute,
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
  namePlaceholder: "e.g. John Doe",
  emailLabel: "Email",
  emailPlaceholder: "you@domain.com",
  passwordLabel: "Password",
  passwordPlaceholder: "At least 8 characters",
  passwordHint:
    "Use 8+ characters with uppercase, lowercase, a number, and a special character.",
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
  passwordStrength:
    "Password must include uppercase, lowercase, a number, and a special character.",
  passwordsMismatch: "Passwords do not match.",
  otpCodeInvalid: "Please enter a valid 6-digit numeric code.",
} as const;

export const PASSWORD_REQUIREMENTS = [
  { id: "length", label: "At least 8 characters", regex: /^.{8,}$/ },
  { id: "uppercase", label: "One uppercase letter (A–Z)", regex: /[A-Z]/ },
  { id: "lowercase", label: "One lowercase letter (a–z)", regex: /[a-z]/ },
  { id: "digit", label: "One number (0–9)", regex: /\d/ },
  {
    id: "special",
    label: "One special character (!@#$...)",
    regex: /[^A-Za-z0-9]/,
  },
] as const;

export const VERIFY_EMAIL_COPY = {
  title: "Verify your email",
  subtitlePrefix: "Enter the 6-digit verification code sent to",
  subtitleFallback:
    "Enter your email address and the 6-digit verification code.",
  emailLabel: "Email",
  emailPlaceholder: "you@domain.com",
  codeLabel: "6-digit verification code",
  codePlaceholder: "123456",
  verifyButton: "Verify Email",
  verifying: "Verifying...",
  resendButton: "Resend code",
  resending: "Sending...",
  resendCooldownPrefix: "Resend code in",
  resendSuccess: "A new verification code has been sent to your email.",
  unverifiedPrompt: "Verify your email →",
  resendCooldownSeconds: 60,
} as const;

export const AUTH_ACTIONS = {
  signOut: "Sign out",
} as const;
