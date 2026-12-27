"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Receipt,
  RefreshCw,
  Search,
  SlidersHorizontal,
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
import { TiltCard3D } from "@/components/landing/MotionEffects";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { formatCurrency } from "@/lib/formatters";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import type { ApiPaginatedResponse, PaginationMeta } from "@/lib/api/types";
import {
  cacheTransactions,
  calculateTransactionMetrics,
  getTransactions,
  type TransactionQueryParams,
  type TransactionRecord,
  type TransactionType,
} from "./api";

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

const SHORT_TYPE_LABELS: Record<TransactionType, string> = {
  wallet_funding: "Funding",
  order_payment: "Order",
  order_refund: "Refund",
  manual_adjustment: "Adjustment",
};

function formatDateGroupLabel(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Recent";

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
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
 * OPay-inspired date-grouped activity history crafted with KORAK Design System v1.0
 * (Charcoal #1A1A1A hero summary, Golden Yellow #F5C400 primary states, Butter #FFF3B0 accents).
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

  // Keep session cache warm so clicking any row renders /transactions/[id] immediately
  React.useEffect(() => {
    if (transactions.length > 0) {
      cacheTransactions(transactions);
    }
  }, [transactions]);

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
    const groups: {
      label: string;
      moneyIn: number;
      moneyOut: number;
      items: TransactionRecord[];
    }[] = [];
    const map = new Map<
      string,
      {
        label: string;
        moneyIn: number;
        moneyOut: number;
        items: TransactionRecord[];
      }
    >();

    for (const tx of transactions) {
      const label = formatDateGroupLabel(tx.created_at);
      let group = map.get(label);
      if (!group) {
        group = { label, moneyIn: 0, moneyOut: 0, items: [] };
        map.set(label, group);
        groups.push(group);
      }
      group.items.push(tx);
      if (tx.direction === "credit") {
        group.moneyIn += tx.amount;
      } else {
        group.moneyOut += tx.amount;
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
              variant="ghost"
              size="icon"
              onClick={handleRetry}
              disabled={isLoading}
              aria-label="Refresh transactions"
              className="text-muted-foreground hover:text-foreground size-10 rounded-full"
            >
              <RefreshCw
                className={cn("size-4.5", isLoading && "animate-spin")}
                strokeWidth={NAV_ICON_STROKE_WIDTH}
              />
            </Button>
          }
        />
      )}

      {/* 2. Dark Variant Cash-Flow Summary Card */}
      <TiltCard3D
        enableRipple={false}
        className="bg-charcoal text-white relative overflow-hidden rounded-[22px] border border-white/10 p-5 shadow-xs sm:p-6"
      >
        <section aria-label="Cash flow summary" className="relative">
          {/* Luminous top hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-5 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent sm:-top-6"
          />
          {/* Subtle ambient gold glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-14 -right-12 size-44 rounded-full bg-primary/12 blur-2xl"
          />

          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="bg-primary/15 text-primary inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold">
                <Receipt
                  className="size-3.5"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>Activity Summary</span>
              </span>

              {!error && !isLoading && (
                <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-white/80 tabular-nums">
                  {metrics.totalCount}{" "}
                  {metrics.totalCount === 1 ? "entry" : "entries"}
                </span>
              )}
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 divide-x divide-white/10" aria-busy="true">
                <div className="space-y-2 pr-3 sm:pr-5">
                  <div className="h-4 w-20 animate-pulse rounded bg-white/10" />
                  <div className="h-7 w-28 animate-pulse rounded-md bg-white/15" />
                </div>
                <div className="space-y-2 pl-3 sm:pl-5">
                  <div className="h-4 w-20 animate-pulse rounded bg-white/10" />
                  <div className="h-7 w-28 animate-pulse rounded-md bg-white/15" />
                </div>
              </div>
            ) : error ? (
              <div
                role="alert"
                data-testid="transactions-summary-error"
                className="flex items-center justify-between gap-3 rounded-xl border border-destructive/35 bg-destructive/15 px-3.5 py-3"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-destructive/20 text-destructive"
                  >
                    <AlertCircle
                      className="size-4.5"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white">
                      Failed to load transactions
                    </p>
                    <p className="text-xs text-white/70">
                      Connection is slow or unavailable.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <RefreshCw
                    className="size-3.5"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span>Retry</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 divide-x divide-white/10">
                <div className="pr-3 sm:pr-5">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/65">
                    <span className="bg-primary/15 text-primary inline-flex size-5 items-center justify-center rounded-md">
                      <ArrowDownLeft
                        className="size-3.5"
                        strokeWidth={NAV_ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </span>
                    <span>Money In</span>
                  </div>
                  <p className="text-primary mt-1.5 truncate font-mono text-lg font-extrabold tracking-tight tabular-nums sm:text-2xl">
                    +{formatCurrency(metrics.totalMoneyIn, "NGN")}
                  </p>
                </div>

                <div className="pl-3 sm:pl-5">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/65">
                    <span className="inline-flex size-5 items-center justify-center rounded-md bg-white/10 text-white/90">
                      <ArrowUpRight
                        className="size-3.5"
                        strokeWidth={NAV_ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </span>
                    <span>Money Out</span>
                  </div>
                  <p className="mt-1.5 truncate font-mono text-lg font-extrabold tracking-tight text-white tabular-nums sm:text-2xl">
                    -{formatCurrency(metrics.totalMoneyOut, "NGN")}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </TiltCard3D>

      {/* 3. KORAK Primary-Accented Direction Tabs & Search / Type Filter */}
      <div className="space-y-3">
        <div
          role="tablist"
          aria-label="Transaction direction filter"
          className="border-border/80 bg-card grid grid-cols-3 gap-1 rounded-xl border p-1 shadow-2xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={directionFilter === ""}
            onClick={() => handleDirectionTabChange("")}
            className={cn(
              "cursor-pointer rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors",
              directionFilter === ""
                ? "bg-primary text-primary-foreground shadow-2xs"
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
              "cursor-pointer rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors",
              directionFilter === "credit"
                ? "bg-primary text-primary-foreground shadow-2xs"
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
              "cursor-pointer rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors",
              directionFilter === "debit"
                ? "bg-primary text-primary-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Money Out ({directionCounts.debit})
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[minmax(0,1fr)_190px]">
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
              className="border-border/80 bg-card placeholder:text-muted-foreground focus-visible:ring-primary/35 h-11 rounded-xl pr-9 pl-10 text-xs shadow-2xs sm:text-sm"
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

          <div className="relative">
            <SlidersHorizontal
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
            <select
              aria-label="Filter by transaction type"
              value={typeFilter}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="border-border/80 bg-card text-foreground focus-visible:ring-primary/35 h-11 w-full cursor-pointer rounded-xl border pr-3 pl-10 text-xs font-semibold shadow-2xs focus-visible:ring-2 focus-visible:outline-none sm:text-sm"
            >
              {TYPE_OPTIONS.map((opt) => (
                <option key={opt.value || "all"} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 4. OPay-Inspired Date-Grouped Transaction Panels */}
      {isLoading ? (
        <div
          className="border-border/80 bg-card divide-border/60 divide-y rounded-2xl border px-4"
          aria-busy="true"
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between py-4">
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
          title="Failed to load transactions"
          message={getSafeErrorMessage(
            error,
            "We could not load your transaction history right now."
          )}
          illustration={
            <div className="border-destructive-border bg-destructive-surface text-destructive flex size-12 items-center justify-center rounded-xl border">
              <AlertCircle
                className="size-6"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </div>
          }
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
              <Button
                asChild
                size="sm"
                className="rounded-lg text-xs font-semibold"
              >
                <Link href={ROUTES.WALLET}>Fund Wallet</Link>
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-4" data-testid="transactions-date-list">
          {groupedByDate.map((group) => (
            <div
              key={group.label}
              className="border-border/80 bg-card overflow-hidden rounded-2xl border shadow-2xs"
            >
              {/* Date Group Header Bar */}
              <div className="border-border/60 bg-muted/45 flex items-center justify-between gap-2 border-b px-4 py-2.5">
                <h2 className="text-foreground text-xs font-bold tracking-wide uppercase">
                  {group.label}
                </h2>
                <div className="flex items-center gap-2 text-[11px]">
                  {group.moneyIn > 0 && (
                    <span className="text-success hidden font-mono font-semibold tabular-nums sm:inline">
                      In +{formatCurrency(group.moneyIn, "NGN")}
                    </span>
                  )}
                  {group.moneyOut > 0 && (
                    <span className="text-muted-foreground hidden font-mono font-semibold tabular-nums sm:inline">
                      Out -{formatCurrency(group.moneyOut, "NGN")}
                    </span>
                  )}
                  <span className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums">
                    {group.items.length}{" "}
                    {group.items.length === 1 ? "entry" : "entries"}
                  </span>
                </div>
              </div>

              {/* Date Group Rows */}
              <div className="divide-border/60 divide-y">
                {group.items.map((tx) => (
                  <TransactionDateRow key={tx.id} tx={tx} />
                ))}
              </div>
            </div>
          ))}

          {/* Pagination */}
          {pagination.last_page > 1 && (
            <div className="border-border/80 bg-card flex items-center justify-between rounded-xl border px-4 py-3 shadow-2xs">
              <span className="text-muted-foreground text-xs font-medium">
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
              variant="ghost"
              size="icon"
              onClick={handleRetry}
              disabled={isLoading}
              aria-label="Refresh transactions"
              className="text-muted-foreground hover:text-foreground size-10 rounded-full"
            >
              <RefreshCw
                className={cn("size-4.5", isLoading && "animate-spin")}
                strokeWidth={NAV_ICON_STROKE_WIDTH}
              />
            </Button>
          }
        />
        <div className="mt-5">{content}</div>
      </PageContainer>
    );
  }

  return content;
}

function TransactionDateRow({ tx }: { tx: TransactionRecord }) {
  const isCredit = tx.direction === "credit";
  const formattedAmount = formatCurrency(tx.amount, tx.currency);
  const timeStr = formatTimeOnly(tx.created_at);
  const status = tx.status ?? "successful";
  const typeTag = SHORT_TYPE_LABELS[tx.type] ?? tx.type.replace(/_/g, " ");
  const { ripples, triggerRipple } = useRipple(420);
  const href = `${ROUTES.TRANSACTIONS}/${encodeURIComponent(tx.id)}`;

  const statusColorClass =
    status === "successful"
      ? "text-success"
      : status === "pending"
        ? "text-warning"
        : "text-destructive";

  return (
    <Link
      href={href}
      onPointerDown={(e) => triggerRipple(e)}
      data-testid={`transaction-row-${tx.id}`}
      className="group hover:bg-muted/40 focus-visible:ring-ring relative flex w-full items-center justify-between gap-3 overflow-hidden px-4 py-3.5 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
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
              : "bg-butter text-charcoal dark:bg-primary/15 dark:text-primary"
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
            <span>{typeTag}</span>
            <span aria-hidden="true">·</span>
            <span className={cn("font-semibold capitalize", statusColorClass)}>
              {status}
            </span>
          </p>
        </div>
      </div>

      <div className="relative z-10 flex shrink-0 items-center gap-1.5 text-right">
        <p
          className={cn(
            "font-mono text-xs font-bold tabular-nums sm:text-sm",
            isCredit ? "text-success" : "text-foreground"
          )}
        >
          {isCredit ? `+${formattedAmount}` : `-${formattedAmount}`}
        </p>
        <ChevronRight
          className="text-muted-foreground size-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
          strokeWidth={NAV_ICON_STROKE_WIDTH}
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
