import { Plus, Wallet } from "lucide-react";

import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { INVOICES_PAGE_COPY } from "@/lib/constants/invoices";
import { BRAND_CONFIG } from "@/lib/constants/navigation";

export interface InvoiceHeaderProps {
  onCreateClick: () => void;
}

export function InvoiceHeader({ onCreateClick }: InvoiceHeaderProps) {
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
          <Button variant="primary" size="sm" onClick={onCreateClick}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{INVOICES_PAGE_COPY.createButtonShort}</span>
          </Button>
        </div>
      </header>

      {/* Desktop Top Header */}
      <header className="hidden min-h-16 flex-wrap items-center justify-between gap-4 border-b border-border bg-surface px-6 py-3.5 lg:flex">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-on-surface">
            {INVOICES_PAGE_COPY.title}
          </h1>
          <p className="text-[13px] text-on-surface-subtle">
            {INVOICES_PAGE_COPY.subtitle}
          </p>
        </div>

        <Button variant="primary" onClick={onCreateClick}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{INVOICES_PAGE_COPY.createButton}</span>
        </Button>
      </header>
    </>
  );
}
