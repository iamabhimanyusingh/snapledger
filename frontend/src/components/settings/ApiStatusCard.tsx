"use client";

import { RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { apiFetch } from "@/lib/api";
import { API_CONFIG, API_ENDPOINTS } from "@/lib/constants/api";
import { API_STATUS_COPY } from "@/lib/constants/settings";

type HealthStatus = "checking" | "connected" | "unreachable";

export function ApiStatusCard() {
  const [status, setStatus] = useState<HealthStatus>("checking");
  const [checkCount, setCheckCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    apiFetch<unknown>(API_ENDPOINTS.health, { method: "GET" })
      .then(() => {
        if (!cancelled) {
          setStatus("connected");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("unreachable");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [checkCount]);

  const handleRefresh = () => {
    setStatus("checking");
    setCheckCount((prev) => prev + 1);
  };

  const badgeTone =
    status === "connected"
      ? "success"
      : status === "unreachable"
        ? "danger"
        : "neutral";

  const badgeLabel =
    status === "connected"
      ? API_STATUS_COPY.connected
      : status === "unreachable"
        ? API_STATUS_COPY.unreachable
        : API_STATUS_COPY.checking;

  return (
    <section
      aria-label={API_STATUS_COPY.title}
      className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 lg:px-6 lg:py-5">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-on-surface">
            {API_STATUS_COPY.title}
          </h2>
          <p className="mt-0.5 text-[13px] text-on-surface-subtle">
            {API_STATUS_COPY.subtitle}
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          disabled={status === "checking"}
          onClick={handleRefresh}
        >
          <RefreshCw
            className={
              status === "checking" ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"
            }
            aria-hidden="true"
          />
          <span>{API_STATUS_COPY.refreshButton}</span>
        </Button>
      </header>

      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:p-6">
        <div className="rounded-lg border border-border-subtle bg-surface-subtle px-4 py-3">
          <p className="text-xs font-medium text-on-surface-muted">
            {API_STATUS_COPY.statusLabel}
          </p>
          <div className="mt-1.5">
            <Badge tone={badgeTone}>{badgeLabel}</Badge>
          </div>
        </div>

        <div className="rounded-lg border border-border-subtle bg-surface-subtle px-4 py-3">
          <p className="text-xs font-medium text-on-surface-muted">
            {API_STATUS_COPY.endpointLabel}
          </p>
          <p className="mt-1.5 break-all font-mono text-xs text-on-surface">
            {API_CONFIG.baseUrl}
          </p>
        </div>
      </div>
    </section>
  );
}
