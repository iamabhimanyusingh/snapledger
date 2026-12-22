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
import type { ComponentType, ReactNode } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { AUTH_ACTIONS, PUBLIC_AUTH_ROUTES } from "@/lib/constants/auth";
import {
  BRAND_CONFIG,
  NAV_ARIA_LABELS,
  NAV_ITEMS,
  USER_PROFILE_PLACEHOLDER,
  type NavIconKey,
} from "@/lib/constants/navigation";
import { cn } from "@/lib/utils/format";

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
  if (parts.length === 0) {
    return USER_PROFILE_PLACEHOLDER.initials;
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (PUBLIC_AUTH_ROUTES.includes(pathname)) {
    return <>{children}</>;
  }

  const displayName = user?.name ?? USER_PROFILE_PLACEHOLDER.name;
  const displaySubtitle = user?.email ?? USER_PROFILE_PLACEHOLDER.role;
  const initials = getInitials(displayName);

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
                  {item.badgeCount !== undefined ? (
                    <Badge tone="indigo" className="px-2 py-0.5 tabular-nums">
                      {item.badgeCount}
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
          <div className="flex items-center gap-3 rounded-lg p-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-container text-xs font-medium text-on-primary-container">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-on-surface">
                {displayName}
              </p>
              <p className="truncate text-xs text-on-surface-subtle">
                {displaySubtitle}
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
