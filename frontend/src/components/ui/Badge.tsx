import type { ReactNode } from "react";

import type { BadgeTone } from "@/lib/constants/transactions";
import { cn } from "@/lib/utils/format";

export interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  indigo: "bg-primary-container text-on-primary-container",
  success: "bg-success-container text-on-success-container",
  danger: "bg-danger-container text-on-danger-container",
  warning: "bg-warning-container text-on-warning-container",
  neutral: "bg-surface-muted text-on-surface-muted",
};

export function Badge({ tone = "neutral", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium leading-4 whitespace-nowrap",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
