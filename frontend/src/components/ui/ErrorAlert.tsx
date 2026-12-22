import { AlertCircle, X } from "lucide-react";

import { Button } from "@/components/ui/Button";

export interface ErrorAlertProps {
  message: string;
  onDismiss?: () => void;
  dismissLabel?: string;
}

export function ErrorAlert({
  message,
  onDismiss,
  dismissLabel = "Dismiss",
}: ErrorAlertProps) {
  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-xl border border-danger/20 bg-danger-container px-4 py-3 text-sm text-on-danger-container"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle
          className="mt-0.5 h-4 w-4 shrink-0 text-danger"
          aria-hidden="true"
        />
        <p>{message}</p>
      </div>
      {onDismiss ? (
        <Button
          variant="ghost"
          size="icon"
          aria-label={dismissLabel}
          onClick={onDismiss}
          className="h-6 w-6 text-on-danger-container hover:bg-danger/10"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      ) : null}
    </div>
  );
}
