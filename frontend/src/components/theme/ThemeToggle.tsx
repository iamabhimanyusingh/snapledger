"use client";

import { Moon, Sun } from "lucide-react";

import { useTheme } from "@/components/theme/ThemeProvider";
import { THEME_LABELS } from "@/lib/constants/theme";
import { cn } from "@/lib/utils/format";

export interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const ariaLabel = isDark
    ? THEME_LABELS.switchToLight
    : THEME_LABELS.switchToDark;
  const label = isDark ? THEME_LABELS.lightMode : THEME_LABELS.darkMode;

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={ariaLabel}
        title={ariaLabel}
        className={cn(
          "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-on-surface-muted transition-colors duration-150 hover:bg-surface-muted hover:text-on-surface cursor-pointer",
          className,
        )}
      >
        {isDark ? (
          <Sun className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={ariaLabel}
      className={cn(
        "flex w-full items-center justify-between gap-3 rounded-lg border border-border bg-surface-subtle px-3 py-2 text-sm font-medium text-on-surface-muted transition-colors duration-150 hover:bg-surface-muted hover:text-on-surface cursor-pointer",
        className,
      )}
    >
      <span className="flex items-center gap-2.5">
        {isDark ? (
          <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{label}</span>
      </span>
      <span
        className={cn(
          "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-150",
          isDark ? "bg-primary" : "bg-border",
        )}
        aria-hidden="true"
      >
        <span
          className={cn(
            "inline-block h-3.5 w-3.5 rounded-full bg-on-primary shadow-sm transition-transform duration-150",
            isDark ? "translate-x-[18px]" : "translate-x-[3px]",
          )}
        />
      </span>
    </button>
  );
}
