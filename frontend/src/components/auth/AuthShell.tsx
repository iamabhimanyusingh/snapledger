import {
  FileText,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { ReactNode } from "react";

import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { AUTH_BRAND_PANEL_COPY } from "@/lib/constants/auth";
import { BRAND_CONFIG } from "@/lib/constants/navigation";

function renderFeatureIcon(id: string) {
  if (id === "parse") {
    return <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />;
  }
  if (id === "invoices") {
    return <FileText className="h-3.5 w-3.5" aria-hidden="true" />;
  }
  return <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />;
}

export interface AuthShellProps {
  children: ReactNode;
}

export function AuthShell({ children }: AuthShellProps) {
  return (
    <main className="grid min-h-screen grid-cols-1 bg-surface lg:grid-cols-2">
      {/* Left Brand Panel */}
      <section
        aria-label={BRAND_CONFIG.name}
        className="flex flex-col justify-between gap-8 bg-gradient-to-br from-[#0F172A] via-[#0F172A] to-[#3730A3] px-6 py-8 text-white dark:border-r dark:border-border dark:from-[#020617] dark:via-[#0F172A] dark:to-[#312E81] lg:gap-10 lg:p-12"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-on-primary shadow-sm">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-white">
              {BRAND_CONFIG.name}
            </span>
          </div>
          <ThemeToggle compact className="lg:hidden" />
        </div>

        <div className="flex max-w-md flex-col gap-6">
          <h1 className="text-2xl leading-tight font-bold tracking-tight text-white text-balance lg:text-[28px] lg:leading-[34px]">
            {AUTH_BRAND_PANEL_COPY.headline}
          </h1>

          <ul className="hidden flex-col gap-3.5 lg:flex">
            {AUTH_BRAND_PANEL_COPY.features.map((feature) => (
              <li key={feature.id} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
                  {renderFeatureIcon(feature.id)}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">
                    {feature.title}
                  </p>
                  <p className="text-[13px] text-slate-300">
                    {feature.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Preview Metric Card */}
        <article className="flex max-w-sm flex-col gap-2 rounded-xl border border-white/15 bg-surface p-4 text-on-surface shadow-md lg:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-on-surface-muted">
              {AUTH_BRAND_PANEL_COPY.previewCard.label}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-success-container px-2 py-0.5 text-xs font-medium text-on-success-container tabular-nums">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              {AUTH_BRAND_PANEL_COPY.previewCard.badge}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-2xl font-bold tracking-tight text-on-surface tabular-nums lg:text-[28px]">
              {AUTH_BRAND_PANEL_COPY.previewCard.value}
            </p>
            <span className="text-xs text-on-surface-subtle tabular-nums">
              {AUTH_BRAND_PANEL_COPY.previewCard.subValue}
            </span>
          </div>
        </article>
      </section>

      {/* Right Form Panel */}
      <section className="relative flex items-center justify-center bg-surface p-6 lg:p-12">
        <div className="absolute right-6 top-6 hidden lg:block">
          <ThemeToggle compact />
        </div>
        <div className="w-full max-w-md">{children}</div>
      </section>
    </main>
  );
}
