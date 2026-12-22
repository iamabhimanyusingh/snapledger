import { Plus, Sparkles, Wallet } from "lucide-react";
import Link from "next/link";

import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { DASHBOARD_HEADER_COPY } from "@/lib/constants/dashboard";
import { BRAND_CONFIG } from "@/lib/constants/navigation";

export function DashboardHeader() {
  return (
    <>
      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-border bg-surface px-4 lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-on-primary shadow-sm">
            <Wallet className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-on-surface">
            {BRAND_CONFIG.name}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle compact />
          <Link
            href={DASHBOARD_HEADER_COPY.addTransactionHref}
            className="inline-flex items-center gap-1 rounded-sm bg-primary px-3 py-1.5 text-xs font-medium text-on-primary shadow-sm transition-colors duration-150 hover:bg-primary-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{DASHBOARD_HEADER_COPY.addTransactionShort}</span>
          </Link>
        </div>
      </header>

      {/* Desktop Top Header */}
      <header className="hidden min-h-16 flex-wrap items-center justify-between gap-4 border-b border-border bg-surface px-6 py-3.5 lg:flex">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-on-surface">
            {DASHBOARD_HEADER_COPY.title}
          </h1>
          <p className="text-[13px] text-on-surface-subtle">
            {DASHBOARD_HEADER_COPY.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={DASHBOARD_HEADER_COPY.smartParseHref}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-on-surface shadow-sm transition-colors duration-150 hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Sparkles
              className="h-4 w-4 text-primary-text"
              aria-hidden="true"
            />
            <span>{DASHBOARD_HEADER_COPY.smartParseLabel}</span>
          </Link>

          <Link
            href={DASHBOARD_HEADER_COPY.addTransactionHref}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary shadow-sm transition-colors duration-150 hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{DASHBOARD_HEADER_COPY.addTransactionLabel}</span>
          </Link>
        </div>
      </header>
    </>
  );
}
