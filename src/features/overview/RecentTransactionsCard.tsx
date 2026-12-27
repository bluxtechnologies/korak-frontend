"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ChevronRight,
  Phone,
  Receipt,
  RefreshCw,
  Wallet,
  Wifi,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/EmptyState";
import { EmptyWalletIllustration } from "@/components/shared/KorakIllustrations";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { cacheTransactions } from "@/features/transactions/api";
import type { OverviewTransaction } from "./api";

export interface RecentTransactionsCardProps {
  transactions: OverviewTransaction[];
  isError?: boolean;
  onRetry?: () => void;
  isRetrying?: boolean;
  className?: string;
}

function resolveTransactionIconAndLabel(tx: OverviewTransaction) {
  const descLower = tx.description.toLowerCase();

  if (
    tx.direction === "credit" ||
    tx.type === "wallet_funding" ||
    descLower.includes("funding")
  ) {
    return {
      label: "Funding",
      Icon: Wallet,
      containerClass: "bg-success-surface text-success",
    };
  }
  if (descLower.includes("airtime")) {
    return {
      label: "Airtime",
      Icon: Phone,
      containerClass: "bg-butter text-charcoal dark:bg-primary/15 dark:text-primary",
    };
  }
  if (descLower.includes("data")) {
    return {
      label: "Data",
      Icon: Wifi,
      containerClass: "bg-info-surface text-info",
    };
  }
  return {
    label: "Payment",
    Icon: Receipt,
    containerClass: "bg-muted text-muted-foreground",
  };
}

/**
 * RecentTransactionsCard (F12.3).
 * Minimal transaction ledger displaying ~4 recent activities.
 * Minimal table on desktop and responsive clean list on mobile.
 *
 * Design system rules (Doc 05):
 * - 10px radius (rounded-md), no pill shapes.
 * - Text-only status badges (no dots, no icons).
 * - Semantic tokens only.
 * - Lucide icons with locked 1.75 stroke width.
 * - Near-zero shadows.
 */
export function RecentTransactionsCard({
  transactions,
  isError = false,
  onRetry,
  isRetrying = false,
  className,
}: RecentTransactionsCardProps) {
  // Display approximately four recent transactions per design specification
  const displayTransactions = React.useMemo(
    () => transactions.slice(0, 4),
    [transactions]
  );

  // Warm transaction detail cache so clicking an item navigates cleanly without a 404 or flash
  React.useEffect(() => {
    if (transactions.length > 0) {
      cacheTransactions(transactions);
    }
  }, [transactions]);

  return (
    <section
      className={cn("space-y-3.5", className)}
      data-testid="recent-transactions-card"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-foreground text-base font-bold tracking-tight sm:text-lg">
            Recent Activity
          </h2>
          <p className="text-muted-foreground mt-0.5 text-xs sm:text-sm">
            Your latest purchases and wallet activities.
          </p>
        </div>

        <Link
          href={ROUTES.TRANSACTIONS}
          className="text-foreground hover:text-primary-text flex shrink-0 items-center gap-1 text-xs font-semibold transition-colors hover:underline sm:text-sm"
        >
          <span>View all</span>
          <ArrowRight className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
        </Link>
      </div>

      <div>
        {isError ? (
          <div
            role="alert"
            data-testid="recent-transactions-error"
            className="border-destructive-border/70 bg-destructive-surface/40 flex flex-col items-center justify-center rounded-xl border px-5 py-8 text-center"
          >
            <div
              aria-hidden="true"
              className="border-destructive-border bg-destructive-surface text-destructive flex size-11 items-center justify-center rounded-lg border"
            >
              <AlertCircle
                className="size-5"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
              />
            </div>
            <h3 className="text-foreground mt-3 text-sm font-semibold">
              Failed to load transactions
            </h3>
            <p className="text-muted-foreground mt-1 max-w-sm text-xs leading-relaxed">
              Your connection is slow or unavailable. Try again to fetch your recent activity.
            </p>
            {onRetry && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onRetry}
                disabled={isRetrying}
                className="mt-4 gap-1.5 text-xs font-semibold"
              >
                <RefreshCw
                  className={cn("size-3.5", isRetrying && "animate-spin")}
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>{isRetrying ? "Retrying..." : "Retry"}</span>
              </Button>
            )}
          </div>
        ) : displayTransactions.length === 0 ? (
          <EmptyState
            icon={Receipt}
            illustration={<EmptyWalletIllustration />}
            title="No transactions yet"
            description="Your append-only ledger will record all wallet funding deposits, service debits, and automatic refunds."
            bordered={false}
            className="py-8"
            action={
              <Button asChild size="sm" className="mt-2 text-xs">
                <Link href={ROUTES.WALLET}>Fund Wallet</Link>
              </Button>
            }
          />
        ) : (
          <div>
            {/* 1. Mobile Activity List (< sm) */}
            <div className="divide-border/70 divide-y sm:hidden">
              {displayTransactions.map((tx) => {
                const isCredit = tx.direction === "credit";
                const formattedAmount = formatCurrency(tx.amount, tx.currency);
                const { label, Icon, containerClass } =
                  resolveTransactionIconAndLabel(tx);
                const activityTitle =
                  label === "Funding" ? "Wallet Funding" : `${label} Purchase`;

                return (
                  <Link
                    key={tx.id}
                    href={`${ROUTES.TRANSACTIONS}/${encodeURIComponent(tx.id)}`}
                    className="hover:bg-muted/40 flex items-center justify-between rounded-lg px-1 py-3 transition-colors"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={cn(
                          "flex size-10 shrink-0 items-center justify-center rounded-lg",
                          containerClass
                        )}
                      >
                        <Icon className="size-4.5" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
                      </div>
                      <div className="flex min-w-0 flex-col">
                        <span className="text-foreground truncate text-xs font-semibold">
                          {activityTitle}
                        </span>
                        <span className="text-muted-foreground truncate text-[11px]">
                          {tx.description}
                        </span>
                      </div>
                    </div>

                    <div className="ml-3 flex shrink-0 flex-col items-end gap-1">
                      <span
                        className={cn(
                          "text-xs font-semibold tabular-nums",
                          isCredit
                            ? "text-success"
                            : "text-foreground"
                        )}
                      >
                        {isCredit
                          ? `+${formattedAmount}`
                          : `-${formattedAmount}`}
                      </span>
                      <span className="bg-success-surface text-success inline-flex items-center rounded-sm px-2 py-0.5 text-[10px] font-medium">
                        Success
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* 2. Desktop Table (>= sm) */}
            <div className="hidden overflow-x-auto sm:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground px-2 text-[11px] font-semibold tracking-wider uppercase">
                      Type
                    </TableHead>
                    <TableHead className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
                      Description
                    </TableHead>
                    <TableHead className="text-muted-foreground text-right text-[11px] font-semibold tracking-wider uppercase sm:text-left">
                      Amount
                    </TableHead>
                    <TableHead className="text-muted-foreground hidden text-[11px] font-semibold tracking-wider uppercase sm:table-cell">
                      Status
                    </TableHead>
                    <TableHead className="text-muted-foreground hidden text-[11px] font-semibold tracking-wider uppercase md:table-cell">
                      Date
                    </TableHead>
                    <TableHead className="w-10 px-2"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayTransactions.map((tx) => {
                    const isCredit = tx.direction === "credit";
                    const formattedAmount = formatCurrency(
                      tx.amount,
                      tx.currency
                    );
                    const { label, Icon, containerClass } =
                      resolveTransactionIconAndLabel(tx);

                    return (
                      <TableRow
                        key={tx.id}
                        className="border-border/70 hover:bg-muted/40 text-xs transition-colors"
                      >
                        {/* TYPE column with square icon box */}
                        <TableCell className="px-2 py-3.5 font-medium">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={cn(
                                "flex size-8 shrink-0 items-center justify-center rounded-md",
                                containerClass
                              )}
                            >
                              <Icon
                                className="size-4 shrink-0"
                                strokeWidth={NAV_ICON_STROKE_WIDTH}
                                aria-hidden="true"
                              />
                            </div>
                            <span className="text-foreground font-semibold">
                              {label}
                            </span>
                          </div>
                        </TableCell>

                        {/* DESCRIPTION column */}
                        <TableCell className="py-3.5">
                          <div className="flex flex-col">
                            <span className="text-foreground font-medium">
                              {tx.description}
                            </span>
                            <span className="text-muted-foreground text-[10px]">
                              {tx.reference}
                            </span>
                          </div>
                        </TableCell>

                        {/* AMOUNT column */}
                        <TableCell
                          className={cn(
                            "py-3.5 text-right font-semibold sm:text-left",
                            isCredit
                              ? "text-success"
                              : "text-foreground"
                          )}
                        >
                          {isCredit
                            ? `+${formattedAmount}`
                            : `-${formattedAmount}`}
                        </TableCell>

                        {/* STATUS column */}
                        <TableCell className="hidden py-3.5 sm:table-cell">
                          <span className="bg-success-surface text-success inline-flex items-center rounded-sm px-2.5 py-0.5 text-[11px] font-medium">
                            Completed
                          </span>
                        </TableCell>

                        {/* DATE column */}
                        <TableCell className="text-muted-foreground hidden py-3.5 md:table-cell">
                          {formatDate(tx.created_at, {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </TableCell>

                        {/* Action Chevron */}
                        <TableCell className="px-2 py-3.5 text-right">
                          <Link
                            href={`${ROUTES.TRANSACTIONS}/${encodeURIComponent(tx.id)}`}
                            aria-label={`View details for transaction ${tx.reference}`}
                            className="text-muted-foreground hover:text-foreground inline-flex items-center"
                          >
                            <ChevronRight
                              className="size-4"
                              strokeWidth={NAV_ICON_STROKE_WIDTH}
                              aria-hidden="true"
                            />
                          </Link>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
