import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils/format";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger-ghost";
export type ButtonSize = "sm" | "md" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-on-primary shadow-sm hover:bg-primary-hover focus-visible:outline-primary",
  secondary:
    "border border-border bg-surface text-on-surface shadow-sm hover:bg-surface-muted focus-visible:outline-primary",
  ghost:
    "text-on-surface-subtle hover:bg-surface-muted hover:text-on-surface focus-visible:outline-primary",
  "danger-ghost":
    "text-on-surface-subtle hover:bg-danger-container hover:text-on-danger-container focus-visible:outline-danger",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs font-medium rounded-sm gap-1.5",
  md: "px-4 py-2 text-sm font-medium rounded-lg gap-2",
  icon: "h-8 w-8 rounded-lg",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap transition-colors duration-150 ease-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
