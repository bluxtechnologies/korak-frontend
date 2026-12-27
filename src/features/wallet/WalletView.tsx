"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  FolderOpen,
  RefreshCw,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RippleSpans, useRipple } from "@/components/ui/ripple";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { TransactionDetailModal } from "@/features/transactions/TransactionDetailModal";
import type {
  TransactionDirection,
  TransactionRecord,
} from "@/features/transactions/api";
import { WalletSummaryCard } from "@/features/overview/WalletSummaryCard";
import { customerApi } from "@/lib/api/customer";
import { FundWalletModal } from "./FundWalletModal";
import { useOptionalWallet } from "./context";
import type { WalletPageData } from "./api";

export interface WalletViewProps {
  initialData: WalletPageData;
  className?: string;
}

export function WalletView({ initialData, className }: WalletViewProps) {
  const [clientData, setClientData] = React.useState<{
    base: WalletPageData;
    value: WalletPageData;
  } | null>(null);
  const data =
    clientData && clientData.base === initialData
      ? clientData.value
      : initialData;
  const setData = React.useCallback(
    (updater: React.SetStateAction<WalletPageData>) => {
      setClientData((prev) => {
        const current =
          prev && prev.base === initialData ? prev.value : initialData;
        const next =
          typeof updater === "function"
            ? (updater as (p: WalletPageData) => WalletPageData)(current)
            : updater;
        return { base: initialData, value: next };
      });
    },
    [initialData]
  );

  const [activeFilter, setActiveFilter] = React.useState<"all" | "in" | "out">(
    "all"
  );
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedTx, setSelectedTx] = React.useState<TransactionRecord | null>(
    null
  );
  const [isFundModalOpen, setIsFundModalOpen] = React.useState(false);
  const [isWalletLoading, setIsWalletLoading] = React.useState<boolean>(
    Boolean(initialData.walletFailed)
  );
  const [isWalletFailed, setIsWalletFailed] = React.useState<boolean>(
    Boolean(initialData.walletFailed)
  );
  const [isTxLoading, setIsTxLoading] = React.useState<boolean>(
    Boolean(initialData.transactionsFailed)
  );
  const [isTxFailed, setIsTxFailed] = React.useState<boolean>(
    Boolean(initialData.transactionsFailed)
  );
  const [isRetrying, setIsRetrying] = React.useState<boolean>(false);
  const hasValidWalletRef = React.useRef<boolean>(!initialData.walletFailed);
  const hasValidTxRef = React.useRef<boolean>(!initialData.transactionsFailed);
  const walletContext = useOptionalWallet();

  const refreshWalletData = React.useCallback(async (isManualRetry = false) => {
    if (isManualRetry) {
      setIsRetrying(true);
    }
    try {
      const [walletRes, accountRes, txRes] = await Promise.allSettled([
        customerApi.getWallet(),
        customerApi.getDedicatedAccount(),
        customerApi.getTransactions({ per_page: 15 }),
      ]);

      const wallet =
        walletRes.status === "fulfilled" &&
        walletRes.value &&
        typeof walletRes.value.balance === "number"
          ? walletRes.value
          : null;
      const account =
        accountRes.status === "fulfilled" ? accountRes.value.account : null;
      const txs =
        txRes.status === "fulfilled" && Array.isArray(txRes.value?.data)
          ? txRes.value.data
          : null;

      if (wallet) {
        hasValidWalletRef.current = true;
        setIsWalletFailed(false);
        if (walletContext?.setWallet) {
          walletContext.setWallet(wallet);
        }
      } else if (!hasValidWalletRef.current) {
        setIsWalletFailed(true);
      }

      if (txs) {
        hasValidTxRef.current = true;
        setIsTxFailed(false);
      } else if (!hasValidTxRef.current) {
        setIsTxFailed(true);
      }

      setData((prev) => {
        const updated = { ...prev };
        if (wallet) {
          updated.wallet = {
            balance: wallet.balance,
            currency: wallet.currency || "NGN",
            ledger_count:
              txRes.status === "fulfilled"
                ? txRes.value.meta.total
                : prev.wallet.ledger_count,
            updated_at: wallet.updated_at || new Date().toISOString(),
          };
          updated.walletFailed = false;
        }
        if (account && account.account_number?.trim()) {
          updated.account_details = {
            account_name: account.account_name,
            account_number: account.account_number,
            bank_name: account.bank_name,
            currency: "NGN",
            assigned_at: account.created_at,
          };
        }
        if (txs) {
          updated.transactions = txs.map((tx) => ({
            id: tx.id,
            wallet_id: wallet?.id ?? "",
            reference: tx.reference,
            type: tx.type as TransactionRecord["type"],
            direction: tx.direction as TransactionDirection,
            amount: tx.amount,
            currency: tx.currency || "NGN",
            balance_after: tx.balance_after,
            description: tx.description,
            created_at: tx.created_at,
            metadata: tx.metadata,
          }));
          updated.transactionsFailed = false;
        }
        return updated;
      });
    } catch {
      if (!hasValidWalletRef.current) {
        setIsWalletFailed(true);
      }
      if (!hasValidTxRef.current) {
        setIsTxFailed(true);
      }
    } finally {
      setIsWalletLoading(false);
      setIsTxLoading(false);
      if (isManualRetry) {
        setIsRetrying(false);
      }
    }
  }, [setData, walletContext]);

  React.useEffect(() => {
    void Promise.resolve().then(() => refreshWalletData());
  }, [refreshWalletData]);

  const allTxs = React.useMemo(
    () => data.transactions || [],
    [data.transactions]
  );
  const moneyInTxs = React.useMemo(
    () => allTxs.filter((t) => t.direction === "credit"),
    [allTxs]
  );
  const moneyOutTxs = React.useMemo(
    () => allTxs.filter((t) => t.direction === "debit"),
    [allTxs]
  );

  const filteredTxs = React.useMemo(() => {
    let list = allTxs;
    if (activeFilter === "in") list = moneyInTxs;
    if (activeFilter === "out") list = moneyOutTxs;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      list = list.filter(
        (t) =>
          t.description.toLowerCase().includes(query) ||
          t.reference.toLowerCase().includes(query) ||
          t.type.toLowerCase().includes(query)
      );
    }
    return list;
  }, [allTxs, moneyInTxs, moneyOutTxs, activeFilter, searchQuery]);

  const filterTabs = [
    { key: "all" as const, label: "All", count: allTxs.length },
    { key: "in" as const, label: "Money In", count: moneyInTxs.length },
    { key: "out" as const, label: "Money Out", count: moneyOutTxs.length },
  ];

  return (
    <div className={cn("space-y-6 sm:space-y-7", className)} data-testid="wallet-view">
      {/* 1. Standardised Subpage Header */}
      <SubpageHeader
        title="Wallet"
        description="Manage your balance, dedicated transfer account, and recent wallet activity."
        fallbackHref={ROUTES.OVERVIEW}
        backLabel="Back to Home"
      />

      {/* 2. Stand-alone Wallet Balance Card */}
      <div data-testid="wallet-main-balance-card">
        <WalletSummaryCard
          wallet={data.wallet}
          isLoading={isWalletLoading}
          isError={!isWalletLoading && isWalletFailed}
          onRetry={() => void refreshWalletData(true)}
          isRetrying={isRetrying}
          onTopUpClick={() => setIsFundModalOpen(true)}
        />
      </div>

      {/* 3. History / Recent Transactions Section (directly on page surface) */}
      <section className="space-y-4" data-testid="wallet-transactions-section">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-foreground text-base font-bold tracking-tight sm:text-lg">
            History
          </h2>
          <Link
            href={ROUTES.TRANSACTIONS}
            className="text-foreground hover:text-primary-text flex shrink-0 items-center gap-1 text-xs font-semibold transition-colors hover:underline sm:text-sm"
          >
            <span>View all</span>
            <ArrowRight
              className="size-4"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* Filter Tabs + Search Row */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Filter wallet transactions"
            className="border-border bg-muted/60 inline-flex items-center self-start rounded-lg border p-1"
          >
            {filterTabs.map((tab) => {
              const isActive = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`${tab.label} (${tab.count})`}
                  onClick={() => setActiveFilter(tab.key)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                    isActive
                      ? "bg-card text-foreground shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "inline-flex min-w-4 items-center justify-center rounded px-1 text-[10px] font-semibold tabular-nums",
                      isActive
                        ? "bg-butter text-charcoal dark:bg-primary/20 dark:text-primary"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
            <Input
              type="search"
              placeholder="Search transactions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-border bg-card placeholder:text-muted-foreground h-10 rounded-lg pl-9 text-xs sm:text-sm"
            />
          </div>
        </div>

        {/* Transaction Rows */}
        {isTxLoading ? (
          <div className="divide-border/70 divide-y" aria-busy="true">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="flex items-center justify-between py-3.5">
                <div className="flex items-center gap-3">
                  <div className="bg-muted size-10 animate-pulse rounded-lg" />
                  <div className="space-y-1.5">
                    <div className="bg-muted h-3.5 w-36 animate-pulse rounded" />
                    <div className="bg-muted h-3 w-24 animate-pulse rounded" />
                  </div>
                </div>
                <div className="bg-muted h-4 w-16 animate-pulse rounded" />
              </div>
            ))}
          </div>
        ) : isTxFailed ? (
          <div
            role="alert"
            data-testid="wallet-transactions-error"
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
              Your connection is slow or unavailable. Try again to fetch your wallet history.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refreshWalletData(true)}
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
          </div>
        ) : filteredTxs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="border-border bg-muted/50 text-muted-foreground flex size-11 items-center justify-center rounded-lg border">
              <FolderOpen
                className="size-5"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </div>
            <h3 className="text-foreground mt-3 text-sm font-semibold">
              No transactions recorded yet
            </h3>
            <p className="text-muted-foreground mt-1 max-w-sm text-xs leading-relaxed">
              When you fund your wallet or purchase digital services, records will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-border/70 divide-y">
            {filteredTxs.slice(0, 5).map((tx) => (
              <WalletTransactionRow
                key={tx.id}
                tx={tx}
                onSelect={() => setSelectedTx(tx)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Transaction Detail Modal */}
      <TransactionDetailModal
        transaction={selectedTx}
        open={Boolean(selectedTx)}
        onOpenChange={(open) => !open && setSelectedTx(null)}
      />

      {/* Fund Wallet Modal */}
      <FundWalletModal
        open={isFundModalOpen}
        onOpenChange={setIsFundModalOpen}
        accountDetails={data.account_details}
        onTransferCompleted={refreshWalletData}
        onAccountGenerated={(newAccount) => {
          setData((prev) => ({
            ...prev,
            account_details: {
              account_name: newAccount.account_name,
              account_number: newAccount.account_number,
              bank_name: newAccount.bank_name,
              currency: "NGN",
              assigned_at: newAccount.created_at,
            },
          }));
        }}
      />
    </div>
  );
}

function WalletTransactionRow({
  tx,
  onSelect,
}: {
  tx: WalletPageData["transactions"][number];
  onSelect: () => void;
}) {
  const isCredit = tx.direction === "credit";
  const formattedAmount = formatCurrency(tx.amount, tx.currency);
  const { ripples, triggerRipple } = useRipple(420);

  return (
    <button
      type="button"
      onClick={onSelect}
      onPointerDown={(e) => triggerRipple(e)}
      className="hover:bg-muted/40 focus-visible:ring-ring relative flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-lg px-1.5 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
    >
      <RippleSpans
        ripples={ripples}
        className="korak-nav-ripple bg-charcoal/10 dark:bg-primary/20 pointer-events-none absolute z-0 rounded-full"
      />
      <div className="relative z-10 flex min-w-0 items-center gap-3">
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg",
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
          <p className="text-muted-foreground mt-0.5 truncate text-[11px]">
            {formatDate(tx.created_at)}
          </p>
        </div>
      </div>

      <div className="relative z-10 shrink-0 pl-3 text-right">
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
