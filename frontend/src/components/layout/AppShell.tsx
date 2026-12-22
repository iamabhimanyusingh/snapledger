"use client";

import {
  FileText,
  LayoutDashboard,
  LogOut,
  ReceiptText,
  Settings,
  Sparkles,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentType, type ReactNode } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { PROFILE_AVATAR_EVENT } from "@/components/settings/ProfileSettingsCard";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { API_CONFIG } from "@/lib/constants/api";
import {
  AUTH_ACTIONS,
  AUTH_CONFIG,
  PUBLIC_AUTH_ROUTES,
} from "@/lib/constants/auth";
import {
  AUTH_PROMPT_LABELS,
  BRAND_CONFIG,
  NAV_ARIA_LABELS,
  NAV_ITEMS,
  PENDING_REVIEW_EVENT,
  type NavIconKey,
} from "@/lib/constants/navigation";
import { SETTINGS_STORAGE_KEYS } from "@/lib/constants/settings";
import { listTransactions } from "@/lib/services/transactions";
import { cn } from "@/lib/utils/format";
import { NumberValues } from "@/lib/constants/numbers";

const NAV_ICONS: Record<NavIconKey, ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  transactions: ReceiptText,
  "smart-parse": Sparkles,
  invoices: FileText,
  settings: Settings,
};

function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === NumberValues.zero) {
    return AUTH_PROMPT_LABELS.initialsFallback;
  }
  if (parts.length === NumberValues.one) {
    return parts[NumberValues.zero]
      .slice(NumberValues.zero, NumberValues.two)
      .toUpperCase();
  }
  return `${parts[NumberValues.zero][NumberValues.zero]}${parts[parts.length - NumberValues.one][NumberValues.zero]}`.toUpperCase();
}

export interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const { user, loading: authLoading, logout } = useAuth();
  const [pendingReviewCount, setPendingReviewCount] = useState(
    NumberValues.zero,
  );
  const [refreshTick, setRefreshTick] = useState(NumberValues.zero);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const isAuthRoute = PUBLIC_AUTH_ROUTES.includes(pathname);

  useEffect(() => {
    const syncAvatar = () => {
      try {
        setAvatarUrl(window.localStorage.getItem(SETTINGS_STORAGE_KEYS.avatar));
      } catch {
        setAvatarUrl(null);
      }
    };
    Promise.resolve().then(syncAvatar);
    window.addEventListener(PROFILE_AVATAR_EVENT, syncAvatar);
    return () => {
      window.removeEventListener(PROFILE_AVATAR_EVENT, syncAvatar);
    };
  }, []);

  useEffect(() => {
    const handleRefresh = () => {
      setRefreshTick((prev) => prev + NumberValues.one);
    };
    window.addEventListener(PENDING_REVIEW_EVENT, handleRefresh);
    return () => {
      window.removeEventListener(PENDING_REVIEW_EVENT, handleRefresh);
    };
  }, []);

  useEffect(() => {
    if (isAuthRoute || !user) {
      Promise.resolve().then(() => setPendingReviewCount(NumberValues.zero));
      return;
    }

    let cancelled = false;
    listTransactions({
      limit: API_CONFIG.maxPageSize,
      offset: NumberValues.zero,
    })
      .then((response) => {
        if (!cancelled) {
          const count = response.items.filter(
            (item) => !item.is_verified,
          ).length;
          setPendingReviewCount(count);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPendingReviewCount(NumberValues.zero);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthRoute, user, pathname, refreshTick]);

  if (isAuthRoute) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-canvas text-on-surface">
      {/* Desktop persistent sidebar (240px) */}
      <aside className="hidden lg:flex lg:w-[240px] lg:shrink-0 lg:flex-col lg:justify-between border-r border-border bg-surface">
        <div>
          {/* Brand Header */}
          <div className="flex h-16 items-center gap-2.5 border-b border-border-subtle px-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-on-primary shadow-sm">
              <Wallet className="h-[18px] w-[18px]" aria-hidden="true" />
            </div>
            <span className="text-base font-semibold tracking-tight text-on-surface">
              {BRAND_CONFIG.name}
            </span>
          </div>

          {/* Primary Navigation */}
          <nav
            aria-label={NAV_ARIA_LABELS.primaryNav}
            className="flex flex-col gap-1 p-3"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = NAV_ICONS[item.id];
              const isActive = isNavItemActive(pathname, item.href);
              const showBadge =
                item.id === "smart-parse" &&
                pendingReviewCount > NumberValues.zero;

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150",
                    isActive
                      ? "bg-primary-container text-on-primary-container"
                      : "text-on-surface-muted hover:bg-surface-muted hover:text-on-surface",
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {showBadge ? (
                    <Badge tone="indigo" className="px-2 py-0.5 tabular-nums">
                      {pendingReviewCount}
                    </Badge>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Theme Toggle, User Profile & Sign Out */}
        <div className="flex flex-col gap-2 border-t border-border-subtle p-3">
          <ThemeToggle />
          {authLoading ? (
            <div className="flex items-center gap-3 rounded-lg p-2">
              <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
          ) : user ? (
            <div className="flex items-center gap-3 rounded-lg p-2">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt={user.name}
                  className="h-9 w-9 shrink-0 rounded-full border border-border object-cover"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-container text-xs font-medium text-on-primary-container">
                  {getInitials(user.name)}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-on-surface">
                  {user.name}
                </p>
                <p className="truncate text-xs text-on-surface-subtle">
                  {user.email}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={AUTH_ACTIONS.signOut}
                title={AUTH_ACTIONS.signOut}
                onClick={logout}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          ) : (
            <Link
              href={AUTH_CONFIG.loginRoute}
              className="flex items-center gap-3 rounded-lg p-2 transition-colors duration-150 hover:bg-surface-subtle"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-xs font-medium text-on-surface-muted">
                {AUTH_PROMPT_LABELS.initialsFallback}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-on-surface">
                  {AUTH_PROMPT_LABELS.guestName}
                </p>
                <p className="truncate text-xs text-primary-text">
                  {AUTH_PROMPT_LABELS.signInPrompt}
                </p>
              </div>
            </Link>
          )}
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col pb-16 lg:pb-0">
        {children}
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label={NAV_ARIA_LABELS.mobileNav}
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 gap-1 border-t border-border bg-surface px-2 py-1.5 lg:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = NAV_ICONS[item.id];
          const isActive = isNavItemActive(pathname, item.href);

          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-medium transition-colors duration-150",
                isActive ? "text-primary" : "text-on-surface-subtle",
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="truncate">{item.mobileLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
