"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Shield,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { showToast } from "@/components/ui/sonner";
import { EmptyState } from "@/components/shared/EmptyState";
import { ServiceUnavailable } from "@/components/shared/ServiceUnavailable";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { useOptionalAuthUser } from "@/components/layout/DashboardShell";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { ApiClientError } from "@/lib/api/client";
import { customerApi } from "@/lib/api/customer";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import {
  parseServiceUnavailableError,
  useServiceAvailability,
} from "@/features/services";
import { useOptionalWallet } from "@/features/wallet/context";
import {
  formatVpnBrand,
  generateVpnIdempotencyKey,
  getCachedVpnPlan,
  getVpnPlanBySlug,
  purchaseVpn,
  revealVpnDeliverables,
  type VpnDeliverables,
  type VpnOrder,
  type VpnPlan,
} from "./api";
import { getVpnStatusBadgeClass } from "./VpnOrderRevealModal";

export interface VpnPlanDetailViewProps {
  slug: string;
  initialPlan?: VpnPlan | null;
  className?: string;
}

/**
 * VpnPlanDetailView.
 * Dedicated, clean, app-like VPN plan details, checkout, and post-purchase reveal page.
 */
export function VpnPlanDetailView({
  slug,
  initialPlan,
  className,
}: VpnPlanDetailViewProps) {
  const authUser = useOptionalAuthUser();
  const walletContext = useOptionalWallet();
  const {
    isUnavailable,
    isRetrying: isCheckingAvailability,
    unavailableInfo,
    checkAvailability,
    handleApiError,
  } = useServiceAvailability("vpn", {
    headline: "VPN Subscriptions Temporarily Unavailable",
    message:
      "VPN plan purchases are currently paused for maintenance. Your existing orders remain safe.",
  });

  const cachedOnInit = React.useMemo(
    () => (initialPlan !== undefined ? initialPlan : getCachedVpnPlan(slug)),
    [initialPlan, slug]
  );

  const [plan, setPlan] = React.useState<VpnPlan | null>(cachedOnInit);
  const [isLoading, setIsLoading] = React.useState(cachedOnInit === null);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [notFoundState, setNotFoundState] = React.useState(false);

  // Wallet balance state
  const [fallbackBalance, setFallbackBalance] = React.useState<number | null>(
    null
  );
  const walletBalanceKobo = walletContext?.wallet?.balance ?? fallbackBalance;

  // Checkout form state
  const [deliveryEmail, setDeliveryEmail] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [purchaseError, setPurchaseError] = React.useState<{
    message: string;
    showFundLink?: boolean;
  } | null>(null);
  const idempotencyKeyRef = React.useRef<string>(generateVpnIdempotencyKey());

  // Completed order & audited reveal state
  const [completedOrder, setCompletedOrder] = React.useState<VpnOrder | null>(
    null
  );
  const [deliverables, setDeliverables] =
    React.useState<VpnDeliverables | null>(null);
  const [isRevealing, setIsRevealing] = React.useState(false);
  const [revealError, setRevealError] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);
  const [copiedField, setCopiedField] = React.useState<string | null>(null);

  const loadPlan = React.useCallback(
    async (forceRefresh = false) => {
      setIsLoading(true);
      setLoadError(null);
      setNotFoundState(false);
      try {
        const resolved = await getVpnPlanBySlug(slug, { forceRefresh });
        if (!resolved || resolved.is_active === false) {
          setPlan(null);
          setNotFoundState(true);
        } else {
          setPlan(resolved);
        }
      } catch (err: unknown) {
        if (handleApiError(err)) return;
        setLoadError(
          getSafeErrorMessage(
            err,
            "Unable to load plan details right now. Please try again."
          )
        );
      } finally {
        setIsLoading(false);
      }
    },
    [slug, handleApiError]
  );

  React.useEffect(() => {
    if (initialPlan !== undefined) return;
    if (cachedOnInit) return;
    void Promise.resolve().then(() => loadPlan(false));
  }, [initialPlan, cachedOnInit, loadPlan]);

  // Hydrate wallet balance if WalletProvider isn't already populated
  React.useEffect(() => {
    if (walletContext?.wallet?.balance !== undefined) return;
    let ignore = false;
    if (typeof customerApi?.getWallet === "function") {
      customerApi
        .getWallet()
        .then((wallet) => {
          if (!ignore && wallet && typeof wallet.balance === "number") {
            setFallbackBalance(wallet.balance);
          }
        })
        .catch(() => {
          // Non-blocking: backend enforces wallet balance authoritatively
        });
    }
    return () => {
      ignore = true;
    };
  }, [walletContext?.wallet?.balance]);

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

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan || !plan.in_stock || isSubmitting) return;

    const isProviderPlan = plan.fulfillment_type === "provider";
    const trimmedEmail = deliveryEmail.trim();
    if (isProviderPlan && trimmedEmail) {
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
      if (!emailValid) {
        setPurchaseError({
          message: "Please enter a valid delivery email address.",
        });
        return;
      }
    }

    setPurchaseError(null);
    setIsSubmitting(true);

    try {
      const order = await purchaseVpn({
        plan_id: plan.id,
        email: isProviderPlan && trimmedEmail ? trimmedEmail : undefined,
        idempotency_key: idempotencyKeyRef.current,
      });

      setCompletedOrder(order);
      showToast.success(
        "VPN Order Complete",
        `${plan.name} has been activated (${order.reference}).`
      );

      if (walletContext?.refreshWallet) {
        void walletContext.refreshWallet();
      } else if (fallbackBalance !== null) {
        setFallbackBalance((prev) =>
          prev !== null ? Math.max(0, prev - order.amount_kobo) : null
        );
      }
    } catch (err: unknown) {
      if (parseServiceUnavailableError(err)) {
        handleApiError(err);
        return;
      }

      if (err instanceof ApiClientError) {
        if (err.code === "insufficient_balance") {
          setPurchaseError({
            message:
              "Your wallet balance is too low for this plan. Fund your wallet to continue.",
            showFundLink: true,
          });
          return;
        }
        if (err.code === "out_of_stock") {
          setPurchaseError({
            message:
              "This plan just went out of stock. Your wallet was not debited.",
          });
          void loadPlan(true);
          return;
        }
        if (err.code === "provider_order_failed") {
          idempotencyKeyRef.current = generateVpnIdempotencyKey();
          setPurchaseError({
            message:
              "The VPN provider could not fulfill this order right now. Your wallet has been automatically refunded.",
          });
          return;
        }
      }

      setPurchaseError({
        message: getSafeErrorMessage(
          err,
          "Unable to complete your VPN purchase right now. Please try again."
        ),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevealOrder = async () => {
    if (!completedOrder || isRevealing) return;
    setIsRevealing(true);
    setRevealError(null);
    try {
      const res = await revealVpnDeliverables(completedOrder.reference);
      setDeliverables(res.deliverables);
      setCompletedOrder((prev) =>
        prev
          ? {
              ...prev,
              is_revealed: true,
              reveal_count: res.reveal_count,
            }
          : prev
      );
    } catch (err: unknown) {
      setRevealError(
        getSafeErrorMessage(
          err,
          "Unable to reveal deliverables right now. Please try again."
        )
      );
    } finally {
      setIsRevealing(false);
    }
  };

  const isProviderPlan = plan?.fulfillment_type === "provider";
  const hasKnownBalance = walletBalanceKobo !== null;
  const isInsufficientBalance =
    Boolean(plan) && hasKnownBalance && walletBalanceKobo < plan!.price_kobo;
  const remainingBalance =
    plan && hasKnownBalance ? walletBalanceKobo - plan.price_kobo : null;

  return (
    <div
      className={cn("mx-auto max-w-xl space-y-6", className)}
      data-testid="vpn-plan-detail-view"
    >
      <SubpageHeader
        title={completedOrder ? "Order Confirmed" : "Plan Details"}
        fallbackHref={ROUTES.VPN}
        backLabel="Back to VPN Plans"
      />

      {isUnavailable && unavailableInfo ? (
        <ServiceUnavailable
          headline={unavailableInfo.headline}
          message={unavailableInfo.message}
          isRetrying={isCheckingAvailability}
          onRetry={checkAvailability}
        />
      ) : isLoading ? (
        <div className="space-y-6" aria-busy="true">
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-7 w-56" />
            <Skeleton className="h-8 w-36" />
          </div>
          <div className="border-border/60 divide-border/60 divide-y border-t">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex justify-between py-3.5">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-3.5 w-32" />
              </div>
            ))}
          </div>
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      ) : loadError ? (
        <Alert
          variant="destructive"
          className="flex flex-wrap items-center justify-between gap-3"
          data-testid="vpn-detail-error"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm">{loadError}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadPlan(true)}
          >
            Try again
          </Button>
        </Alert>
      ) : notFoundState || !plan ? (
        <EmptyState
          icon={Shield}
          title="VPN plan not found"
          description="This VPN plan is no longer available or may have been updated."
          action={
            <Button asChild size="sm" variant="outline">
              <Link href={ROUTES.VPN}>Back to VPN Plans</Link>
            </Button>
          }
        />
      ) : completedOrder ? (
        /* Post-purchase confirmation & immediate audited reveal */
        <section
          className="space-y-6"
          data-testid="vpn-order-confirmation"
        >
          <div className="space-y-2 text-center">
            <div className="bg-success-surface text-success mx-auto flex size-12 items-center justify-center rounded-full">
              <CheckCircle2
                className="size-6"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </div>
            <h2 className="text-foreground text-lg font-bold tracking-tight">
              {completedOrder.plan?.name || plan.name}
            </h2>
            <p className="text-foreground text-2xl font-bold tracking-tight tabular-nums">
              {formatCurrency(
                completedOrder.amount_kobo,
                completedOrder.currency || "NGN"
              )}
            </p>
            <div>
              <span
                className={cn(
                  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize",
                  getVpnStatusBadgeClass(completedOrder.status)
                )}
              >
                {completedOrder.status}
              </span>
            </div>
          </div>

          <dl className="border-border/60 divide-border/60 divide-y border-y text-sm">
            <div className="flex items-start justify-between gap-4 py-3">
              <dt className="text-muted-foreground shrink-0">Reference</dt>
              <dd className="flex min-w-0 flex-1 items-start justify-end gap-1.5">
                <span className="text-foreground text-right font-mono text-xs font-semibold break-all sm:text-sm">
                  {completedOrder.reference}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyValue(
                      "reference",
                      completedOrder.reference,
                      "Reference"
                    )
                  }
                  aria-label="Copy order reference"
                  className="text-muted-foreground hover:text-foreground inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md"
                >
                  {copiedField === "reference" ? (
                    <Check className="text-success size-3.5" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              </dd>
            </div>

            {completedOrder.delivery_email && (
              <div className="flex items-start justify-between gap-4 py-3">
                <dt className="text-muted-foreground shrink-0">
                  Delivery Email
                </dt>
                <dd className="text-foreground min-w-0 text-right font-medium break-all">
                  {completedOrder.delivery_email}
                </dd>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-muted-foreground shrink-0">Delivery</dt>
              <dd className="text-foreground font-medium">
                {completedOrder.fulfillment_type === "provider"
                  ? "Email delivery"
                  : "Instant credentials"}
              </dd>
            </div>
          </dl>

          {completedOrder.has_deliverables && (
            <div className="space-y-3">
              {!deliverables ? (
                <div className="border-border bg-muted/40 space-y-3 rounded-xl border p-4">
                  <div className="flex items-start gap-2.5">
                    <Lock
                      className="text-foreground mt-0.5 size-4 shrink-0"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <div className="space-y-0.5 text-xs">
                      <p className="text-foreground font-semibold">
                        {completedOrder.fulfillment_type === "provider"
                          ? "Delivery confirmation ready"
                          : "Encrypted credentials ready"}
                      </p>
                      <p className="text-muted-foreground leading-relaxed">
                        Credentials stay hidden until you choose to reveal them.
                        Each reveal is logged for your security.
                      </p>
                    </div>
                  </div>

                  {revealError && (
                    <p role="alert" className="text-destructive text-xs">
                      {revealError}
                    </p>
                  )}

                  <Button
                    type="button"
                    onClick={handleRevealOrder}
                    disabled={isRevealing}
                    className="h-11 w-full gap-2 rounded-xl text-sm font-semibold"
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
                          {completedOrder.fulfillment_type === "provider"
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
                    <Mail className="size-4 shrink-0" aria-hidden="true" />
                    <span>Delivered via Email</span>
                  </div>
                  <p className="text-foreground leading-relaxed break-words">
                    Your VPN login credentials were sent to{" "}
                    <strong className="font-semibold break-all">
                      {deliverables.email ||
                        completedOrder.delivery_email ||
                        "your account email"}
                    </strong>
                    . Check your inbox or spam folder to sign in.
                  </p>
                </div>
              ) : (
                <div
                  data-testid="vpn-revealed-credentials"
                  className="border-border bg-muted/35 divide-border/60 divide-y rounded-xl border px-4 text-sm"
                >
                  {deliverables.username && (
                    <DetailCredentialRow
                      label="Username"
                      value={deliverables.username}
                      copied={copiedField === "username"}
                      onCopy={() =>
                        copyValue(
                          "username",
                          deliverables.username!,
                          "Username"
                        )
                      }
                    />
                  )}
                  {deliverables.password && (
                    <div className="flex items-start justify-between gap-3 py-3">
                      <span className="text-muted-foreground shrink-0 pt-0.5 text-xs">
                        Password
                      </span>
                      <div className="flex min-w-0 flex-1 items-start justify-end gap-1.5">
                        <span className="text-foreground text-right font-mono text-xs font-semibold break-all sm:text-sm">
                          {showPassword
                            ? deliverables.password
                            : "••••••••••••"}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          className="text-muted-foreground hover:text-foreground inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md"
                        >
                          {showPassword ? (
                            <EyeOff className="size-3.5" />
                          ) : (
                            <Eye className="size-3.5" />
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
                          className="text-muted-foreground hover:text-foreground inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md"
                        >
                          {copiedField === "password" ? (
                            <Check className="text-success size-3.5" />
                          ) : (
                            <Copy className="size-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                  {deliverables.activation_code && (
                    <DetailCredentialRow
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
                    <DetailCredentialRow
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
                    <div className="space-y-1 py-3">
                      <span className="text-muted-foreground block text-xs">
                        Notes
                      </span>
                      <p className="text-foreground text-xs leading-relaxed break-words">
                        {deliverables.notes}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-1">
            <Button
              asChild
              variant="outline"
              className="h-11 rounded-xl text-sm font-semibold"
            >
              <Link href={ROUTES.VPN}>All Plans</Link>
            </Button>
            <Button
              asChild
              variant="secondary"
              className="h-11 rounded-xl text-sm font-semibold"
            >
              <Link href={ROUTES.VPN_LOGS}>My Orders</Link>
            </Button>
          </div>
        </section>
      ) : (
        /* Plan details & purchase form */
        <form onSubmit={handlePurchase} className="space-y-6">
          {/* 1. Calm Plan Summary Header */}
          <div className="space-y-2">
            <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
              {formatVpnBrand(plan.brand)} · {plan.duration_label}
            </p>
            <h2 className="text-foreground text-2xl font-bold tracking-tight">
              {plan.name}
            </h2>
            <div className="flex flex-wrap items-baseline justify-between gap-2 pt-1">
              <p className="text-foreground text-3xl font-extrabold tracking-tight tabular-nums">
                {formatCurrency(plan.price_kobo, "NGN")}
              </p>
              <span
                className={cn(
                  "text-xs font-medium",
                  plan.in_stock ? "text-success" : "text-destructive"
                )}
              >
                {!plan.in_stock
                  ? "Out of stock"
                  : plan.fulfillment_type === "stock" &&
                      plan.available_stock !== null
                    ? `${plan.available_stock} in stock`
                    : "Available now"}
              </span>
            </div>
          </div>

          {/* 2. Overview & Included Features */}
          {(plan.description ||
            (Array.isArray(plan.features) && plan.features.length > 0)) && (
            <div className="border-border/60 space-y-3 border-t pt-5">
              {plan.description && (
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {plan.description}
                </p>
              )}

              {Array.isArray(plan.features) && plan.features.length > 0 && (
                <ul className="space-y-2 pt-1">
                  {plan.features.map((feature, idx) => (
                    <li
                      key={idx}
                      className="text-foreground flex items-start gap-2.5 text-sm"
                    >
                      <Check
                        className="text-muted-foreground mt-0.5 size-4 shrink-0"
                        strokeWidth={NAV_ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* 3. Subscription & Wallet Breakdown */}
          <dl className="border-border/60 divide-border/60 divide-y border-y text-sm">
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground">Delivery</dt>
              <dd className="text-foreground inline-flex items-center gap-1.5 font-medium">
                {isProviderPlan ? (
                  <>
                    <Mail
                      className="text-muted-foreground size-4"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <span>Email delivery</span>
                  </>
                ) : (
                  <>
                    <KeyRound
                      className="text-muted-foreground size-4"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <span>Instant encrypted credentials</span>
                  </>
                )}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground">Duration</dt>
              <dd className="text-foreground font-medium">
                {plan.duration_label}
              </dd>
            </div>

            {hasKnownBalance && (
              <div className="flex items-center justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground inline-flex items-center gap-1.5">
                  <Wallet
                    className="size-4"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span>Wallet Balance</span>
                </dt>
                <dd className="text-foreground font-semibold tabular-nums">
                  {formatCurrency(walletBalanceKobo, "NGN")}
                </dd>
              </div>
            )}

            {remainingBalance !== null && remainingBalance >= 0 && (
              <div className="flex items-center justify-between gap-4 py-3.5">
                <dt className="text-muted-foreground">Balance After</dt>
                <dd className="text-muted-foreground font-medium tabular-nums">
                  {formatCurrency(remainingBalance, "NGN")}
                </dd>
              </div>
            )}
          </dl>

          {/* 4. Optional Delivery Email (Provider Plans Only) */}
          {isProviderPlan && (
            <div className="space-y-2">
              <label
                htmlFor="vpn-delivery-email"
                className="text-foreground block text-sm font-semibold"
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
                placeholder={authUser?.email || "you@example.com"}
                value={deliveryEmail}
                onChange={(e) => {
                  setDeliveryEmail(e.target.value);
                  if (purchaseError) setPurchaseError(null);
                }}
                disabled={isSubmitting || !plan.in_stock}
                className="h-12 rounded-xl text-sm"
              />
              <p className="text-muted-foreground text-xs leading-relaxed">
                Leave blank to receive activation details at your Korak account
                email{authUser?.email ? ` (${authUser.email})` : ""}.
              </p>
            </div>
          )}

          {/* 5. Insufficient Balance Notice */}
          {isInsufficientBalance && !purchaseError && (
            <div
              role="alert"
              className="border-destructive-border bg-destructive-surface text-destructive flex items-start justify-between gap-3 rounded-xl border p-3.5 text-xs sm:text-sm"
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

          {/* 6. API Error Notice */}
          {purchaseError && (
            <div
              role="alert"
              data-testid="vpn-purchase-error"
              className="border-destructive-border bg-destructive-surface text-destructive flex items-start justify-between gap-3 rounded-xl border p-3.5 text-xs sm:text-sm"
            >
              <div className="flex items-start gap-2">
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span className="leading-relaxed break-words">
                  {purchaseError.message}
                </span>
              </div>
              {purchaseError.showFundLink && (
                <Link
                  href={ROUTES.WALLET}
                  className="shrink-0 font-semibold underline underline-offset-2"
                >
                  Fund Wallet
                </Link>
              )}
            </div>
          )}

          {/* 7. Primary Action */}
          <div className="space-y-3 pt-1">
            <Button
              type="submit"
              disabled={!plan.in_stock || isSubmitting || isInsufficientBalance}
              className="h-12 w-full rounded-xl text-sm font-semibold"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Processing…</span>
                </>
              ) : !plan.in_stock ? (
                <span>Out of Stock</span>
              ) : (
                <span>Pay {formatCurrency(plan.price_kobo, "NGN")}</span>
              )}
            </Button>

            <p className="text-muted-foreground flex items-center justify-center gap-1.5 text-xs">
              <ShieldCheck
                className="size-3.5 shrink-0"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span>Paid from your Korak wallet · Automatic refund on failure</span>
            </p>
          </div>
        </form>
      )}
    </div>
  );
}

function DetailCredentialRow({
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
    <div className="flex items-start justify-between gap-3 py-3">
      <span className="text-muted-foreground shrink-0 pt-0.5 text-xs">
        {label}
      </span>
      <div className="flex min-w-0 flex-1 items-start justify-end gap-1.5">
        <span className="text-foreground text-right font-mono text-xs font-semibold break-all sm:text-sm">
          {value}
        </span>
        <button
          type="button"
          onClick={onCopy}
          aria-label={`Copy ${label.toLowerCase()}`}
          className="text-muted-foreground hover:text-foreground inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md"
        >
          {copied ? (
            <Check className="text-success size-3.5" />
          ) : (
            <Copy className="size-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}
