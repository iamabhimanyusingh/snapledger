import { cn } from "@/lib/utils/format";

export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn("animate-pulse rounded bg-surface-muted", className)}
      aria-hidden="true"
    />
  );
}
