"use client";

import { ArrowDownLeft, ArrowUpRight, Clock, Landmark } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  buildMonthlyCashFlow,
  CashFlowChart,
} from "@/components/dashboard/CashFlowChart";
import {
  buildCategoryBreakdown,
  CategoryChart,
} from "@/components/dashboard/CategoryChart";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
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
import { NumberValues } from "@/lib/constants/numbers";

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<TransactionRead[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRead[]>([]);
  const [referenceDate, setReferenceDate] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;

    Promise.allSettled([
      listTransactions({
        limit: DASHBOARD_CONFIG.fetchLimit,
        offset: NumberValues.zero,
      }),
      listInvoices({
        limit: DASHBOARD_CONFIG.fetchLimit,
        offset: NumberValues.zero,
      }),
    ])
      .then(([transactionsResult, invoicesResult]) => {
        if (cancelled) {
          return;
        }
        setReferenceDate(new Date());

        const nextErrors: string[] = [];

        if (transactionsResult.status === "fulfilled") {
          setTransactions(transactionsResult.value.items);
        } else {
          setTransactions([]);
          nextErrors.push(
            transactionsResult.reason instanceof Error
              ? transactionsResult.reason.message
              : DASHBOARD_ERRORS.loadTransactionsFailed,
          );
        }

        if (invoicesResult.status === "fulfilled") {
          setInvoices(invoicesResult.value.items);
        } else {
          setInvoices([]);
          nextErrors.push(
            invoicesResult.reason instanceof Error
              ? invoicesResult.reason.message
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
    let totalSpend = NumberValues.zero;
    let totalIncome = NumberValues.zero;
    const expensesByCategory = new Map<string, number>();

    for (const transactionItem of transactions) {
      if (transactionItem.type === "income") {
        totalIncome += transactionItem.amount;
      } else {
        totalSpend += transactionItem.amount;
        const current =
          expensesByCategory.get(transactionItem.category) ?? NumberValues.zero;
        expensesByCategory.set(
          transactionItem.category,
          current + transactionItem.amount,
        );
      }
    }

    const netCashFlow = totalIncome - totalSpend;

    let pendingInvoicesAmount = NumberValues.zero;
    let pendingInvoicesCount = NumberValues.zero;
    for (const invoiceItem of invoices) {
      if (invoiceItem.status === "sent" || invoiceItem.status === "overdue") {
        pendingInvoicesAmount += invoiceItem.amount;
        pendingInvoicesCount += NumberValues.one;
      }
    }

    const cashFlowTrend = buildMonthlyCashFlow(transactions, referenceDate);
    const categoryBreakdown = buildCategoryBreakdown(expensesByCategory);
    const recentTransactions = transactions.slice(
      NumberValues.zero,
      DASHBOARD_CONFIG.recentTransactionsLimit,
    );

    return {
      totalSpend,
      totalIncome,
      netCashFlow,
      pendingInvoicesAmount,
      pendingInvoicesCount,
      cashFlowTrend,
      categoryBreakdown,
      recentTransactions,
    };
  }, [transactions, invoices, referenceDate]);

  return (
    <>
      <DashboardHeader />

      <div className="min-h-0 flex-1 lg:overflow-y-auto">
        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 p-4 lg:p-6">
          <div className="lg:hidden">
            <h1 className="text-lg font-semibold tracking-tight text-on-surface">
              {DASHBOARD_HEADER_COPY.title}
            </h1>
            <p className="text-[13px] text-on-surface-subtle">
              {DASHBOARD_HEADER_COPY.subtitle}
            </p>
          </div>

          {errors.length > NumberValues.zero ? (
            <div className="flex flex-col gap-2">
              {errors.map((message, index) => (
                <ErrorAlert
                  key={`${message}-${index}`}
                  message={message}
                  dismissLabel={DASHBOARD_ERRORS.dismissLabel}
                  onDismiss={() =>
                    setErrors((previousValue) =>
                      previousValue.filter((_, idx) => idx !== index),
                    )
                  }
                />
              ))}
            </div>
          ) : null}

          {/* Top Row: 4 Equal KPI Cards matching design */}
          <section
            aria-label={DASHBOARD_KPI_COPY.sectionAriaLabel}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <KpiCard
              label={DASHBOARD_KPI_COPY.totalIncome.label}
              value={formatCurrencyWhole(metrics.totalIncome)}
              icon={<ArrowDownLeft className="h-4 w-4" aria-hidden="true" />}
              tone="success"
              hint={DASHBOARD_KPI_COPY.totalIncome.hint}
              loading={loading}
            />
            <KpiCard
              label={DASHBOARD_KPI_COPY.totalExpenses.label}
              value={formatCurrencyWhole(metrics.totalSpend)}
              icon={<ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
              tone="danger"
              hint={DASHBOARD_KPI_COPY.totalExpenses.hint}
              loading={loading}
            />
            <KpiCard
              label={DASHBOARD_KPI_COPY.netCashFlow.label}
              value={formatCurrencyWhole(metrics.netCashFlow)}
              icon={<Landmark className="h-4 w-4" aria-hidden="true" />}
              tone="indigo"
              hint={
                metrics.netCashFlow >= NumberValues.zero
                  ? DASHBOARD_KPI_COPY.netCashFlow.positiveHint
                  : DASHBOARD_KPI_COPY.netCashFlow.negativeHint
              }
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
          </section>

          {/* Middle Row: 65/35 Split (Cash Flow Trend + Spending by Category) */}
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <CashFlowChart data={metrics.cashFlowTrend} loading={loading} />
            </div>
            <div className="lg:col-span-4">
              <CategoryChart
                data={metrics.categoryBreakdown.items}
                totalSpend={metrics.categoryBreakdown.total}
                loading={loading}
              />
            </div>
          </section>

          {/* Bottom Row: Recent Transactions */}
          <RecentTransactions
            items={metrics.recentTransactions}
            loading={loading}
          />
        </main>
      </div>
    </>
  );
}
