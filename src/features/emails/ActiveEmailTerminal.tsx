"use client";

import * as React from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  RefreshCw,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { showToast } from "@/components/ui/sonner";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { ServiceBrandIcon } from "@/features/virtual-numbers/CatalogIcons";
import {
  cancelEmailActivation,
  getEmailActivation,
  getEmailErrorDetails,
  reorderEmailActivation,
  type EmailActivation,
} from "./api";

export interface ActiveEmailTerminalProps {
  activations: EmailActivation[];
  onActivationUpdated: (updated: EmailActivation) => void;
  onActivationAdded?: (created: EmailActivation) => void;
  onNewOrder?: () => void;
  onWalletMutated?: () => void;
  className?: string;
}

const POLL_INTERVAL_MS = 4500;

function getStatusBadgeVariant(
  status: EmailActivation["status"]
): "default" | "secondary" | "destructive" | "outline" | "success" | "warning" {
  switch (status) {
    case "completed":
      return "success";
    case "waiting_email":
      return "warning";
    case "cancelled":
    case "failed":
      return "destructive";
    default:
      return "secondary";
  }
}

export function ActiveEmailTerminal({
  activations,
  onActivationUpdated,
  onActivationAdded,
  onNewOrder,
  onWalletMutated,
  className,
}: ActiveEmailTerminalProps) {
  const [selectedRef, setSelectedRef] = React.useState<string>(
    activations[0]?.reference ?? ""
  );
  const [copiedField, setCopiedField] = React.useState<"email" | "code" | null>(
    null
  );
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [isReordering, setIsReordering] = React.useState(false);
  const [isCancelling, setIsCancelling] = React.useState(false);
  const [showCancelDialog, setShowCancelDialog] = React.useState(false);
  const [actionError, setActionError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (
      activations.length > 0 &&
      !activations.some((a) => a.reference === selectedRef)
    ) {
      setSelectedRef(activations[0].reference);
    }
  }, [activations, selectedRef]);

  const active =
    activations.find((a) => a.reference === selectedRef) ?? activations[0];

  // Poll every 4.5s while any activation in the current view is open
  React.useEffect(() => {
    if (!active || !active.is_open) return;

    let cancelled = false;
    const timer = setInterval(async () => {
      try {
        const fresh = await getEmailActivation(active.reference);
        if (!cancelled) {
          onActivationUpdated(fresh);
          if (!fresh.is_open && fresh.verification_code) {
            showToast.success(
              "Code Received",
              `Verification code arrived for ${fresh.email_address}.`
            );
          }
        }
      } catch {
        // Silent poll retry
      }
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [active, onActivationUpdated]);

  if (!active) return null;

  const handleCopy = async (value: string, field: "email" | "code") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      showToast.success(
        field === "email" ? "Email Copied" : "Code Copied",
        field === "email"
          ? "Email address copied to your clipboard."
          : "Verification code copied to your clipboard."
      );
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      showToast.error(
        "Copy Failed",
        "Unable to copy to clipboard. Please copy manually."
      );
    }
  };

  const handleRefreshNow = async () => {
    setIsRefreshing(true);
    setActionError(null);
    try {
      const fresh = await getEmailActivation(active.reference);
      onActivationUpdated(fresh);
    } catch (err) {
      setActionError(
        getEmailErrorDetails(err, "Unable to refresh email status.").message
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleReorder = async () => {
    setIsReordering(true);
    setActionError(null);
    try {
      const reordered = await reorderEmailActivation(active.reference);
      showToast.success(
        "Email Reordered",
        "A new disposable email activation has been allocated."
      );
      onActivationAdded?.(reordered);
      setSelectedRef(reordered.reference);
      onWalletMutated?.();
    } catch (err) {
      const details = getEmailErrorDetails(
        err,
        "Unable to reorder email activation."
      );
      setActionError(details.message);
      showToast.error(details.message);
    } finally {
      setIsReordering(false);
    }
  };

  const handleConfirmCancel = async () => {
    setIsCancelling(true);
    setActionError(null);
    try {
      const cancelled = await cancelEmailActivation(active.reference);
      onActivationUpdated(cancelled);
      setShowCancelDialog(false);
      showToast.success(
        "Cancelled & Refunded",
        "Email activation cancelled and your wallet has been refunded."
      );
      onWalletMutated?.();
    } catch (err) {
      const details = getEmailErrorDetails(
        err,
        "Unable to cancel email activation."
      );
      setActionError(details.message);
      showToast.error(details.message);
    } finally {
      setIsCancelling(false);
    }
  };

  const isWaiting = active.status === "waiting_email" && active.is_open;

  return (
    <div
      className={cn(
        "rounded-[20px] border border-border/80 bg-card/90 p-5 sm:p-6 shadow-xs backdrop-blur-md space-y-5",
        className
      )}
      data-testid="active-email-terminal"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ServiceBrandIcon
            code=""
            name={active.site}
            className="size-10 rounded-[12px] shrink-0"
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-foreground sm:text-base">
                {active.site}
              </h2>
              <Badge variant={getStatusBadgeVariant(active.status)}>
                {active.status_label}
              </Badge>
            </div>
            <p className="font-mono text-[11px] text-muted-foreground">
              {active.reference} · {formatCurrency(active.amount_kobo, "NGN")}
            </p>
          </div>
        </div>

        {onNewOrder && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onNewOrder}
            className="rounded-full text-xs"
          >
            New Email
          </Button>
        )}
      </div>

      {/* Batch Switcher */}
      {activations.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {activations.map((item, index) => {
            const selected = item.reference === active.reference;
            return (
              <button
                key={item.reference}
                type="button"
                onClick={() => setSelectedRef(item.reference)}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background/70 text-muted-foreground hover:text-foreground"
                )}
              >
                Email #{index + 1}
              </button>
            );
          })}
        </div>
      )}

      {/* Allocated Email Address Box */}
      <div className="rounded-[14px] border border-border bg-background/80 p-4 space-y-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Disposable Email Address
        </span>
        <div className="flex items-center justify-between gap-2">
          <p
            className="font-mono text-sm sm:text-base font-bold text-foreground break-all"
            data-testid="allocated-email-address"
          >
            {active.email_address}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleCopy(active.email_address, "email")}
            aria-label="Copy email address"
            className="shrink-0 rounded-[10px] gap-1.5"
          >
            {copiedField === "email" ? (
              <Check className="size-3.5 text-emerald-600" />
            ) : (
              <Copy className="size-3.5" />
            )}
            <span>{copiedField === "email" ? "Copied" : "Copy"}</span>
          </Button>
        </div>
      </div>

      {/* Verification Code / Inbox Status */}
      {active.verification_code || active.email_message ? (
        <div
          className="rounded-[14px] border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-3"
          data-testid="email-otp-received"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="size-4 shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider">
                Verification Received
              </span>
            </div>
            {active.verification_code && (
              <Button
                type="button"
                size="sm"
                onClick={() => handleCopy(active.verification_code!, "code")}
                className="h-8 rounded-[10px] px-3 text-xs gap-1.5"
              >
                {copiedField === "code" ? (
                  <Check className="size-3.5" />
                ) : (
                  <Copy className="size-3.5" />
                )}
                <span>
                  {copiedField === "code" ? "Copied" : "Copy Code"}
                </span>
              </Button>
            )}
          </div>

          {active.verification_code && (
            <p
              className="font-mono text-2xl font-extrabold tracking-widest text-foreground"
              data-testid="email-verification-code"
            >
              {active.verification_code}
            </p>
          )}

          {active.email_message && (
            <p className="rounded-[10px] border border-border/70 bg-card/80 p-3 text-xs leading-relaxed text-muted-foreground">
              {active.email_message}
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-[14px] border border-dashed border-border bg-muted/30 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {isWaiting ? (
              <Loader2 className="size-4 animate-spin text-primary shrink-0" />
            ) : (
              <Mail className="size-4 text-muted-foreground shrink-0" />
            )}
            <div>
              <p className="text-xs font-semibold text-foreground">
                {isWaiting
                  ? "Waiting for verification email..."
                  : "No verification code received"}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {isWaiting
                  ? "Auto-checking inbox every 4–5 seconds."
                  : `Status: ${active.status_label}`}
              </p>
            </div>
          </div>

          {isWaiting && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isRefreshing}
              onClick={handleRefreshNow}
              className="rounded-[10px] text-xs gap-1.5 shrink-0"
            >
              <RefreshCw
                className={cn("size-3.5", isRefreshing && "animate-spin")}
              />
              <span>Check</span>
            </Button>
          )}
        </div>
      )}

      {actionError && (
        <p className="rounded-[10px] border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {actionError}
        </p>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        {isWaiting && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowCancelDialog(true)}
            disabled={isCancelling}
            className="flex-1 rounded-[12px] text-destructive hover:bg-destructive/10 hover:text-destructive gap-1.5"
          >
            <XCircle className="size-4" />
            <span>Cancel & Refund</span>
          </Button>
        )}

        <Button
          type="button"
          variant="outline"
          onClick={handleReorder}
          disabled={isReordering}
          className="flex-1 rounded-[12px] gap-1.5"
        >
          {isReordering ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <RotateCcw className="size-4" />
          )}
          <span>Reorder Email</span>
        </Button>
      </div>

      {/* Cancel & Refund Confirmation Dialog */}
      <ConfirmDialog
        open={showCancelDialog}
        onOpenChange={setShowCancelDialog}
        title="Cancel & refund disposable email?"
        description="Are you sure you want to cancel this unused email activation? Your NGN wallet will be refunded automatically."
        confirmText="Cancel & Refund"
        variant="destructive"
        isLoading={isCancelling}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}
