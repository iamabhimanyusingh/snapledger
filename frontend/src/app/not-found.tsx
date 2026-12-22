import { LayoutDashboard, ReceiptText, SearchX, Wallet } from "lucide-react";
import Link from "next/link";

import { BRAND_CONFIG } from "@/lib/constants/navigation";
import { NOT_FOUND_COPY } from "@/lib/constants/not-found";

export default function NotFound() {
  return (
    <main className="fixed inset-0 z-50 flex min-h-screen flex-col items-center justify-center gap-6 overflow-y-auto bg-canvas p-6 text-on-surface">
      {/* Brand Header */}
      <header className="flex items-center justify-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-on-primary shadow-sm">
          <Wallet className="h-5 w-5" aria-hidden="true" />
        </div>
        <span className="text-lg font-semibold tracking-tight text-on-surface">
          {BRAND_CONFIG.name}
        </span>
      </header>

      {/* Main 404 Card */}
      <article className="flex w-full max-w-[480px] flex-col items-center gap-6 rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
        <span
          role="status"
          className="inline-flex items-center justify-center rounded-full bg-primary-container px-3 py-1 font-mono text-xs font-medium uppercase tracking-wider text-on-primary-container"
        >
          {NOT_FOUND_COPY.badge}
        </span>

        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-container text-primary-text">
          <SearchX className="h-8 w-8" aria-hidden="true" />
        </div>

        <div className="flex flex-col items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight text-on-surface text-balance">
            {NOT_FOUND_COPY.title}
          </h1>
          <p className="max-w-sm text-sm text-on-surface-muted text-pretty">
            {NOT_FOUND_COPY.description}
          </p>
        </div>

        <div className="flex w-full flex-col items-center justify-center gap-3 pt-1 sm:flex-row">
          <Link
            href={NOT_FOUND_COPY.primaryActionHref}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary shadow-sm transition-colors duration-150 hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto"
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            <span>{NOT_FOUND_COPY.primaryActionLabel}</span>
          </Link>

          <Link
            href={NOT_FOUND_COPY.secondaryActionHref}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-on-surface shadow-sm transition-colors duration-150 hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto"
          >
            <ReceiptText
              className="h-4 w-4 text-on-surface-muted"
              aria-hidden="true"
            />
            <span>{NOT_FOUND_COPY.secondaryActionLabel}</span>
          </Link>
        </div>
      </article>

      {/* Footer Link */}
      <footer className="flex items-center justify-center text-center">
        <p className="text-[13px] text-on-surface-subtle">
          {NOT_FOUND_COPY.footerPrompt}{" "}
          <Link
            href={NOT_FOUND_COPY.footerLinkHref}
            className="font-medium text-primary-text underline-offset-4 hover:underline"
          >
            {NOT_FOUND_COPY.footerLinkLabel}
          </Link>
        </p>
      </footer>
    </main>
  );
}
