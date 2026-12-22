"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { PROFILE_CARD_COPY } from "@/lib/constants/settings";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "SL";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ProfileSettingsCard() {
  const { user, loading } = useAuth();

  return (
    <section
      aria-label={PROFILE_CARD_COPY.title}
      className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 lg:px-6 lg:py-5">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-on-surface">
            {PROFILE_CARD_COPY.title}
          </h2>
          <p className="mt-0.5 text-[13px] text-on-surface-subtle">
            Authenticated account details loaded from your session.
          </p>
        </div>
        {user ? <Badge tone="success">Authenticated</Badge> : null}
      </header>

      <div className="flex flex-col gap-5 p-5 lg:p-6">
        {loading ? (
          <div className="flex items-center gap-4">
            <Skeleton className="h-14 w-14 rounded-full" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3.5 w-48" />
            </div>
          </div>
        ) : user ? (
          <>
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-container text-base font-semibold text-on-primary-container">
                {getInitials(user.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-on-surface">
                  {user.name}
                </p>
                <p className="truncate text-sm text-on-surface-subtle">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-border-subtle bg-surface-subtle px-3.5 py-2.5">
                <p className="text-xs font-medium text-on-surface-muted">
                  Account ID
                </p>
                <p className="mt-0.5 break-all font-mono text-xs text-on-surface-subtle">
                  {user.id}
                </p>
              </div>

              <div className="rounded-lg border border-border-subtle bg-surface-subtle px-3.5 py-2.5">
                <p className="text-xs font-medium text-on-surface-muted">
                  Email Address
                </p>
                <p className="mt-0.5 truncate text-xs text-on-surface">
                  {user.email}
                </p>
              </div>
            </div>
          </>
        ) : (
          <p className="text-sm text-on-surface-subtle">
            Not signed in. Sign in to view your account details.
          </p>
        )}
      </div>
    </section>
  );
}
