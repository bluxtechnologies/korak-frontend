"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  KeyRound,
  Mail,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { ServiceUnavailable } from "@/components/shared/ServiceUnavailable";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { useOptionalAuthUser } from "@/components/layout/DashboardShell";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { customerApi } from "@/lib/api/customer";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { useServiceAvailability } from "@/features/services";
import { useOptionalWallet } from "@/features/wallet/context";
import {
  formatVpnBrand,
  getCachedVpnPlan,
  getVpnPlanBySlug,
  type VpnOrder,
  type VpnPlan,
} from "./api";
import { VpnOrderRevealModal } from "./VpnOrderRevealModal";
import { VpnPurchaseModal } from "./VpnPurchaseModal";

export interface VpnPlanDetailViewProps {
  slug: string;
  initialPlan?: VpnPlan | null;
  className?: string;
}

/**
 * VpnPlanDetailView.
 * Clean, app-like VPN plan details screen with KORAK charcoal summary card.
 * Payment confirmation and post-purchase credential reveal open in clean KORAK modals.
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

  // Wallet balance state (passed into checkout modal)
  const [fallbackBalance, setFallbackBalance] = React.useState<number | null>(
    null
  );
  const walletBalanceKobo = walletContext?.wallet?.balance ?? fallbackBalance;

  // Modals state
  const [isPurchaseOpen, setIsPurchaseOpen] = React.useState(false);
  const [completedOrder, setCompletedOrder] = React.useState<VpnOrder | null>(
    null
  );
  const [isRevealOpen, setIsRevealOpen] = React.useState(false);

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

  const handleOrderCreated = (order: VpnOrder) => {
    if (walletContext?.refreshWallet) {
      void walletContext.refreshWallet();
    } else if (fallbackBalance !== null) {
      setFallbackBalance((prev) =>
        prev !== null ? Math.max(0, prev - order.amount_kobo) : null
      );
    }
    setCompletedOrder(order);
    setIsRevealOpen(true);
    void loadPlan(true);
  };

  const handleOrderRevealed = (reference: string, revealCount: number) => {
    setCompletedOrder((prev) =>
      prev && prev.reference === reference
        ? {
            ...prev,
            is_revealed: true,
            reveal_count: revealCount,
            revealed_at: new Date().toISOString(),
          }
        : prev
    );
  };

  const isProviderPlan = plan?.fulfillment_type === "provider";

  return (
    <div
      className={cn("mx-auto max-w-xl space-y-6", className)}
      data-testid="vpn-plan-detail-view"
    >
      <SubpageHeader
        title="Plan Details"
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
          <Skeleton className="h-44 w-full rounded-2xl" />
          <div className="divide-border/60 divide-y">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex justify-between py-3.5">
                <Skeleton className="h-3.5 w-24" />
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
      ) : (
        <div className="space-y-6">
          {/* 1. Signature KORAK Charcoal Summary Card */}
          <section className="bg-charcoal relative overflow-hidden rounded-2xl p-5 text-white shadow-sm sm:p-6">
            {/* Subtle KORAK geometric rings */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 size-44 rounded-full border border-white/6"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-4 -right-4 size-28 rounded-full border border-primary/15"
            />

            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="bg-primary/15 text-primary inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold">
                  <ShieldCheck
                    className="size-3.5"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span>{formatVpnBrand(plan.brand)}</span>
                </span>

                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                    plan.in_stock
                      ? "bg-white/10 text-white/90"
                      : "bg-destructive-surface text-destructive"
                  )}
                >
                  {!plan.in_stock
                    ? "Out of stock"
                    : plan.fulfillment_type === "stock" &&
                        plan.available_stock !== null
                      ? `${plan.available_stock} in stock`
                      : "Available"}
                </span>
              </div>

              <div className="space-y-1">
                <h2 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                  {plan.name}
                </h2>
                <p className="text-3xl font-extrabold tracking-tight text-white tabular-nums">
                  {formatCurrency(plan.price_kobo, "NGN")}
                </p>
              </div>
            </div>
          </section>

          {/* 2. Concise Overview */}
          {plan.description && (
            <p className="text-muted-foreground px-0.5 text-sm leading-relaxed">
              {plan.description}
            </p>
          )}

          {/* 3. Clean Key-Value Spec Rows */}
          <dl className="border-border/70 divide-border/70 divide-y border-y text-sm">
            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground">Provider</dt>
              <dd className="text-foreground font-semibold">
                {formatVpnBrand(plan.brand)}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground">Duration</dt>
              <dd className="text-foreground font-semibold">
                {plan.duration_label}
              </dd>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <dt className="text-muted-foreground">Delivery</dt>
              <dd className="text-foreground inline-flex items-center gap-1.5 font-semibold">
                {isProviderPlan ? (
                  <>
                    <Mail
                      className="text-primary-text size-4"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <span>Email delivery</span>
                  </>
                ) : (
                  <>
                    <KeyRound
                      className="text-primary-text size-4"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <span>Instant credentials</span>
                  </>
                )}
              </dd>
            </div>
          </dl>

          {/* 4. Included Features (Only when provided) */}
          {Array.isArray(plan.features) && plan.features.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                Included
              </h3>
              <ul className="space-y-2">
                {plan.features.map((feature, idx) => (
                  <li
                    key={idx}
                    className="text-foreground flex items-center gap-2.5 text-sm"
                  >
                    <span className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex size-5 shrink-0 items-center justify-center rounded-full">
                      <Check
                        className="size-3"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 5. Single Primary Action — Launches Checkout Modal */}
          <div className="space-y-2.5 pt-2">
            <Button
              type="button"
              disabled={!plan.in_stock}
              onClick={() => setIsPurchaseOpen(true)}
              className="h-12 w-full rounded-xl text-sm font-semibold"
            >
              {plan.in_stock ? "Buy Plan" : "Out of Stock"}
            </Button>

            {completedOrder && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsRevealOpen(true)}
                className="h-11 w-full rounded-xl text-sm font-semibold"
              >
                View Recent Order ({completedOrder.reference})
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Checkout & Payment Modal */}
      <VpnPurchaseModal
        plan={plan}
        open={isPurchaseOpen}
        onOpenChange={setIsPurchaseOpen}
        walletBalanceKobo={walletBalanceKobo}
        accountEmail={authUser?.email ?? null}
        onOrderCreated={handleOrderCreated}
        onOutOfStock={() => void loadPlan(true)}
        onServiceUnavailable={handleApiError}
      />

      {/* Order Confirmation & Audited Reveal Modal */}
      <VpnOrderRevealModal
        order={completedOrder}
        open={isRevealOpen}
        onOpenChange={setIsRevealOpen}
        onOrderRevealed={handleOrderRevealed}
      />
    </div>
  );
}
