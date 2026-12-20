"use client";

import * as React from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FilterPanel, type FilterDefinition, type FilterValues } from "@/components/shared/FilterPanel";
import { PageContainer } from "@/components/layout/PageContainer";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { ROUTES } from "@/config/navigation";
import { formatCurrency } from "@/lib/formatters";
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
import { TransactionsTable } from "./TransactionsTable";

export interface TransactionsViewProps {
  initialData?: ApiPaginatedResponse<TransactionRecord>;
  className?: string;
  showHeader?: boolean;
}

const FILTER_DEFINITIONS: FilterDefinition[] = [
  {
    key: "direction",
    label: "Direction",
    allLabel: "All Directions",
    options: [
      { label: "Credit (+)", value: "credit" },
      { label: "Debit (-)", value: "debit" },
    ],
  },
  {
    key: "type",
    label: "Type",
    allLabel: "All Types",
    options: [
      { label: "Wallet Funding", value: "wallet_funding" },
      { label: "Order Payment", value: "order_payment" },
      { label: "Order Refund", value: "order_refund" },
      { label: "Adjustment", value: "manual_adjustment" },
    ],
  },
];

/**
 * TransactionsView (F15.1 & F15.2).
 * Complete customer ledger history view with search, filter, sort, pagination,
 * financial overview metrics, and immutable transaction detail/receipt inspection.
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
  const [filterValues, setFilterValues] = React.useState<FilterValues>({});
  const [sort, setSort] = React.useState<string | null>("-created_at");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [perPage, setPerPage] = React.useState(15);

  // Modals state
  const [selectedTransaction, setSelectedTransaction] =
    React.useState<TransactionRecord | null>(null);
  const [receiptTransaction, setReceiptTransaction] =
    React.useState<TransactionRecord | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  // Financial summary metrics calculated from loaded records
  const metrics = React.useMemo(
    () => calculateTransactionMetrics(transactions),
    [transactions]
  );

  // Direction tab counts
  const directionCounts = React.useMemo(() => {
    return {
      all: transactions.length,
      credit: transactions.filter((t) => t.direction === "credit").length,
      debit: transactions.filter((t) => t.direction === "debit").length,
    };
  }, [transactions]);

  // Active filter calculation
  const hasActiveFilters = Boolean(
    search.trim() ||
      (filterValues.direction && filterValues.direction !== "") ||
      (filterValues.type && filterValues.type !== "")
  );

  // Track initial render to skip duplicate fetch when initialData is supplied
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

  // Effect to load / update transactions when query params change
  React.useEffect(() => {
    if (isInitialMount.current && initialData) {
      isInitialMount.current = false;
      return;
    }
    isInitialMount.current = false;

    fetchTransactions({
      page: currentPage,
      per_page: perPage,
      search: search || undefined,
      sort: sort || undefined,
      direction: filterValues.direction,
      type: filterValues.type,
    });
  }, [
    currentPage,
    perPage,
    search,
    sort,
    filterValues.direction,
    filterValues.type,
    fetchTransactions,
    initialData,
  ]);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setCurrentPage(1);
  };

  const handleFilterChange = (newValues: FilterValues) => {
    setFilterValues(newValues);
    setCurrentPage(1);
  };

  const handleDirectionTabChange = (direction: "" | "credit" | "debit") => {
    setFilterValues((prev) => ({
      ...prev,
      direction: direction === "" ? undefined : direction,
    }));
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearch("");
    setFilterValues({});
    setCurrentPage(1);
  };

  const handleSortChange = (newSort: string | undefined) => {
    setSort(newSort ?? null);
    setCurrentPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handlePerPageChange = (newPerPage: number) => {
    setPerPage(newPerPage);
    setCurrentPage(1);
  };

  const handleSelectTransaction = (transaction: TransactionRecord) => {
    setSelectedTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleRetry = () => {
    fetchTransactions({
      page: currentPage,
      per_page: perPage,
      search: search || undefined,
      sort: sort || undefined,
      direction: filterValues.direction,
      type: filterValues.type,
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

      {/* 3. Direction Segmented Filter Tabs */}
      <div
        role="tablist"
        aria-label="Transaction direction filter"
        className="border-border bg-muted/60 inline-flex flex-wrap items-center gap-1 rounded-lg border p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={!filterValues.direction}
          onClick={() => handleDirectionTabChange("")}
          className={cn(
            "cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
            !filterValues.direction
              ? "bg-card text-foreground shadow-2xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          All ({directionCounts.all})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filterValues.direction === "credit"}
          onClick={() => handleDirectionTabChange("credit")}
          className={cn(
            "cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
            filterValues.direction === "credit"
              ? "bg-card text-foreground shadow-2xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Money In (+{directionCounts.credit})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filterValues.direction === "debit"}
          onClick={() => handleDirectionTabChange("debit")}
          className={cn(
            "cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
            filterValues.direction === "debit"
              ? "bg-card text-foreground shadow-2xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Money Out (-{directionCounts.debit})
        </button>
      </div>

      {/* 4. Search & Filter Toolbar (surface-first, no extra card wrapper) */}
      <FilterPanel
        search={search}
        onSearchChange={handleSearchChange}
        searchPlaceholder="Search by reference, description, or order ref..."
        filters={FILTER_DEFINITIONS}
        values={filterValues}
        onValuesChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {/* 5. Transactions Table */}
      <TransactionsTable
        transactions={transactions}
        pagination={pagination}
        sort={sort}
        onSortChange={handleSortChange}
        onPageChange={handlePageChange}
        onPerPageChange={handlePerPageChange}
        isLoading={isLoading}
        error={error}
        onRetry={handleRetry}
        onSelectTransaction={handleSelectTransaction}
        onResetFilters={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {/* 6. Transaction Detail Modal */}
      <TransactionDetailModal
        transaction={selectedTransaction}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onViewReceipt={(tx) => setReceiptTransaction(tx)}
      />

      {/* 7. Printable Transaction Receipt Modal */}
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
