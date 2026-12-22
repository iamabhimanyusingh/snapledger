import { Wallet } from "lucide-react";

import { ApiStatusCard } from "@/components/settings/ApiStatusCard";
import { DataExportCard } from "@/components/settings/DataExportCard";
import { PreferencesCard } from "@/components/settings/PreferencesCard";
import { ProfileSettingsCard } from "@/components/settings/ProfileSettingsCard";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { BRAND_CONFIG } from "@/lib/constants/navigation";
import { SETTINGS_PAGE_COPY } from "@/lib/constants/settings";

export default function SettingsPage() {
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
        <ThemeToggle compact />
      </header>

      {/* Desktop Top Header */}
      <header className="hidden min-h-16 flex-wrap items-center justify-between gap-4 border-b border-border bg-surface px-6 py-3.5 lg:flex">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-on-surface">
            {SETTINGS_PAGE_COPY.title}
          </h1>
          <p className="text-[13px] text-on-surface-subtle">
            {SETTINGS_PAGE_COPY.subtitle}
          </p>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 p-4 lg:p-6">
        <div className="lg:hidden">
          <h1 className="text-lg font-semibold tracking-tight text-on-surface">
            {SETTINGS_PAGE_COPY.title}
          </h1>
          <p className="text-[13px] text-on-surface-subtle">
            {SETTINGS_PAGE_COPY.subtitle}
          </p>
        </div>

        <ProfileSettingsCard />
        <PreferencesCard />
        <DataExportCard />
        <ApiStatusCard />
      </main>
    </>
  );
}
