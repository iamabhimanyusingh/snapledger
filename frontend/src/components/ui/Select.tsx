import { ChevronDown } from "lucide-react";
import type { ReactNode, SelectHTMLAttributes } from "react";

import { cn } from "@/lib/utils/format";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hideLabel?: boolean;
  error?: string;
  options: readonly SelectOption[];
  placeholder?: string;
  leadingIcon?: ReactNode;
}

export function Select({
  id,
  label,
  hideLabel = false,
  error,
  options,
  placeholder,
  leadingIcon,
  className,
  ...props
}: SelectProps) {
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
        <select
          id={id}
          aria-invalid={error ? "true" : undefined}
          className={cn(
            "w-full appearance-none rounded-lg border bg-surface py-2 pr-9 text-sm text-on-surface transition-colors duration-150 focus:outline-none focus:ring-1 cursor-pointer",
            leadingIcon ? "pl-9" : "pl-3",
            error
              ? "border-danger focus:border-danger focus:ring-danger"
              : "border-border focus:border-primary focus:ring-primary",
            className,
          )}
          {...props}
        >
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-subtle"
          aria-hidden="true"
        />
      </div>
      {error ? (
        <p className="mt-1 text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
