"use client";

import * as React from "react";
import {
  AlertCircle,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { showToast } from "@/components/ui/sonner";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import {
  formatVpnBrand,
  revealVpnDeliverables,
  type VpnDeliverables,
  type VpnOrder,
  type VpnOrderStatus,
} from "./api";

export interface VpnOrderRevealModalProps {
  order: VpnOrder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOrderRevealed?: (reference: string, revealCount: number) => void;
}

export function getVpnStatusBadgeClass(status: VpnOrderStatus | string): string {
  switch (status) {
    case "active":
    case "renewed":
      return "bg-success-surface text-success border-success-border";
    case "pending":
      return "bg-warning-surface text-warning border-warning-border";
    case "failed":
    case "cancelled":
    case "expired":
      return "bg-destructive-surface text-destructive border-destructive-border";
    case "refunded":
      return "bg-info-surface text-info border-info-border";
    default:
      return "bg-muted text-muted-foreground border-border";
  }
}

/**
 * VpnOrderRevealModal.
 * Bottom-sheet (mobile) / centred dialog (desktop) showing masked VPN order
 * details and an explicit audited reveal action (`POST /api/v1/vpn/orders/{reference}/reveal`).
 */
export function VpnOrderRevealModal({
  order,
  open,
  onOpenChange,
  onOrderRevealed,
}: VpnOrderRevealModalProps) {
  if (!order) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        data-testid="vpn-order-reveal-modal"
      >
        <VpnOrderRevealModalBody
          key={`${order.reference}-${open ? "open" : "closed"}`}
          order={order}
          onClose={() => onOpenChange(false)}
          onOrderRevealed={onOrderRevealed}
        />
      </DialogContent>
    </Dialog>
  );
}

function VpnOrderRevealModalBody({
  order,
  onClose,
  onOrderRevealed,
}: {
  order: VpnOrder;
  onClose: () => void;
  onOrderRevealed?: (reference: string, revealCount: number) => void;
}) {
  const [deliverables, setDeliverables] = React.useState<VpnDeliverables | null>(
    null
  );
  const [localRevealCount, setLocalRevealCount] = React.useState<number>(0);
  const [isRevealing, setIsRevealing] = React.useState(false);
  const [revealError, setRevealError] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);
  const [copiedField, setCopiedField] = React.useState<string | null>(null);

  const displayRevealCount = Math.max(localRevealCount, order.reveal_count);

  const planTitle = order.plan?.name || "VPN Subscription";
  const planSubtitle = order.plan
    ? `${formatVpnBrand(order.plan.brand)} · ${order.plan.duration_label}`
    : order.fulfillment_type === "provider"
      ? "Email Delivery"
      : "Encrypted Credentials";

  const copyValue = async (field: string, value: string, label: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(value);
        setCopiedField(field);
        showToast.success("Copied", `${label} copied to clipboard.`);
        setTimeout(() => {
          setCopiedField((prev) => (prev === field ? null : prev));
        }, 2000);
      }
    } catch {
      showToast.error("Copy Failed", `Unable to copy ${label.toLowerCase()}.`);
    }
  };

  const handleReveal = async () => {
    if (isRevealing) return;
    setIsRevealing(true);
    setRevealError(null);

    try {
      const res = await revealVpnDeliverables(order.reference);
      setDeliverables(res.deliverables);
      setLocalRevealCount(res.reveal_count);
      onOrderRevealed?.(order.reference, res.reveal_count);
    } catch (err: unknown) {
      setRevealError(
        getSafeErrorMessage(
          err,
          "Unable to reveal order deliverables right now. Please try again."
        )
      );
    } finally {
      setIsRevealing(false);
    }
  };

  return (
    <>
      {/* Header */}
      <DialogHeader className="space-y-0 text-left">
          <div className="flex items-center gap-2.5 pr-8">
            <div className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex size-9 shrink-0 items-center justify-center rounded-xl">
              <KeyRound
                className="size-4.5"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-foreground truncate text-base font-bold tracking-tight">
                VPN Order Details
              </DialogTitle>
              <DialogDescription className="text-muted-foreground truncate text-xs">
                {planTitle}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Highlight Card */}
        <div className="border-border bg-muted/45 space-y-1.5 rounded-xl border p-4 text-center">
          <span className="text-muted-foreground block text-[10px] font-semibold tracking-wider uppercase">
            {planSubtitle}
          </span>
          <div className="text-foreground font-mono text-2xl font-bold tracking-tight tabular-nums">
            {formatCurrency(order.amount_kobo, order.currency || "NGN")}
          </div>
          <div className="pt-0.5">
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase",
                getVpnStatusBadgeClass(order.status)
              )}
            >
              {order.status}
            </span>
          </div>
        </div>

        {/* Order Metadata Rows */}
        <dl className="divide-border/70 min-w-0 divide-y text-xs">
          <div className="flex items-start justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground shrink-0 pt-0.5">Reference</dt>
            <dd className="flex min-w-0 flex-1 items-start justify-end gap-1.5">
              <span className="text-foreground text-right font-mono font-semibold break-all">
                {order.reference}
              </span>
              <button
                type="button"
                onClick={() => copyValue("reference", order.reference, "Reference")}
                aria-label="Copy order reference"
                className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors"
              >
                {copiedField === "reference" ? (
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
            <dt className="text-muted-foreground shrink-0">Purchased</dt>
            <dd className="text-foreground text-right font-medium break-words">
              {formatDate(order.created_at)}
            </dd>
          </div>

          {order.delivery_email && (
            <div className="flex items-start justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground shrink-0">Delivery Email</dt>
              <dd className="text-foreground min-w-0 text-right font-medium break-all">
                {order.delivery_email}
              </dd>
            </div>
          )}

          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground shrink-0">Audit Reveals</dt>
            <dd className="text-foreground font-mono font-semibold tabular-nums">
              {displayRevealCount}
            </dd>
          </div>

          {order.refunded_amount_kobo > 0 && (
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground shrink-0">Refunded</dt>
              <dd className="text-success font-mono font-semibold tabular-nums">
                +{formatCurrency(order.refunded_amount_kobo, order.currency || "NGN")}
              </dd>
            </div>
          )}
        </dl>

        {/* Failure Notice (if any) */}
        {order.failure_reason && (
          <div className="border-destructive-border bg-destructive-surface text-destructive flex items-start gap-2 rounded-xl border p-3 text-xs leading-relaxed">
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
            <span className="break-words">{order.failure_reason}</span>
          </div>
        )}

        {/* Encrypted Deliverables & Audited Reveal Section */}
        {order.has_deliverables && (
          <div className="space-y-3">
            {!deliverables ? (
              <div className="border-border bg-muted/35 space-y-3 rounded-xl border p-4">
                <div className="flex items-start gap-2.5">
                  <Lock
                    className="text-primary-text mt-0.5 size-4 shrink-0"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <div className="space-y-0.5 text-xs">
                    <p className="text-foreground font-semibold">
                      {order.fulfillment_type === "provider"
                        ? "Delivery Confirmation Ready"
                        : "Encrypted Credentials Ready"}
                    </p>
                    <p className="text-muted-foreground leading-relaxed">
                      Deliverables are hidden by default. Revealing logs an
                      audited access event on your account.
                    </p>
                  </div>
                </div>

                {revealError && (
                  <p
                    role="alert"
                    className="text-destructive text-xs leading-relaxed"
                  >
                    {revealError}
                  </p>
                )}

                <Button
                  type="button"
                  size="sm"
                  disabled={isRevealing}
                  onClick={handleReveal}
                  className="h-10 w-full gap-2 rounded-lg text-xs font-semibold"
                >
                  {isRevealing ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>Decrypting…</span>
                    </>
                  ) : (
                    <>
                      <Eye
                        className="size-4"
                        strokeWidth={NAV_ICON_STROKE_WIDTH}
                      />
                      <span>
                        {order.fulfillment_type === "provider"
                          ? "View Delivery Details"
                          : "Reveal Credentials"}
                      </span>
                    </>
                  )}
                </Button>
              </div>
            ) : deliverables.delivery_method === "email" ? (
              <div
                data-testid="vpn-revealed-email"
                className="border-success-border bg-success-surface/60 space-y-1.5 rounded-xl border p-4 text-xs"
              >
                <div className="text-success flex items-center gap-2 font-semibold">
                  <Mail
                    className="size-4 shrink-0"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span>Delivered via Email</span>
                </div>
                <p className="text-foreground leading-relaxed break-words">
                  Your VPN login credentials were sent to{" "}
                  <strong className="font-semibold break-all">
                    {deliverables.email || order.delivery_email || "your account email"}
                  </strong>
                  . Check your inbox or spam folder to sign in.
                </p>
              </div>
            ) : (
              <div
                data-testid="vpn-revealed-credentials"
                className="border-border bg-muted/35 divide-border/70 divide-y rounded-xl border px-3.5 text-xs"
              >
                {deliverables.username && (
                  <CredentialRow
                    label="Username"
                    value={deliverables.username}
                    copied={copiedField === "username"}
                    onCopy={() =>
                      copyValue("username", deliverables.username!, "Username")
                    }
                  />
                )}

                {deliverables.password && (
                  <div className="flex items-start justify-between gap-3 py-2.5">
                    <span className="text-muted-foreground shrink-0 pt-0.5">
                      Password
                    </span>
                    <div className="flex min-w-0 flex-1 items-start justify-end gap-1.5">
                      <span className="text-foreground text-right font-mono font-semibold break-all">
                        {showPassword ? deliverables.password : "••••••••••••"}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors"
                      >
                        {showPassword ? (
                          <EyeOff
                            className="size-3.5"
                            strokeWidth={NAV_ICON_STROKE_WIDTH}
                          />
                        ) : (
                          <Eye
                            className="size-3.5"
                            strokeWidth={NAV_ICON_STROKE_WIDTH}
                          />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          copyValue(
                            "password",
                            deliverables.password!,
                            "Password"
                          )
                        }
                        aria-label="Copy password"
                        className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors"
                      >
                        {copiedField === "password" ? (
                          <Check className="text-success size-3.5" />
                        ) : (
                          <Copy
                            className="size-3.5"
                            strokeWidth={NAV_ICON_STROKE_WIDTH}
                          />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {deliverables.activation_code && (
                  <CredentialRow
                    label="Activation Code"
                    value={deliverables.activation_code}
                    copied={copiedField === "activation_code"}
                    onCopy={() =>
                      copyValue(
                        "activation_code",
                        deliverables.activation_code!,
                        "Activation code"
                      )
                    }
                  />
                )}

                {deliverables.license_key && (
                  <CredentialRow
                    label="License Key"
                    value={deliverables.license_key}
                    copied={copiedField === "license_key"}
                    onCopy={() =>
                      copyValue(
                        "license_key",
                        deliverables.license_key!,
                        "License key"
                      )
                    }
                  />
                )}

                {deliverables.notes && (
                  <div className="space-y-1 py-2.5">
                    <span className="text-muted-foreground block text-[11px] font-medium">
                      Notes
                    </span>
                    <p className="text-foreground leading-relaxed break-words">
                      {deliverables.notes}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Quiet Audit Footer */}
        <p className="text-muted-foreground flex items-center justify-center gap-1.5 text-[11px]">
          <ShieldCheck
            className="text-success size-3.5 shrink-0"
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
          <span>Encrypted delivery with audited reveal logs</span>
        </p>

        <Button
          type="button"
          size="sm"
          onClick={onClose}
          className="h-10 w-full rounded-lg text-xs font-semibold"
        >
          Done
        </Button>
      </>
  );
}

function CredentialRow({
  label,
  value,
  copied,
  onCopy,
}: {
  label: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-2.5">
      <span className="text-muted-foreground shrink-0 pt-0.5">{label}</span>
      <div className="flex min-w-0 flex-1 items-start justify-end gap-1.5">
        <span className="text-foreground text-right font-mono font-semibold break-all">
          {value}
        </span>
        <button
          type="button"
          onClick={onCopy}
          aria-label={`Copy ${label.toLowerCase()}`}
          className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors"
        >
          {copied ? (
            <Check className="text-success size-3.5" />
          ) : (
            <Copy className="size-3.5" strokeWidth={NAV_ICON_STROKE_WIDTH} />
          )}
        </button>
      </div>
    </div>
  );
}
