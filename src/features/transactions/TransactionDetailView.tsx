"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  HelpCircle,
  Printer,
  ReceiptText,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { showToast } from "@/components/ui/sonner";
import { EmptyState } from "@/components/shared/EmptyState";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { TiltCard3D } from "@/components/landing/MotionEffects";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import {
  getCachedTransaction,
  getTransactionById,
  type TransactionRecord,
} from "./api";
import { TRANSACTION_TYPE_LABELS } from "./TransactionDetailCard";
import { TransactionReceiptModal } from "./TransactionReceiptModal";

export interface TransactionDetailViewProps {
  transactionId: string;
  initialTransaction?: TransactionRecord | null;
  className?: string;
}

/**
 * TransactionDetailView (F15.2).
 * Clean, classic, app-like dedicated transaction details screen rendered at `/transactions/[id]`.
 * Uses session cache for instant transition from Overview / Transactions, with client-side
 * authenticated lookup on direct load or refresh.
 */
export function TransactionDetailView({
  transactionId,
  initialTransaction,
  className,
}: TransactionDetailViewProps) {
  const cachedOnInit = React.useMemo(
    () =>
      initialTransaction !== undefined
        ? initialTransaction
        : getCachedTransaction(transactionId),
    [initialTransaction, transactionId]
  );

  const [transaction, setTransaction] =
    React.useState<TransactionRecord | null>(cachedOnInit);
  const [isLoading, setIsLoading] = React.useState(cachedOnInit === null);
  const [error, setError] = React.useState<string | null>(null);
  const [notFoundState, setNotFoundState] = React.useState(false);
  const [copiedRef, setCopiedRef] = React.useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = React.useState(false);

  const loadTransaction = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setNotFoundState(false);
    try {
      const record = await getTransactionById(transactionId);
      setTransaction(record);
    } catch (err: unknown) {
      const message = getSafeErrorMessage(
        err,
        "We could not load this transaction right now."
      );
      if (err instanceof Error && /not found|404/i.test(err.message || "")) {
        setTransaction(null);
        setNotFoundState(true);
      } else {
        setError(message);
      }
    } finally {
      setIsLoading(false);
    }
  }, [transactionId]);

  React.useEffect(() => {
    if (initialTransaction !== undefined) return;
    if (cachedOnInit) return;
    void Promise.resolve().then(() => loadTransaction());
  }, [initialTransaction, cachedOnInit, loadTransaction]);

  const handleCopyReference = async () => {
    if (!transaction) return;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(transaction.reference);
        setCopiedRef(true);
        showToast.success("Copied", "Transaction reference copied to clipboard.");
        setTimeout(() => setCopiedRef(false), 2000);
      }
    } catch {
      showToast.error("Copy Failed", "Unable to copy transaction reference.");
    }
  };

  const isCredit = transaction?.direction === "credit";
  const status = transaction?.status ?? "successful";
  const typeLabel = transaction
    ? TRANSACTION_TYPE_LABELS[transaction.type] ??
      transaction.type.replace(/_/g, " ")
    : "";

  const statusPillClass =
    status === "successful"
      ? "bg-success-surface text-success"
      : status === "pending"
        ? "bg-warning-surface text-warning"
        : "bg-destructive-surface text-destructive";

  return (
    <div
      className={cn("mx-auto max-w-xl space-y-6", className)}
      data-testid="transaction-detail-view"
    >
      <SubpageHeader
        title="Transaction Details"
        fallbackHref={ROUTES.TRANSACTIONS}
        backLabel="Back to Transactions"
      />

      {isLoading ? (
        <div className="space-y-6" aria-busy="true">
          <Skeleton className="h-44 w-full rounded-2xl" />
          <div className="divide-border/60 divide-y">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex justify-between py-3.5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3.5 w-36" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
      ) : error ? (
        <Alert
          variant="destructive"
          className="flex flex-wrap items-center justify-between gap-3"
          data-testid="transaction-detail-error"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm">{error}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadTransaction()}
          >
            Try again
          </Button>
        </Alert>
      ) : notFoundState || !transaction ? (
        <EmptyState
          icon={ReceiptText}
          title="Transaction not found"
          description="We could not find a ledger record matching this transaction reference."
          action={
            <Button asChild size="sm" variant="outline">
              <Link href={ROUTES.TRANSACTIONS}>Back to Transactions</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* 1. Light-First Frosted Glass Transaction Summary Card */}
          <TiltCard3D
            enableRipple={false}
            className="relative overflow-hidden rounded-[22px] border border-border/80 bg-card/90 p-5 text-foreground shadow-[0_8px_24px_rgba(0,0,0,0.04)] backdrop-blur-xl sm:p-6 dark:shadow-[0_8px_24px_rgba(0,0,0,0.28)]"
          >
            <section className="relative">
              {/* Luminous top hairline */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-5 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent sm:-top-6"
              />
              {/* Subtle ambient gold glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-14 -right-12 size-44 rounded-full bg-primary/15 blur-2xl dark:bg-primary/12"
              />

              <div className="relative z-10 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold">
                    {isCredit ? (
                      <ArrowDownLeft
                        className="size-3.5"
                        strokeWidth={NAV_ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    ) : (
                      <ArrowUpRight
                        className="size-3.5"
                        strokeWidth={NAV_ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    )}
                    <span>{typeLabel}</span>
                  </span>

                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize",
                      statusPillClass
                    )}
                  >
                    {status}
                  </span>
                </div>

                <div className="space-y-1">
                  <p
                    className={cn(
                      "font-mono text-3xl font-extrabold tracking-tight tabular-nums",
                      isCredit
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-foreground"
                    )}
                  >
                    {isCredit ? "+" : "-"}
                    {formatCurrency(transaction.amount, transaction.currency)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(transaction.created_at)}
                  </p>
                </div>
              </div>
            </section>
          </TiltCard3D>

          {/* 2. Clean Key-Value Ledger Breakdown */}
          <dl className="border-border/70 divide-border/70 min-w-0 divide-y border-y text-sm">
            <div className="flex items-start justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground shrink-0 pt-0.5">
                Reference ID
              </dt>
              <dd className="flex min-w-0 flex-1 items-start justify-end gap-1.5">
                <span className="text-foreground text-right font-mono text-xs font-semibold break-all sm:text-sm">
                  {transaction.reference}
                </span>
                <button
                  type="button"
                  onClick={handleCopyReference}
                  aria-label="Copy transaction reference"
                  className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors"
                >
                  {copiedRef ? (
                    <Check className="text-success size-3.5" />
                  ) : (
                    <Copy
                      className="size-3.5"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                    />
                  )}
                </button>
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground shrink-0">Type</dt>
              <dd className="text-foreground text-right font-semibold">
                {typeLabel}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground shrink-0">Direction</dt>
              <dd className="text-foreground text-right font-semibold capitalize">
                {isCredit ? "Credit (Money In)" : "Debit (Money Out)"}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground shrink-0">Balance After</dt>
              <dd className="text-foreground font-mono font-semibold tabular-nums">
                {formatCurrency(transaction.balance_after, transaction.currency)}
              </dd>
            </div>

            {transaction.originating_reference && (
              <div className="flex items-start justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground shrink-0">Order Ref</dt>
                <dd className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
                  <span className="text-foreground text-right font-mono text-xs font-semibold break-all sm:text-sm">
                    {transaction.originating_reference}
                  </span>
                  {transaction.originating_order_id && (
                    <Link
                      href={`${ROUTES.ORDERS}?search=${encodeURIComponent(transaction.originating_reference)}`}
                      aria-label="View related order"
                      className="text-primary-text inline-flex shrink-0 items-center"
                    >
                      <ExternalLink
                        className="size-3.5"
                        strokeWidth={NAV_ICON_STROKE_WIDTH}
                      />
                    </Link>
                  )}
                </dd>
              </div>
            )}

            <div className="flex items-start justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground shrink-0">Description</dt>
              <dd className="text-foreground min-w-0 flex-1 text-right font-medium break-words">
                {transaction.description}
              </dd>
            </div>
          </dl>

          {/* 3. Actions */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <Button
              asChild
              variant="outline"
              className="h-12 gap-2 rounded-xl text-sm font-semibold"
            >
              <Link href={ROUTES.SUPPORT}>
                <HelpCircle
                  className="size-4"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>Need Help</span>
              </Link>
            </Button>

            <Button
              type="button"
              onClick={() => setIsReceiptOpen(true)}
              className="h-12 gap-2 rounded-xl text-sm font-semibold"
            >
              <Printer
                className="size-4"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span>Print Receipt</span>
            </Button>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      <TransactionReceiptModal
        transaction={transaction}
        open={isReceiptOpen}
        onOpenChange={setIsReceiptOpen}
      />
    </div>
  );
}
