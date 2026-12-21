"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { showToast } from "@/components/ui/sonner";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { ApiClientError } from "@/lib/api/client";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { formatCurrency } from "@/lib/formatters";
import { parseServiceUnavailableError } from "@/features/services";
import {
  formatVpnBrand,
  generateVpnIdempotencyKey,
  purchaseVpn,
  type VpnOrder,
  type VpnPlan,
} from "./api";

export interface VpnPurchaseModalProps {
  plan: VpnPlan | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  walletBalanceKobo: number | null;
  accountEmail?: string | null;
  onOrderCreated: (order: VpnOrder) => void;
  onOutOfStock?: () => void;
  onServiceUnavailable?: (error: unknown) => void;
}

/**
 * VpnPurchaseModal.
 * Bottom-sheet (mobile) / centred dialog (desktop) for confirming a VPN plan order.
 * Displays an optional delivery email input for provider-fulfilled plans and handles
 * insufficient_balance, out_of_stock, provider_order_failed, and service_unavailable cleanly.
 */
export function VpnPurchaseModal({
  plan,
  open,
  onOpenChange,
  walletBalanceKobo,
  accountEmail,
  onOrderCreated,
  onOutOfStock,
  onServiceUnavailable,
}: VpnPurchaseModalProps) {
  if (!plan) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        data-testid="vpn-purchase-modal"
      >
        <VpnPurchaseModalBody
          key={`${plan.id}-${open ? "open" : "closed"}`}
          plan={plan}
          onClose={() => onOpenChange(false)}
          walletBalanceKobo={walletBalanceKobo}
          accountEmail={accountEmail}
          onOrderCreated={onOrderCreated}
          onOutOfStock={onOutOfStock}
          onServiceUnavailable={onServiceUnavailable}
        />
      </DialogContent>
    </Dialog>
  );
}

function VpnPurchaseModalBody({
  plan,
  onClose,
  walletBalanceKobo,
  accountEmail,
  onOrderCreated,
  onOutOfStock,
  onServiceUnavailable,
}: {
  plan: VpnPlan;
  onClose: () => void;
  walletBalanceKobo: number | null;
  accountEmail?: string | null;
  onOrderCreated: (order: VpnOrder) => void;
  onOutOfStock?: () => void;
  onServiceUnavailable?: (error: unknown) => void;
}) {
  const [deliveryEmail, setDeliveryEmail] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorBanner, setErrorBanner] = React.useState<{
    message: string;
    showFundLink?: boolean;
  } | null>(null);
  const idempotencyKeyRef = React.useRef<string>(generateVpnIdempotencyKey());

  const isProviderPlan = plan.fulfillment_type === "provider";
  const hasKnownBalance = walletBalanceKobo !== null;
  const isInsufficientBalance =
    hasKnownBalance && walletBalanceKobo < plan.price_kobo;
  const remainingBalance = hasKnownBalance
    ? walletBalanceKobo - plan.price_kobo
    : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan.in_stock || isSubmitting) return;

    const trimmedEmail = deliveryEmail.trim();
    if (isProviderPlan && trimmedEmail) {
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
      if (!emailValid) {
        setErrorBanner({
          message: "Please enter a valid delivery email address.",
        });
        return;
      }
    }

    setErrorBanner(null);
    setIsSubmitting(true);

    try {
      const order = await purchaseVpn({
        plan_id: plan.id,
        email: isProviderPlan && trimmedEmail ? trimmedEmail : undefined,
        idempotency_key: idempotencyKeyRef.current,
      });

      showToast.success(
        "VPN Order Complete",
        `${plan.name} has been activated (${order.reference}).`
      );
      onOrderCreated(order);
      onClose();
    } catch (err: unknown) {
      if (parseServiceUnavailableError(err)) {
        onClose();
        onServiceUnavailable?.(err);
        return;
      }

      if (err instanceof ApiClientError) {
        if (err.code === "insufficient_balance") {
          setErrorBanner({
            message:
              "Your wallet balance is too low for this plan. Fund your wallet to continue.",
            showFundLink: true,
          });
          return;
        }
        if (err.code === "out_of_stock") {
          setErrorBanner({
            message:
              "This plan just went out of stock. Your wallet was not debited.",
          });
          onOutOfStock?.();
          return;
        }
        if (err.code === "provider_order_failed") {
          // Regenerate key so a fresh retry after provider failure creates a new attempt
          idempotencyKeyRef.current = generateVpnIdempotencyKey();
          setErrorBanner({
            message:
              "The VPN provider could not fulfill this order right now. Your wallet has been automatically refunded.",
          });
          return;
        }
      }

      setErrorBanner({
        message: getSafeErrorMessage(
          err,
          "Unable to complete your VPN purchase right now. Please try again."
        ),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <DialogHeader className="space-y-0 text-left">
          <div className="flex items-center gap-2.5 pr-8">
            <div className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex size-9 shrink-0 items-center justify-center rounded-xl">
              <ShieldCheck
                className="size-4.5"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </div>
            <div>
              <DialogTitle className="text-foreground text-base font-bold tracking-tight">
                Confirm VPN Purchase
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-xs">
                Review plan details before debiting your wallet
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Amount & Plan Highlight */}
          <div className="border-border bg-muted/45 space-y-1 rounded-xl border p-4 text-center">
            <span className="text-muted-foreground block text-[10px] font-semibold tracking-wider uppercase">
              {formatVpnBrand(plan.brand)} · {plan.duration_label}
            </span>
            <div className="text-foreground font-mono text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
              {formatCurrency(plan.price_kobo, "NGN")}
            </div>
            <p className="text-muted-foreground text-xs font-medium">
              {plan.name}
            </p>
          </div>

          {/* Order Summary Details */}
          <dl className="divide-border/70 divide-y text-xs">
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">Delivery Method</dt>
              <dd className="text-foreground inline-flex items-center gap-1.5 font-semibold">
                {isProviderPlan ? (
                  <>
                    <Mail
                      className="text-primary-text size-3.5"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <span>Email Delivery</span>
                  </>
                ) : (
                  <>
                    <KeyRound
                      className="text-primary-text size-3.5"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <span>Instant Credentials</span>
                  </>
                )}
              </dd>
            </div>

            {hasKnownBalance && (
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-muted-foreground inline-flex items-center gap-1.5">
                  <Wallet
                    className="size-3.5"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span>Wallet Balance</span>
                </dt>
                <dd className="text-foreground font-mono font-semibold tabular-nums">
                  {formatCurrency(walletBalanceKobo, "NGN")}
                </dd>
              </div>
            )}

            {remainingBalance !== null && remainingBalance >= 0 && (
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-muted-foreground">Balance After</dt>
                <dd className="text-muted-foreground font-mono font-medium tabular-nums">
                  {formatCurrency(remainingBalance, "NGN")}
                </dd>
              </div>
            )}
          </dl>

          {/* Optional Delivery Email for Provider Plans */}
          {isProviderPlan && (
            <div className="space-y-1.5">
              <label
                htmlFor="vpn-delivery-email"
                className="text-foreground block text-xs font-semibold"
              >
                Delivery Email{" "}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </label>
              <Input
                id="vpn-delivery-email"
                type="email"
                autoComplete="email"
                placeholder={accountEmail || "you@example.com"}
                value={deliveryEmail}
                onChange={(e) => {
                  setDeliveryEmail(e.target.value);
                  if (errorBanner) setErrorBanner(null);
                }}
                disabled={isSubmitting}
                className="h-11 rounded-lg text-sm"
              />
              <p className="text-muted-foreground text-[11px] leading-relaxed">
                Leave blank to receive activation details at your Korak account
                email{accountEmail ? ` (${accountEmail})` : ""}.
              </p>
            </div>
          )}

          {/* Insufficient Balance Inline Notice */}
          {isInsufficientBalance && !errorBanner && (
            <div
              role="alert"
              className="border-destructive-border bg-destructive-surface text-destructive flex items-start justify-between gap-3 rounded-xl border p-3 text-xs"
            >
              <div className="flex items-start gap-2">
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>
                  Insufficient wallet balance. Fund your wallet to purchase this
                  plan.
                </span>
              </div>
              <Link
                href={ROUTES.WALLET}
                className="shrink-0 font-semibold underline underline-offset-2"
              >
                Fund Wallet
              </Link>
            </div>
          )}

          {/* API Error Alert */}
          {errorBanner && (
            <div
              role="alert"
              data-testid="vpn-purchase-error"
              className="border-destructive-border bg-destructive-surface text-destructive flex items-start justify-between gap-3 rounded-xl border p-3 text-xs"
            >
              <div className="flex items-start gap-2">
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span className="leading-relaxed break-words">
                  {errorBanner.message}
                </span>
              </div>
              {errorBanner.showFundLink && (
                <Link
                  href={ROUTES.WALLET}
                  className="shrink-0 font-semibold underline underline-offset-2"
                >
                  Fund Wallet
                </Link>
              )}
            </div>
          )}

          {/* Footer Actions */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSubmitting}
              onClick={onClose}
              className="h-11 rounded-lg text-xs font-semibold sm:text-sm"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              size="sm"
              disabled={!plan.in_stock || isSubmitting || isInsufficientBalance}
              className="h-11 rounded-lg text-xs font-semibold sm:text-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Processing…</span>
                </>
              ) : (
                <span>Pay {formatCurrency(plan.price_kobo, "NGN")}</span>
              )}
            </Button>
          </div>
        </form>
      </>
  );
}
