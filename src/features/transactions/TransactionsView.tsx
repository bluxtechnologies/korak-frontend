"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Receipt,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RippleSpans, useRipple } from "@/components/ui/ripple";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { PageContainer } from "@/components/layout/PageContainer";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { formatCurrency } from "@/lib/formatters";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import type { ApiPaginatedResponse, PaginationMeta } from "@/lib/api/types";
import {
  calculateTransactionMetrics,
  getTransactions,
  type TransactionQueryParams,
  type TransactionRecord,
} from "./api";
import { TransactionDetailModal } from "./TransactionDetailModal";
import { TransactionReceiptModal } from "./TransactionReceiptModal";

export interface TransactionsViewProps {
  initialData?: ApiPaginatedResponse<TransactionRecord>;
  className?: string;
  showHeader?: boolean;
}

const TYPE_OPTIONS = [
  { label: "All Types", value: "" },
  { label: "Wallet Funding", value: "wallet_funding" },
  { label: "Order Payment", value: "order_payment" },
  { label: "Order Refund", value: "order_refund" },
  { label: "Adjustment", value: "manual_adjustment" },
];

function formatDateGroupLabel(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Recent";

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfTarget.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTimeOnly(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * TransactionsView (F15.1 & F15.2).
 * OPay-inspired date-grouped, zero-horizontal-scroll ledger list using
 * KORAK Design System v1.0 tokens.
 */
export function TransactionsView({
  initialData,
  className,
  showHeader = false,
}: TransactionsViewProps) {
  const [transactions, setTransactions] = React.useState<TransactionRecord[]>(
    initialData?.data ?? []
  );
  const [pagination, setPagination] = React.useState<PaginationMeta>(
    initialData?.meta ?? {
      current_page: 1,
      per_page: 15,
      total: initialData?.data.length ?? 0,
      last_page: 1,
    }
  );
  const [isLoading, setIsLoading] = React.useState(!initialData);
  const [error, setError] = React.useState<unknown | null>(null);

  // Filters & Query state
  const [search, setSearch] = React.useState("");
  const [directionFilter, setDirectionFilter] = React.useState<
    "" | "credit" | "debit"
  >("");
  const [typeFilter, setTypeFilter] = React.useState("");
  const [currentPage, setCurrentPage] = React.useState(1);

  // Modals state
  const [selectedTransaction, setSelectedTransaction] =
    React.useState<TransactionRecord | null>(null);
  const [receiptTransaction, setReceiptTransaction] =
    React.useState<TransactionRecord | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  const metrics = React.useMemo(
    () => calculateTransactionMetrics(transactions),
    [transactions]
  );

  const directionCounts = React.useMemo(
    () => ({
      all: transactions.length,
      credit: transactions.filter((t) => t.direction === "credit").length,
      debit: transactions.filter((t) => t.direction === "debit").length,
    }),
    [transactions]
  );

  const groupedByDate = React.useMemo(() => {
    const groups: { label: string; items: TransactionRecord[] }[] = [];
    const map = new Map<string, TransactionRecord[]>();

    for (const tx of transactions) {
      const label = formatDateGroupLabel(tx.created_at);
      const existing = map.get(label);
      if (existing) {
        existing.push(tx);
      } else {
        const list = [tx];
        map.set(label, list);
        groups.push({ label, items: list });
      }
    }
    return groups;
  }, [transactions]);

  const hasActiveFilters = Boolean(
    search.trim() || directionFilter !== "" || typeFilter !== ""
  );

  const isInitialMount = React.useRef(true);

  const fetchTransactions = React.useCallback(
    (params: TransactionQueryParams) => {
      setIsLoading(true);
      setError(null);

      getTransactions(params)
        .then((res) => {
          setTransactions(res.data);
          setPagination(res.meta);
        })
        .catch((err: unknown) => {
          setError(err);
        })
        .finally(() => {
          setIsLoading(false);
        });
    },
    []
  );

  React.useEffect(() => {
    if (isInitialMount.current && initialData) {
      isInitialMount.current = false;
      return;
    }
    isInitialMount.current = false;

    fetchTransactions({
      page: currentPage,
      per_page: 15,
      search: search || undefined,
      sort: "-created_at",
      direction: directionFilter || undefined,
      type: typeFilter || undefined,
    });
  }, [
    currentPage,
    search,
    directionFilter,
    typeFilter,
    fetchTransactions,
    initialData,
  ]);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setCurrentPage(1);
  };

  const handleDirectionTabChange = (direction: "" | "credit" | "debit") => {
    setDirectionFilter(direction);
    setCurrentPage(1);
  };

  const handleTypeChange = (type: string) => {
    setTypeFilter(type);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearch("");
    setDirectionFilter("");
    setTypeFilter("");
    setCurrentPage(1);
  };

  const handleSelectTransaction = (transaction: TransactionRecord) => {
    setSelectedTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleRetry = () => {
    fetchTransactions({
      page: currentPage,
      per_page: 15,
      search: search || undefined,
      sort: "-created_at",
      direction: directionFilter || undefined,
      type: typeFilter || undefined,
    });
  };

  const content = (
    <div className={cn("space-y-5", className)} data-testid="transactions-view">
      {/* 1. Standardised Subpage Header (When rendered standalone) */}
      {!showHeader && (
        <SubpageHeader
          title="Transactions"
          description="Track your wallet activity, payments and financial history."
          fallbackHref={ROUTES.OVERVIEW}
          backLabel="Back to Home"
          rightAction={
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleRetry}
              disabled={isLoading}
              aria-label="Refresh transactions"
              className="size-10 rounded-lg"
            >
              <RefreshCw
                className={`size-4 ${isLoading ? "animate-spin" : ""}`}
              />
            </Button>
          }
        />
      )}

      {/* 2. Compact Single-Strip Financial Summary */}
      <div className="border-border bg-muted/40 divide-border grid grid-cols-3 divide-x rounded-xl border">
        <div className="px-3 py-3 sm:px-4 sm:py-3.5">
          <span className="text-muted-foreground block text-[10px] font-semibold tracking-wider uppercase sm:text-[11px]">
            Money In
          </span>
          <span className="text-success mt-1 block truncate font-mono text-sm font-bold tabular-nums sm:text-base">
            +{formatCurrency(metrics.totalMoneyIn, "NGN")}
          </span>
        </div>

        <div className="px-3 py-3 sm:px-4 sm:py-3.5">
          <span className="text-muted-foreground block text-[10px] font-semibold tracking-wider uppercase sm:text-[11px]">
            Money Out
          </span>
          <span className="text-foreground mt-1 block truncate font-mono text-sm font-bold tabular-nums sm:text-base">
            -{formatCurrency(metrics.totalMoneyOut, "NGN")}
          </span>
        </div>

        <div className="px-3 py-3 sm:px-4 sm:py-3.5">
          <span className="text-muted-foreground block text-[10px] font-semibold tracking-wider uppercase sm:text-[11px]">
            Entries
          </span>
          <span className="text-foreground mt-1 block font-mono text-sm font-bold tabular-nums sm:text-base">
            {metrics.totalCount}
          </span>
        </div>
      </div>

      {/* 3. Compact Filter Bar (Direction Tabs + Type Select + Search) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div
            role="tablist"
            aria-label="Transaction direction filter"
            className="border-border bg-muted/60 inline-flex items-center gap-1 rounded-lg border p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={directionFilter === ""}
              onClick={() => handleDirectionTabChange("")}
              className={cn(
                "cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                directionFilter === ""
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              All ({directionCounts.all})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={directionFilter === "credit"}
              onClick={() => handleDirectionTabChange("credit")}
              className={cn(
                "cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                directionFilter === "credit"
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Money In ({directionCounts.credit})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={directionFilter === "debit"}
              onClick={() => handleDirectionTabChange("debit")}
              className={cn(
                "cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                directionFilter === "debit"
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Money Out ({directionCounts.debit})
            </button>
          </div>

          <select
            aria-label="Filter by transaction type"
            value={typeFilter}
            onChange={(e) => handleTypeChange(e.target.value)}
            className="border-border bg-card text-foreground focus-visible:ring-ring h-9 rounded-lg border px-3 text-xs font-medium focus-visible:ring-2 focus-visible:outline-none"
          >
            {TYPE_OPTIONS.map((opt) => (
              <option key={opt.value || "all"} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <Search
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by reference, description, or order ref..."
            className="border-border bg-card placeholder:text-muted-foreground h-10 rounded-lg pr-9 pl-10 text-xs sm:text-sm"
          />
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              aria-label="Clear filters"
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>

      {/* 4. OPay-Inspired Date-Grouped Transaction List */}
      {isLoading ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-xl" />
                <div className="space-y-1.5">
                  <Skeleton className="h-3.5 w-40" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load transactions"
          message={getSafeErrorMessage(
            error,
            "We could not load your transaction history right now."
          )}
          onRetry={handleRetry}
        />
      ) : groupedByDate.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title={
            hasActiveFilters ? "No matching transactions" : "No transactions yet"
          }
          description={
            hasActiveFilters
              ? "No ledger records matched your active search or filter criteria."
              : "Your wallet activities will appear here when you fund your wallet or make a purchase."
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={handleResetFilters}>
                Reset filters
              </Button>
            ) : (
              <Button asChild size="sm" className="rounded-lg text-xs font-semibold">
                <Link href={ROUTES.WALLET}>Fund Wallet</Link>
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-5" data-testid="transactions-date-list">
          {groupedByDate.map((group) => (
            <div key={group.label} className="space-y-1.5">
              {/* Date Section Header */}
              <div className="flex items-center justify-between px-1 py-1">
                <h2 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  {group.label}
                </h2>
                <span className="text-muted-foreground text-[11px]">
                  {group.items.length}{" "}
                  {group.items.length === 1 ? "entry" : "entries"}
                </span>
              </div>

              {/* Date Group Rows */}
              <div className="divide-border/70 divide-y">
                {group.items.map((tx) => (
                  <TransactionDateRow
                    key={tx.id}
                    tx={tx}
                    onSelect={() => handleSelectTransaction(tx)}
                  />
                ))}
              </div>
            </div>
          ))}

          {/* Pagination */}
          {pagination.last_page > 1 && (
            <div className="border-border flex items-center justify-between border-t pt-4">
              <span className="text-muted-foreground text-xs">
                Page {pagination.current_page} of {pagination.last_page}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pagination.current_page <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="h-8 gap-1 rounded-lg px-2.5 text-xs"
                >
                  <ChevronLeft className="size-3.5" />
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pagination.current_page >= pagination.last_page}
                  onClick={() => setCurrentPage((p) => p + 1)}
                  className="h-8 gap-1 rounded-lg px-2.5 text-xs"
                >
                  Next
                  <ChevronRight className="size-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Transaction Detail Modal */}
      <TransactionDetailModal
        transaction={selectedTransaction}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onViewReceipt={(tx) => setReceiptTransaction(tx)}
      />

      {/* Printable Transaction Receipt Modal */}
      <TransactionReceiptModal
        transaction={receiptTransaction}
        open={Boolean(receiptTransaction)}
        onOpenChange={(open) => !open && setReceiptTransaction(null)}
      />
    </div>
  );

  if (showHeader) {
    return (
      <PageContainer>
        <SubpageHeader
          title="Transaction History"
          description="Track your wallet activity, payments and financial history."
          fallbackHref={ROUTES.OVERVIEW}
          backLabel="Back to Home"
          rightAction={
            <Button
              variant="outline"
              size="icon"
              onClick={handleRetry}
              disabled={isLoading}
              aria-label="Refresh transactions"
              className="size-10 rounded-lg"
            >
              <RefreshCw
                className={`size-4 ${isLoading ? "animate-spin" : ""}`}
              />
            </Button>
          }
        />
        <div className="mt-6">{content}</div>
      </PageContainer>
    );
  }

  return content;
}

function TransactionDateRow({
  tx,
  onSelect,
}: {
  tx: TransactionRecord;
  onSelect: () => void;
}) {
  const isCredit = tx.direction === "credit";
  const formattedAmount = formatCurrency(tx.amount, tx.currency);
  const timeStr = formatTimeOnly(tx.created_at);
  const status = tx.status ?? "successful";
  const { ripples, triggerRipple } = useRipple(420);

  const statusColorClass =
    status === "successful"
      ? "text-success"
      : status === "pending"
        ? "text-warning"
        : "text-destructive";

  return (
    <button
      type="button"
      onClick={onSelect}
      onPointerDown={(e) => triggerRipple(e)}
      className="hover:bg-muted/40 focus-visible:ring-ring relative flex w-full cursor-pointer items-center justify-between gap-3 overflow-hidden rounded-lg px-1.5 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
    >
      <RippleSpans
        ripples={ripples}
        className="korak-nav-ripple bg-charcoal/10 dark:bg-primary/20 pointer-events-none absolute z-0 rounded-full"
      />
      <div className="relative z-10 flex min-w-0 items-center gap-3">
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            isCredit
              ? "bg-success-surface text-success"
              : "bg-muted text-muted-foreground"
          )}
        >
          {isCredit ? (
            <ArrowDownLeft
              className="size-4.5"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          ) : (
            <ArrowUpRight
              className="size-4.5"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          )}
        </div>

        <div className="min-w-0">
          <p className="text-foreground truncate text-xs font-semibold sm:text-sm">
            {tx.description}
          </p>
          <p className="text-muted-foreground mt-0.5 flex items-center gap-1.5 text-[11px]">
            {timeStr && <span>{timeStr}</span>}
            {timeStr && <span aria-hidden="true">·</span>}
            <span className={cn("font-medium capitalize", statusColorClass)}>
              {status}
            </span>
          </p>
        </div>
      </div>

      <div className="relative z-10 shrink-0 text-right">
        <p
          className={cn(
            "font-mono text-xs font-semibold tabular-nums sm:text-sm",
            isCredit ? "text-success" : "text-foreground"
          )}
        >
          {isCredit ? `+${formattedAmount}` : `-${formattedAmount}`}
        </p>
      </div>
    </button>
  );
}
