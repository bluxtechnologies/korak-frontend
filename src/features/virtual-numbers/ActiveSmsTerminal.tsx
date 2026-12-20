"use client";

import * as React from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { showToast } from "@/components/ui/sonner";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { useOptionalWallet } from "@/features/wallet/context";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";
import {
  cancelSmsActivation,
  finishSmsActivation,
  getEarlyCancelRetrySeconds,
  getServiceUnavailableMessage,
  getSmsActivation,
  isServiceUnavailableError,
  resendSmsActivation,
  type SmsActivation,
} from "./api";

const POLL_INTERVAL_MS = 4500;

export interface ActiveSmsTerminalProps {
  activation: SmsActivation;
  onActivationChange?: (updated: SmsActivation) => void;
  onServiceUnavailable?: (message: string) => void;
  onBuyAnother?: () => void;
  className?: string;
}

function getStatusBadgeVariant(
  status: SmsActivation["status"]
): "default" | "success" | "destructive" | "secondary" | "outline" {
  switch (status) {
    case "completed":
      return "success";
    case "cancelled":
    case "failed":
      return "destructive";
    case "expired":
      return "secondary";
    case "waiting_sms":
    default:
      return "outline";
  }
}

/**
 * Live Active Number & OTP Polling Console.
 * - Polls GET /api/v1/sms/activations/{reference} every 4.5s while status === "waiting_sms".
 * - Supports Copy Number, Copy OTP, Resend SMS, Done / Finish, and Cancel (with no-refund confirmation).
 * - Never exposes a "Replace Number" action per Backend Handoff.
 */
export function ActiveSmsTerminal({
  activation: initialActivation,
  onActivationChange,
  onServiceUnavailable,
  onBuyAnother,
  className,
}: ActiveSmsTerminalProps) {
  const [activation, setActivation] = React.useState<SmsActivation>(initialActivation);
  const [now, setNow] = React.useState<number>(() => Date.now());
  const [copiedPhone, setCopiedPhone] = React.useState(false);
  const [copiedOtp, setCopiedOtp] = React.useState(false);
  const [isResending, setIsResending] = React.useState(false);
  const [isFinishing, setIsFinishing] = React.useState(false);
  const [isCancelling, setIsCancelling] = React.useState(false);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = React.useState(false);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const walletContext = useOptionalWallet();

  // Sync if parent switches to a different activation reference
  React.useEffect(() => {
    setActivation(initialActivation);
    setActionError(null);
  }, [initialActivation]);

  const updateActivation = React.useCallback(
    (next: SmsActivation) => {
      setActivation(next);
      onActivationChange?.(next);
    },
    [onActivationChange]
  );

  // Countdown tick while waiting_sms
  const expiresAtMs = activation.expires_at
    ? new Date(activation.expires_at).getTime()
    : null;
  const createdAtMs = new Date(activation.created_at).getTime();
  const totalDurationSec =
    expiresAtMs && Number.isFinite(createdAtMs)
      ? Math.max(60, Math.round((expiresAtMs - createdAtMs) / 1000))
      : 900;
  const secondsRemaining =
    expiresAtMs !== null && Number.isFinite(expiresAtMs)
      ? Math.max(0, Math.floor((expiresAtMs - now) / 1000))
      : null;

  React.useEffect(() => {
    if (activation.status !== "waiting_sms" || expiresAtMs === null) return;

    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, [activation.status, expiresAtMs]);

  // 4.5s live OTP polling while status === "waiting_sms"
  React.useEffect(() => {
    if (activation.status !== "waiting_sms") return;

    let cancelled = false;
    const poll = async () => {
      try {
        const updated = await getSmsActivation(activation.reference);
        if (cancelled) return;
        updateActivation(updated);
        if (updated.sms_code && updated.status !== "waiting_sms") {
          showToast.success(
            "Verification Code Received",
            `Your ${updated.service_name} code is ${updated.sms_code}.`
          );
        }
      } catch {
        // Non-blocking: continue polling on transient errors
      }
    };

    const interval = setInterval(() => {
      void poll();
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [activation.reference, activation.status, updateActivation]);

  const timeFormatted =
    secondsRemaining !== null
      ? `${String(Math.floor(secondsRemaining / 60)).padStart(2, "0")}:${String(
          secondsRemaining % 60
        ).padStart(2, "0")}`
      : "--:--";

  const progressPercent =
    secondsRemaining !== null
      ? Math.max(0, Math.min(100, (secondsRemaining / totalDurationSec) * 100))
      : 0;

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(activation.phone_number);
      setCopiedPhone(true);
      showToast.success("Phone Number Copied", activation.phone_number);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      showToast.error("Copy Failed", "Could not copy the phone number.");
    }
  };

  const handleCopyOtp = async () => {
    if (!activation.sms_code) return;
    try {
      await navigator.clipboard.writeText(activation.sms_code);
      setCopiedOtp(true);
      showToast.success("OTP Copied", activation.sms_code);
      setTimeout(() => setCopiedOtp(false), 2000);
    } catch {
      showToast.error("Copy Failed", "Could not copy the verification code.");
    }
  };

  const handleResend = async () => {
    if (isResending) return;
    setIsResending(true);
    setActionError(null);
    try {
      const updated = await resendSmsActivation(activation.reference);
      updateActivation(updated);
      showToast.success(
        "SMS Requested",
        "Requested another SMS for this virtual number."
      );
    } catch (err) {
      if (isServiceUnavailableError(err)) {
        onServiceUnavailable?.(
          getServiceUnavailableMessage(
            err,
            "Virtual Numbers is temporarily unavailable."
          )
        );
        return;
      }
      const msg = getSafeErrorMessage(
        err,
        "Could not request another SMS right now."
      );
      setActionError(msg);
      showToast.error("Resend Failed", msg);
    } finally {
      setIsResending(false);
    }
  };

  const handleFinish = async () => {
    if (isFinishing) return;
    setIsFinishing(true);
    setActionError(null);
    try {
      const updated = await finishSmsActivation(activation.reference);
      updateActivation(updated);
      showToast.success(
        "Activation Finished",
        `${activation.service_name} activation marked as completed.`
      );
    } catch (err) {
      const msg = getSafeErrorMessage(
        err,
        "Could not mark this activation as finished."
      );
      setActionError(msg);
      showToast.error("Action Failed", msg);
    } finally {
      setIsFinishing(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (isCancelling) return;
    setIsCancelling(true);
    setActionError(null);
    try {
      const updated = await cancelSmsActivation(activation.reference);
      updateActivation(updated);
      walletContext?.refreshWallet().catch(() => {
        // Non-blocking refresh of refunded wallet balance
      });
      showToast.success(
        "Cancelled & Refunded",
        `Number cancelled. ${updated.amount_formatted} has been refunded to your wallet.`
      );
    } catch (err) {
      const retrySeconds = getEarlyCancelRetrySeconds(err);
      const baseMsg = getSafeErrorMessage(
        err,
        "Could not cancel this activation."
      );
      const fullMsg =
        retrySeconds !== null && !baseMsg.includes(String(retrySeconds))
          ? `${baseMsg} Try again in ${retrySeconds} seconds.`
          : baseMsg;

      setActionError(fullMsg);
      showToast.error("Cancellation Failed", fullMsg);
    } finally {
      setIsCancelling(false);
    }
  };

  const isWaiting = activation.status === "waiting_sms";

  return (
    <Card
      className={cn("border-border bg-card rounded-[10px] border shadow-none", className)}
      data-testid="active-sms-terminal"
    >
      <CardHeader className="border-border border-b pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-foreground text-base font-bold">
                {activation.service_name} Activation
              </CardTitle>
              <Badge variant="outline" className="rounded-[10px] font-mono text-[11px]">
                {activation.reference}
              </Badge>
            </div>
            <CardDescription className="text-muted-foreground text-xs">
              {activation.country_name}
              {activation.operator ? ` · Operator: ${activation.operator}` : ""}
              {` · ${activation.amount_formatted}`}
            </CardDescription>
          </div>

          <Badge
            variant={getStatusBadgeVariant(activation.status)}
            className="rounded-[10px] px-2.5 py-1 text-xs font-semibold"
            data-testid="activation-status-badge"
          >
            {activation.status_label}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 p-5 sm:p-6">
        {/* Inline Action Error (e.g. 422 early_cancel_denied) */}
        {actionError && (
          <div
            role="alert"
            data-testid="activation-action-error"
            className="border-destructive/30 bg-destructive-surface text-destructive flex items-start gap-2.5 rounded-[10px] border p-3 text-xs leading-relaxed"
          >
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
            <span>{actionError}</span>
          </div>
        )}

        {/* Phone Number Display */}
        <div className="border-border bg-muted/40 rounded-[10px] border p-4 text-center sm:p-5">
          <p className="text-muted-foreground text-xs font-medium">
            Virtual Phone Number
          </p>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <span
              className="text-foreground font-mono text-2xl font-bold tracking-wider sm:text-3xl"
              data-testid="activation-phone-number"
            >
              {activation.phone_number}
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleCopyPhone()}
              aria-label="Copy phone number"
              className="border-border bg-card h-9 gap-1.5 rounded-[10px] px-3 text-xs font-semibold"
            >
              {copiedPhone ? (
                <>
                  <Check className="size-3.5 text-emerald-600" aria-hidden="true" />
                  <span className="text-emerald-600">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="text-muted-foreground size-3.5" aria-hidden="true" />
                  <span>Copy Number</span>
                </>
              )}
            </Button>
          </div>

          <p className="text-muted-foreground mt-2 text-xs">
            Enter this number in {activation.service_name} when prompted for verification.
          </p>
        </div>

        {/* Received OTP Box */}
        {activation.sms_code && (
          <div
            className="border-success-border bg-success-surface rounded-[10px] border p-5 text-center"
            data-testid="received-otp-box"
          >
            <div className="text-success flex items-center justify-center gap-1.5 text-xs font-semibold">
              <CheckCircle2
                className="size-4"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span>SMS Verification Code Received</span>
            </div>

            <div className="my-3 flex flex-wrap items-center justify-center gap-3">
              <span
                className="text-foreground font-mono text-3xl font-extrabold tracking-widest sm:text-4xl"
                data-testid="received-otp-code"
              >
                {activation.sms_code}
              </span>

              <Button
                type="button"
                size="sm"
                onClick={() => void handleCopyOtp()}
                className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 gap-1.5 rounded-[10px] px-4 text-xs font-semibold"
              >
                {copiedOtp ? (
                  <>
                    <Check className="size-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" aria-hidden="true" />
                    <span>Copy OTP</span>
                  </>
                )}
              </Button>
            </div>

            {activation.sms_text && (
              <div className="border-border bg-card mx-auto mt-3 max-w-lg rounded-[10px] border p-3 text-left">
                <p className="text-muted-foreground text-[10px] font-semibold uppercase tracking-wider">
                  Full SMS Message
                </p>
                <p className="text-foreground mt-1 font-mono text-xs leading-relaxed">
                  {activation.sms_text}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Waiting Status & Countdown Timer */}
        {isWaiting && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Loader2
                  className="text-primary size-3.5 animate-spin"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>Listening for incoming SMS (checking every 4.5s)...</span>
              </span>
              {secondsRemaining !== null && (
                <span
                  className="text-foreground flex items-center gap-1 font-mono text-sm font-bold"
                  data-testid="activation-countdown"
                >
                  <Clock className="text-muted-foreground size-3.5" aria-hidden="true" />
                  <span>{timeFormatted}</span>
                </span>
              )}
            </div>

            {secondsRemaining !== null && (
              <div
                role="progressbar"
                aria-valuenow={Math.round(progressPercent)}
                aria-valuemin={0}
                aria-valuemax={100}
                className="bg-muted h-2 w-full overflow-hidden rounded-[10px]"
              >
                <div
                  className="bg-primary h-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            )}
          </div>
        )}

        {/* Terminal Actions */}
        <div className="border-border flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {isWaiting && activation.can_resend_sms && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleResend()}
                disabled={isResending || isFinishing || isCancelling}
                className="border-border bg-card h-9 gap-1.5 rounded-[10px] text-xs font-medium"
              >
                {isResending ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <RotateCcw className="size-3.5" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
                )}
                <span>Resend SMS</span>
              </Button>
            )}

            {isWaiting && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleFinish()}
                disabled={isFinishing || isResending || isCancelling}
                className="border-border bg-card h-9 gap-1.5 rounded-[10px] text-xs font-medium"
              >
                {isFinishing ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="size-3.5" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
                )}
                <span>Done / Finish</span>
              </Button>
            )}

            {isWaiting && !activation.sms_code && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCancelDialogOpen(true)}
                disabled={isCancelling || isResending || isFinishing}
                className="border-destructive/30 text-destructive hover:bg-destructive-surface hover:text-destructive h-9 gap-1.5 rounded-[10px] text-xs font-medium"
              >
                <XCircle className="size-3.5" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
                <span>Cancel</span>
              </Button>
            )}
          </div>

          {!isWaiting && onBuyAnother && (
            <Button
              type="button"
              size="sm"
              onClick={onBuyAnother}
              className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 gap-1.5 rounded-[10px] px-4 text-xs font-semibold"
            >
              <MessageSquare className="size-3.5" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
              <span>Buy Another Number</span>
            </Button>
          )}
        </div>
      </CardContent>

      {/* Automatic Refund Cancellation Confirmation Dialog */}
      <ConfirmDialog
        open={isCancelDialogOpen}
        onOpenChange={setIsCancelDialogOpen}
        title="Cancel Virtual Number?"
        description="Cancel this virtual number? Since no SMS code has been received yet, your wallet will be refunded automatically."
        confirmText="Cancel & Refund"
        cancelText="Keep Waiting"
        variant="destructive"
        isLoading={isCancelling}
        onConfirm={handleConfirmCancel}
      />
    </Card>
  );
}
