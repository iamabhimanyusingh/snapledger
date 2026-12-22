"use client";

import { ArrowDownLeft, ArrowUpRight, Clock, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  buildCategoryBreakdown,
  CategoryChart,
} from "@/components/dashboard/CategoryChart";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import {
  InvoiceSummary,
  type InvoiceStatusTotals,
} from "@/components/dashboard/InvoiceSummary";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { API_CONFIG } from "@/lib/constants/api";
import {
  DASHBOARD_CONFIG,
  DASHBOARD_ERRORS,
  DASHBOARD_HEADER_COPY,
  DASHBOARD_KPI_COPY,
} from "@/lib/constants/dashboard";
import type { InvoiceRead } from "@/lib/schemas/invoice";
import type { TransactionRead } from "@/lib/schemas/transaction";
import { listInvoices } from "@/lib/services/invoices";
import { listTransactions } from "@/lib/services/transactions";
import { formatCurrencyWhole } from "@/lib/utils/format";

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<TransactionRead[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRead[]>([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    const userId = API_CONFIG.demoUserId || undefined;

    Promise.allSettled([
      listTransactions({
        user_id: userId,
        limit: DASHBOARD_CONFIG.fetchLimit,
        offset: 0,
      }),
      listInvoices({
        user_id: userId,
        limit: DASHBOARD_CONFIG.fetchLimit,
        offset: 0,
      }),
    ])
      .then(([txResult, invResult]) => {
        if (cancelled) {
          return;
        }

        const nextErrors: string[] = [];

        if (txResult.status === "fulfilled") {
          setTransactions(txResult.value.items);
        } else {
          setTransactions([]);
          nextErrors.push(
            txResult.reason instanceof Error
              ? txResult.reason.message
              : DASHBOARD_ERRORS.loadTransactionsFailed,
          );
        }

        if (invResult.status === "fulfilled") {
          setInvoices(invResult.value.items);
        } else {
          setInvoices([]);
          nextErrors.push(
            invResult.reason instanceof Error
              ? invResult.reason.message
              : DASHBOARD_ERRORS.loadInvoicesFailed,
          );
        }

        setErrors(nextErrors);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const metrics = useMemo(() => {
    let totalSpend = 0;
    let totalIncome = 0;
    let needsReviewCount = 0;
    const expensesByCategory = new Map<string, number>();

    for (const tx of transactions) {
      if (!tx.is_verified) {
        needsReviewCount += 1;
      }

      if (tx.type === "income") {
        totalIncome += tx.amount;
      } else {
        totalSpend += tx.amount;
        const current = expensesByCategory.get(tx.category) ?? 0;
        expensesByCategory.set(tx.category, current + tx.amount);
      }
    }

    const invoiceTotals: InvoiceStatusTotals = {
      draft: { amount: 0, count: 0 },
      sent: { amount: 0, count: 0 },
      paid: { amount: 0, count: 0 },
      overdue: { amount: 0, count: 0 },
    };

    for (const inv of invoices) {
      invoiceTotals[inv.status].amount += inv.amount;
      invoiceTotals[inv.status].count += 1;
    }

    const pendingInvoicesAmount =
      invoiceTotals.sent.amount + invoiceTotals.overdue.amount;
    const pendingInvoicesCount =
      invoiceTotals.sent.count + invoiceTotals.overdue.count;

    const categoryBreakdown = buildCategoryBreakdown(expensesByCategory);
    const recentTransactions = transactions.slice(
      0,
      DASHBOARD_CONFIG.recentTransactionsLimit,
    );

    return {
      totalSpend,
      totalIncome,
      needsReviewCount,
      invoiceTotals,
      pendingInvoicesAmount,
      pendingInvoicesCount,
      categoryBreakdown,
      recentTransactions,
    };
  }, [transactions, invoices]);

  return (
    <>
      <DashboardHeader />

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 p-4 lg:p-6">
        <div className="lg:hidden">
          <h1 className="text-lg font-semibold tracking-tight text-on-surface">
            {DASHBOARD_HEADER_COPY.title}
          </h1>
          <p className="text-[13px] text-on-surface-subtle">
            {DASHBOARD_HEADER_COPY.subtitle}
          </p>
        </div>

        {errors.length > 0 ? (
          <div className="flex flex-col gap-2">
            {errors.map((message, index) => (
              <ErrorAlert
                key={`${message}-${index}`}
                message={message}
                dismissLabel={DASHBOARD_ERRORS.dismissLabel}
                onDismiss={() =>
                  setErrors((prev) => prev.filter((_, idx) => idx !== index))
                }
              />
            ))}
          </div>
        ) : null}

        {/* Top Row: 4 Equal KPI Cards */}
        <section
          aria-label={DASHBOARD_KPI_COPY.sectionAriaLabel}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <KpiCard
            label={DASHBOARD_KPI_COPY.totalSpend.label}
            value={formatCurrencyWhole(metrics.totalSpend)}
            icon={<ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
            tone="danger"
            hint={DASHBOARD_KPI_COPY.totalSpend.hint}
            loading={loading}
          />
          <KpiCard
            label={DASHBOARD_KPI_COPY.totalIncome.label}
            value={formatCurrencyWhole(metrics.totalIncome)}
            icon={<ArrowDownLeft className="h-4 w-4" aria-hidden="true" />}
            tone="success"
            hint={DASHBOARD_KPI_COPY.totalIncome.hint}
            loading={loading}
          />
          <KpiCard
            label={DASHBOARD_KPI_COPY.pendingInvoices.label}
            value={formatCurrencyWhole(metrics.pendingInvoicesAmount)}
            icon={<Clock className="h-4 w-4" aria-hidden="true" />}
            tone="warning"
            badgeText={`${metrics.pendingInvoicesCount} ${DASHBOARD_KPI_COPY.pendingInvoices.badgeSuffix}`}
            hint={DASHBOARD_KPI_COPY.pendingInvoices.hint}
            href={DASHBOARD_KPI_COPY.pendingInvoices.href}
            loading={loading}
          />
          <KpiCard
            label={DASHBOARD_KPI_COPY.needsReview.label}
            value={String(metrics.needsReviewCount)}
            icon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
            tone="indigo"
            badgeText={`${metrics.needsReviewCount} ${DASHBOARD_KPI_COPY.needsReview.badgeSuffix}`}
            hint={DASHBOARD_KPI_COPY.needsReview.hint}
            href={DASHBOARD_KPI_COPY.needsReview.href}
            loading={loading}
          />
        </section>

        {/* Middle Row: Spending by Category + Invoice Snapshot */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <CategoryChart
              data={metrics.categoryBreakdown.items}
              totalSpend={metrics.categoryBreakdown.total}
              loading={loading}
            />
          </div>
          <div className="lg:col-span-5">
            <InvoiceSummary totals={metrics.invoiceTotals} loading={loading} />
          </div>
        </section>

        {/* Bottom Row: Recent Transactions */}
        <RecentTransactions
          items={metrics.recentTransactions}
          loading={loading}
        />
      </main>
    </>
  );
}
