"use client";

import * as React from "react";
import Link from "next/link";
import { Check, Copy, Printer, ReceiptText, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { TransactionRecord } from "./api";
import { TRANSACTION_TYPE_LABELS } from "./TransactionDetailCard";

export interface TransactionDetailModalProps {
  transaction: TransactionRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onViewReceipt?: (transaction: TransactionRecord) => void;
}

/**
 * TransactionDetailModal (F15.2).
 * Structured bottom-sheet (mobile) / centred dialog (desktop) displaying
 * relevant ledger details using KORAK Design System v1.0 tokens.
 */
export function TransactionDetailModal({
  transaction,
  open,
  onOpenChange,
  onViewReceipt,
}: TransactionDetailModalProps) {
  const [copied, setCopied] = React.useState(false);

  if (!transaction) return null;

  const isCredit = transaction.direction === "credit";
  const typeLabel =
    TRANSACTION_TYPE_LABELS[transaction.type] ??
    transaction.type.replace(/_/g, " ");
  const status = transaction.status ?? "successful";

  const statusBadgeClass =
    status === "successful"
      ? "bg-success-surface text-success border-success-border"
      : status === "pending"
        ? "bg-warning-surface text-warning border-warning-border"
        : "bg-destructive-surface text-destructive border-destructive-border";

  const handleCopy = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(transaction.reference);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Ignore clipboard write failure
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        data-testid="transaction-detail-modal"
      >
        {/* Header */}
        <DialogHeader className="space-y-0 text-left">
          <div className="flex items-center gap-2.5 pr-8">
            <div className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex size-9 shrink-0 items-center justify-center rounded-xl">
              <ReceiptText
                className="size-4.5"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </div>
            <div>
              <DialogTitle className="text-foreground text-base font-bold tracking-tight">
                Transaction Record
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-xs">
                Immutable append-only ledger entry
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Amount & Status Highlight */}
        <div className="border-border bg-muted/45 space-y-1.5 rounded-xl border p-4 text-center">
          <span className="text-muted-foreground block text-[10px] font-semibold tracking-wider uppercase">
            {typeLabel}
          </span>
          <div
            className={cn(
              "font-mono text-2xl font-bold tracking-tight tabular-nums sm:text-3xl",
              isCredit ? "text-success" : "text-foreground"
            )}
          >
            {isCredit ? "+" : "-"}
            {formatCurrency(transaction.amount, transaction.currency)}
          </div>
          <div className="pt-0.5">
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
                statusBadgeClass
              )}
            >
              {status}
            </span>
          </div>
        </div>

        {/* Key-Value Details */}
        <dl className="divide-border/70 min-w-0 divide-y text-xs">
          <div className="flex items-start justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground shrink-0 pt-0.5">
              Reference ID
            </dt>
            <dd className="flex min-w-0 flex-1 items-start justify-end gap-1.5">
              <span className="text-foreground text-right font-mono font-semibold break-all">
                {transaction.reference}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy transaction reference"
                className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors"
              >
                {copied ? (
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

          <div className="flex items-start justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground shrink-0">Timestamp</dt>
            <dd className="text-foreground text-right font-medium break-words">
              {formatDate(transaction.created_at)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground shrink-0">Balance After</dt>
            <dd className="text-foreground font-mono font-semibold tabular-nums">
              {formatCurrency(transaction.balance_after, transaction.currency)}
            </dd>
          </div>

          {transaction.originating_reference && (
            <div className="flex items-start justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground shrink-0">Order Ref</dt>
              <dd className="text-foreground min-w-0 text-right font-mono font-medium break-all">
                {transaction.originating_reference}
              </dd>
            </div>
          )}
        </dl>

        {/* Description */}
        <div className="min-w-0 space-y-1">
          <span className="text-muted-foreground block text-[11px] font-medium">
            Description
          </span>
          <div className="border-border bg-muted/35 text-foreground rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed break-words">
            {transaction.description}
          </div>
        </div>

        {/* Quiet audit indicator */}
        <p className="text-muted-foreground flex items-center justify-center gap-1.5 text-[11px]">
          <ShieldCheck
            className="text-success size-3.5 shrink-0"
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
          <span>Verified on Korak ledger</span>
        </p>

        {/* Footer Actions */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          {onViewReceipt ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onOpenChange(false);
                onViewReceipt(transaction);
              }}
              className="h-10 gap-1.5 rounded-lg text-xs font-semibold"
            >
              <Printer
                className="size-3.5"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span>Print Receipt</span>
            </Button>
          ) : (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-10 gap-1.5 rounded-lg text-xs font-semibold"
            >
              <Link href={`${ROUTES.TRANSACTIONS}/${transaction.id}`}>
                <Printer
                  className="size-3.5"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>View Receipt</span>
              </Link>
            </Button>
          )}

          <Button
            type="button"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="h-10 rounded-lg text-xs font-semibold"
          >
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
