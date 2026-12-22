import type { InputHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils/format";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hideLabel?: boolean;
  error?: string;
  helperText?: string;
  leadingIcon?: ReactNode;
}

export function Input({
  id,
  label,
  hideLabel = false,
  error,
  helperText,
  leadingIcon,
  className,
  ...props
}: InputProps) {
  return (
    <div className="w-full">
      {label ? (
        <label
          htmlFor={id}
          className={cn(
            hideLabel
              ? "sr-only"
              : "mb-1.5 block text-xs font-medium text-on-surface-muted",
          )}
        >
          {label}
        </label>
      ) : null}
      <div className="relative">
        {leadingIcon ? (
          <span
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-subtle"
            aria-hidden="true"
          >
            {leadingIcon}
          </span>
        ) : null}
        <input
          id={id}
          aria-invalid={error ? "true" : undefined}
          className={cn(
            "w-full rounded-lg border bg-surface py-2 text-sm text-on-surface placeholder:text-on-surface-subtle transition-colors duration-150 focus:outline-none focus:ring-1",
            leadingIcon ? "pl-9 pr-3" : "px-3",
            error
              ? "border-danger focus:border-danger focus:ring-danger"
              : "border-border focus:border-primary focus:ring-primary",
            className,
          )}
          {...props}
        />
      </div>
      {error ? (
        <p className="mt-1 text-xs text-danger" role="alert">
          {error}
        </p>
      ) : helperText ? (
        <p className="mt-1 text-xs text-on-surface-subtle">{helperText}</p>
      ) : null}
    </div>
  );
}
