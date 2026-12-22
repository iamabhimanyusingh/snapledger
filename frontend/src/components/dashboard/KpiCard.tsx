import Link from "next/link";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import type { BadgeTone } from "@/lib/constants/transactions";
import { cn } from "@/lib/utils/format";

export interface KpiCardProps {
  label: string;
  value: string;
  icon: ReactNode;
  tone: BadgeTone;
  badgeText?: string;
  hint?: string;
  href?: string;
  loading?: boolean;
}

const ICON_TONE_CLASSES: Record<BadgeTone, string> = {
  indigo: "bg-primary-container text-on-primary-container",
  success: "bg-success-container text-on-success-container",
  danger: "bg-danger-container text-on-danger-container",
  warning: "bg-warning-container text-on-warning-container",
  neutral: "bg-surface-muted text-on-surface-muted",
};

export function KpiCard({
  label,
  value,
  icon,
  tone,
  badgeText,
  hint,
  href,
  loading = false,
}: KpiCardProps) {
  const cardContent = (
    <>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-medium text-on-surface-muted">{label}</h2>
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
            ICON_TONE_CLASSES[tone],
          )}
        >
          {icon}
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        {loading ? (
          <>
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-5 w-24 rounded-full" />
          </>
        ) : (
          <>
            <p className="text-[26px] leading-8 font-bold tracking-tight text-on-surface tabular-nums">
              {value}
            </p>
            {badgeText || hint ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {badgeText ? (
                  <Badge tone={tone} className="px-2 py-0.5 tabular-nums">
                    {badgeText}
                  </Badge>
                ) : null}
                {hint ? (
                  <span className="text-[13px] text-on-surface-subtle">
                    {hint}
                  </span>
                ) : null}
              </div>
            ) : null}
          </>
        )}
      </div>
    </>
  );

  const className = cn(
    "flex h-full flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-5 shadow-sm transition-colors duration-150",
    href && "hover:border-primary/40 hover:bg-surface-subtle",
  );

  if (href) {
    return (
      <Link href={href} className={className}>
        {cardContent}
      </Link>
    );
  }

  return <article className={className}>{cardContent}</article>;
}
