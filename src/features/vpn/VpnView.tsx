"use client";

import * as React from "react";
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Mail,
  RefreshCw,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { RippleSpans, useRipple } from "@/components/ui/ripple";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { ServiceUnavailable } from "@/components/shared/ServiceUnavailable";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { useOptionalAuthUser } from "@/components/layout/DashboardShell";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { customerApi } from "@/lib/api/customer";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { formatCurrency } from "@/lib/formatters";
import type { PaginationMeta } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { useServiceAvailability } from "@/features/services";
import { useOptionalWallet } from "@/features/wallet/context";
import {
  formatVpnBrand,
  getVpnOrders,
  getVpnPlans,
  type VpnOrder,
  type VpnPlan,
} from "./api";
import {
  getVpnStatusBadgeClass,
  VpnOrderRevealModal,
} from "./VpnOrderRevealModal";
import { VpnPurchaseModal } from "./VpnPurchaseModal";

export type VpnViewTab = "plans" | "orders";

export interface VpnViewProps {
  initialTab?: VpnViewTab | "manager" | "logs";
  initialPlans?: VpnPlan[];
  initialOrders?: VpnOrder[];
  initialOrdersMeta?: PaginationMeta;
  className?: string;
}

function normalizeTab(tab?: VpnViewProps["initialTab"]): VpnViewTab {
  if (tab === "orders" || tab === "logs") return "orders";
  return "plans";
}

function formatDateGroupLabel(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Recent";

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const startOfTarget = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfTarget.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTimeOnly(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * VpnView.
 * Customer VPN Subscriptions & Encrypted Orders experience backed by:
 * - GET /api/v1/vpn/plans
 * - POST /api/v1/vpn/orders
 * - GET /api/v1/vpn/orders
 * - POST /api/v1/vpn/orders/{reference}/reveal
 */
export function VpnView({
  initialTab = "plans",
  initialPlans,
  initialOrders,
  initialOrdersMeta,
  className,
}: VpnViewProps) {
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

  const [activeTab, setActiveTab] = React.useState<VpnViewTab>(() =>
    normalizeTab(initialTab)
  );
  const [selectedBrand, setSelectedBrand] = React.useState<string>("all");

  // Plans state
  const [plans, setPlans] = React.useState<VpnPlan[]>(initialPlans ?? []);
  const [isLoadingPlans, setIsLoadingPlans] = React.useState(!initialPlans);
  const [plansError, setPlansError] = React.useState<string | null>(null);

  // Orders state
  const [orders, setOrders] = React.useState<VpnOrder[]>(initialOrders ?? []);
  const [ordersMeta, setOrdersMeta] = React.useState<PaginationMeta | null>(
    initialOrdersMeta ?? null
  );
  const [ordersPage, setOrdersPage] = React.useState(1);
  const [isLoadingOrders, setIsLoadingOrders] = React.useState(!initialOrders);
  const [ordersError, setOrdersError] = React.useState<string | null>(null);

  // Wallet balance state
  const [fallbackBalance, setFallbackBalance] = React.useState<number | null>(
    null
  );
  const walletBalanceKobo =
    walletContext?.wallet?.balance ?? fallbackBalance;

  // Modals state
  const [selectedPlan, setSelectedPlan] = React.useState<VpnPlan | null>(null);
  const [isPurchaseOpen, setIsPurchaseOpen] = React.useState(false);
  const [selectedOrder, setSelectedOrder] = React.useState<VpnOrder | null>(
    null
  );
  const [isRevealOpen, setIsRevealOpen] = React.useState(false);

  const loadPlans = React.useCallback(async () => {
    setIsLoadingPlans(true);
    setPlansError(null);
    try {
      const list = await getVpnPlans();
      setPlans(list.filter((plan) => plan.is_active !== false));
    } catch (err: unknown) {
      if (handleApiError(err)) return;
      setPlansError(
        getSafeErrorMessage(
          err,
          "Unable to load VPN plans right now. Please try again."
        )
      );
    } finally {
      setIsLoadingPlans(false);
    }
  }, [handleApiError]);

  const loadOrders = React.useCallback(
    async (page = 1) => {
      setIsLoadingOrders(true);
      setOrdersError(null);
      try {
        const res = await getVpnOrders(15, page);
        setOrders(res.data);
        setOrdersMeta(res.meta ?? null);
      } catch (err: unknown) {
        if (handleApiError(err)) return;
        setOrdersError(
          getSafeErrorMessage(
            err,
            "Unable to load your VPN orders right now. Please try again."
          )
        );
      } finally {
        setIsLoadingOrders(false);
      }
    },
    [handleApiError]
  );

  // Initial plans fetch (when not pre-supplied)
  React.useEffect(() => {
    if (!initialPlans) {
      void Promise.resolve().then(() => loadPlans());
    }
  }, [initialPlans, loadPlans]);

  // Initial / paginated orders fetch
  const didSkipInitialOrdersRef = React.useRef(false);
  React.useEffect(() => {
    if (initialOrders && ordersPage === 1 && !didSkipInitialOrdersRef.current) {
      didSkipInitialOrdersRef.current = true;
      return;
    }
    void Promise.resolve().then(() => loadOrders(ordersPage));
  }, [initialOrders, ordersPage, loadOrders]);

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

  const brands = React.useMemo(() => {
    const unique = new Set<string>();
    for (const plan of plans) {
      if (plan.brand?.trim()) {
        unique.add(plan.brand.trim().toLowerCase());
      }
    }
    return Array.from(unique);
  }, [plans]);

  const filteredPlans = React.useMemo(() => {
    if (selectedBrand === "all") return plans;
    return plans.filter(
      (plan) => plan.brand.trim().toLowerCase() === selectedBrand
    );
  }, [plans, selectedBrand]);

  const groupedOrders = React.useMemo(() => {
    const groups: { label: string; items: VpnOrder[] }[] = [];
    const map = new Map<string, VpnOrder[]>();

    for (const order of orders) {
      const label = formatDateGroupLabel(order.created_at);
      const existing = map.get(label);
      if (existing) {
        existing.push(order);
      } else {
        const list = [order];
        map.set(label, list);
        groups.push({ label, items: list });
      }
    }
    return groups;
  }, [orders]);

  const handleRefresh = () => {
    if (activeTab === "plans") {
      void loadPlans();
    } else {
      void loadOrders(ordersPage);
    }
  };

  const handleOrderCreated = (order: VpnOrder) => {
    setOrders((prev) => [
      order,
      ...prev.filter((item) => item.reference !== order.reference),
    ]);
    if (walletContext?.refreshWallet) {
      void walletContext.refreshWallet();
    } else if (fallbackBalance !== null) {
      setFallbackBalance((prev) =>
        prev !== null ? Math.max(0, prev - order.amount_kobo) : null
      );
    }
    // Refresh plans to keep stock counts accurate
    void loadPlans();
    setActiveTab("orders");
    setSelectedOrder(order);
    setIsRevealOpen(true);
  };

  const handleOrderRevealed = (reference: string, revealCount: number) => {
    setOrders((prev) =>
      prev.map((item) =>
        item.reference === reference
          ? {
              ...item,
              is_revealed: true,
              reveal_count: revealCount,
              revealed_at: new Date().toISOString(),
            }
          : item
      )
    );
    setSelectedOrder((prev) =>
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

  const isRefreshing =
    activeTab === "plans" ? isLoadingPlans : isLoadingOrders;

  return (
    <div className={cn("space-y-6", className)} data-testid="vpn-view">
      {/* 1. Standardised Subpage Header */}
      <SubpageHeader
        title="VPN Subscriptions"
        description="Buy instant VPN plans with encrypted credential delivery or automated email activation."
        fallbackHref={ROUTES.SERVICES}
        backLabel="Back to Services"
        rightAction={
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleRefresh}
            disabled={isRefreshing}
            aria-label="Refresh VPN data"
            className="size-10 rounded-lg"
          >
            <RefreshCw
              className={cn("size-4", isRefreshing && "animate-spin")}
              strokeWidth={NAV_ICON_STROKE_WIDTH}
            />
          </Button>
        }
      />

      {isUnavailable && unavailableInfo ? (
        <ServiceUnavailable
          headline={unavailableInfo.headline}
          message={unavailableInfo.message}
          isRetrying={isCheckingAvailability}
          onRetry={checkAvailability}
        />
      ) : (
        <>
          {/* 2. Tab Switcher (Plans vs My Orders) */}
          <div className="flex justify-center">
            <div
              role="tablist"
              aria-label="VPN view switcher"
              className="border-border bg-muted/60 inline-flex items-center gap-1 rounded-lg border p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "plans"}
                onClick={() => setActiveTab("plans")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  activeTab === "plans"
                    ? "bg-card text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Shield
                  className="size-3.5"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>VPN Plans</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "orders"}
                onClick={() => setActiveTab("orders")}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  activeTab === "orders"
                    ? "bg-card text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <KeyRound
                  className="size-3.5"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>My Orders</span>
                {orders.length > 0 && (
                  <span className="bg-butter text-charcoal dark:bg-primary/20 dark:text-primary inline-flex min-w-4 items-center justify-center rounded px-1 text-[10px] font-bold tabular-nums">
                    {ordersMeta?.total ?? orders.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* 3. Tab Panel: VPN Plans */}
          {activeTab === "plans" ? (
            <section className="space-y-4" data-testid="vpn-plans-section">
              {/* Brand Filter Chips */}
              {brands.length > 1 && (
                <div
                  role="group"
                  aria-label="Filter VPN plans by brand"
                  className="flex flex-wrap items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedBrand("all")}
                    className={cn(
                      "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                      selectedBrand === "all"
                        ? "bg-charcoal text-white dark:bg-primary dark:text-primary-foreground"
                        : "border-border bg-card text-muted-foreground hover:text-foreground border"
                    )}
                  >
                    All Brands
                  </button>
                  {brands.map((brand) => {
                    const isSelected = selectedBrand === brand;
                    return (
                      <button
                        key={brand}
                        type="button"
                        onClick={() => setSelectedBrand(brand)}
                        className={cn(
                          "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                          isSelected
                            ? "bg-charcoal text-white dark:bg-primary dark:text-primary-foreground"
                            : "border-border bg-card text-muted-foreground hover:text-foreground border"
                        )}
                      >
                        {formatVpnBrand(brand)}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Error State */}
              {plansError && (
                <Alert
                  variant="destructive"
                  className="flex flex-wrap items-center justify-between gap-3"
                  data-testid="vpn-error-alert"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-xs sm:text-sm">{plansError}</span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void loadPlans()}
                  >
                    Try again
                  </Button>
                </Alert>
              )}

              {/* Loading Skeletons */}
              {isLoadingPlans ? (
                <div
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                  aria-busy="true"
                >
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="border-border bg-card space-y-4 rounded-2xl border p-5"
                    >
                      <div className="flex items-center justify-between">
                        <Skeleton className="h-5 w-24" />
                        <Skeleton className="h-5 w-28" />
                      </div>
                      <Skeleton className="h-6 w-48" />
                      <Skeleton className="h-4 w-full" />
                      <div className="flex items-center justify-between pt-2">
                        <Skeleton className="h-7 w-24" />
                        <Skeleton className="h-10 w-28 rounded-lg" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredPlans.length === 0 && !plansError ? (
                <EmptyState
                  icon={Shield}
                  title="No VPN plans available"
                  description="There are no active VPN plans matching your selection right now."
                  action={
                    selectedBrand !== "all" ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedBrand("all")}
                      >
                        Show all brands
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void loadPlans()}
                      >
                        Refresh
                      </Button>
                    )
                  }
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {filteredPlans.map((plan) => (
                    <VpnPlanCard
                      key={plan.id}
                      plan={plan}
                      onSelect={() => {
                        setSelectedPlan(plan);
                        setIsPurchaseOpen(true);
                      }}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : (
            /* 4. Tab Panel: My VPN Orders (Date-Grouped List) */
            <section className="space-y-4" data-testid="vpn-orders-section">
              {ordersError && (
                <Alert
                  variant="destructive"
                  className="flex flex-wrap items-center justify-between gap-3"
                  data-testid="vpn-orders-error-alert"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle
                      className="mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-xs sm:text-sm">{ordersError}</span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void loadOrders(ordersPage)}
                  >
                    Try again
                  </Button>
                </Alert>
              )}

              {isLoadingOrders ? (
                <div className="space-y-3" aria-busy="true">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between py-3"
                    >
                      <div className="flex items-center gap-3">
                        <Skeleton className="size-10 rounded-xl" />
                        <div className="space-y-1.5">
                          <Skeleton className="h-3.5 w-40" />
                          <Skeleton className="h-3 w-28" />
                        </div>
                      </div>
                      <Skeleton className="h-4 w-20" />
                    </div>
                  ))}
                </div>
              ) : groupedOrders.length === 0 && !ordersError ? (
                <EmptyState
                  icon={KeyRound}
                  title="No VPN orders yet"
                  description="Your purchased VPN subscriptions and encrypted credential logs will appear here."
                  action={
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setActiveTab("plans")}
                      className="rounded-lg text-xs font-semibold"
                    >
                      Browse VPN Plans
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-5" data-testid="vpn-orders-date-list">
                  {groupedOrders.map((group) => (
                    <div key={group.label} className="space-y-1.5">
                      <div className="flex items-center justify-between px-1 py-1">
                        <h2 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                          {group.label}
                        </h2>
                        <span className="text-muted-foreground text-[11px]">
                          {group.items.length}{" "}
                          {group.items.length === 1 ? "order" : "orders"}
                        </span>
                      </div>

                      <div className="divide-border/70 divide-y">
                        {group.items.map((order) => (
                          <VpnOrderRow
                            key={order.id}
                            order={order}
                            onSelect={() => {
                              setSelectedOrder(order);
                              setIsRevealOpen(true);
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  ))}

                  {ordersMeta && ordersMeta.last_page > 1 && (
                    <div className="border-border flex items-center justify-between border-t pt-4">
                      <span className="text-muted-foreground text-xs">
                        Page {ordersMeta.current_page} of {ordersMeta.last_page}
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={ordersMeta.current_page <= 1}
                          onClick={() =>
                            setOrdersPage((p) => Math.max(1, p - 1))
                          }
                          className="h-8 gap-1 rounded-lg px-2.5 text-xs"
                        >
                          <ChevronLeft className="size-3.5" />
                          Previous
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={
                            ordersMeta.current_page >= ordersMeta.last_page
                          }
                          onClick={() => setOrdersPage((p) => p + 1)}
                          className="h-8 gap-1 rounded-lg px-2.5 text-xs"
                        >
                          Next
                          <ChevronRight className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}
        </>
      )}

      {/* Purchase Confirmation Modal */}
      <VpnPurchaseModal
        plan={selectedPlan}
        open={isPurchaseOpen}
        onOpenChange={setIsPurchaseOpen}
        walletBalanceKobo={walletBalanceKobo}
        accountEmail={authUser?.email ?? null}
        onOrderCreated={handleOrderCreated}
        onOutOfStock={() => void loadPlans()}
        onServiceUnavailable={handleApiError}
      />

      {/* Order Details & Audited Reveal Modal */}
      <VpnOrderRevealModal
        order={selectedOrder}
        open={isRevealOpen}
        onOpenChange={setIsRevealOpen}
        onOrderRevealed={handleOrderRevealed}
      />
    </div>
  );
}

function VpnPlanCard({
  plan,
  onSelect,
}: {
  plan: VpnPlan;
  onSelect: () => void;
}) {
  const isProvider = plan.fulfillment_type === "provider";
  const isOutOfStock = !plan.in_stock;

  return (
    <article
      data-testid={`vpn-plan-card-${plan.slug}`}
      className={cn(
        "border-border bg-card flex flex-col justify-between gap-4 rounded-2xl border p-5 shadow-2xs transition-[border-color,box-shadow] duration-200",
        isOutOfStock ? "opacity-75" : "hover:border-border-strong hover:shadow-xs"
      )}
    >
      <div className="space-y-3">
        {/* Top Row: Brand & Delivery Mode */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold">
            <ShieldCheck
              className="size-3.5"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
            {formatVpnBrand(plan.brand)}
          </span>

          <span className="text-muted-foreground inline-flex items-center gap-1 text-[11px] font-medium">
            {isProvider ? (
              <>
                <Mail
                  className="size-3.5"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>Email delivery</span>
              </>
            ) : (
              <>
                <KeyRound
                  className="size-3.5"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>Instant credentials</span>
              </>
            )}
          </span>
        </div>

        {/* Plan Name & Description */}
        <div className="space-y-1">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-foreground text-base font-bold tracking-tight">
              {plan.name}
            </h2>
            <span className="text-muted-foreground shrink-0 text-xs font-medium">
              {plan.duration_label}
            </span>
          </div>
          {plan.description && (
            <p className="text-muted-foreground text-xs leading-relaxed">
              {plan.description}
            </p>
          )}
        </div>

        {/* Optional Features List */}
        {Array.isArray(plan.features) && plan.features.length > 0 && (
          <ul className="space-y-1 pt-0.5 text-xs">
            {plan.features.slice(0, 4).map((feature, idx) => (
              <li
                key={idx}
                className="text-muted-foreground flex items-start gap-1.5"
              >
                <Check
                  className="text-success mt-0.5 size-3.5 shrink-0"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Bottom Row: Price, Stock & CTA */}
      <div className="border-border/70 flex items-center justify-between gap-3 border-t pt-4">
        <div className="min-w-0">
          <div className="text-foreground font-mono text-lg font-bold tracking-tight tabular-nums sm:text-xl">
            {formatCurrency(plan.price_kobo, "NGN")}
          </div>
          <p className="text-muted-foreground text-[11px]">
            {isOutOfStock ? (
              <span className="text-destructive font-medium">Out of stock</span>
            ) : plan.fulfillment_type === "stock" &&
              plan.available_stock !== null ? (
              <span>{plan.available_stock} available</span>
            ) : (
              <span>Available now</span>
            )}
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          disabled={isOutOfStock}
          onClick={onSelect}
          className="h-10 shrink-0 rounded-lg px-4 text-xs font-semibold sm:text-sm"
        >
          {isOutOfStock ? "Out of Stock" : "Buy Plan"}
        </Button>
      </div>
    </article>
  );
}

function VpnOrderRow({
  order,
  onSelect,
}: {
  order: VpnOrder;
  onSelect: () => void;
}) {
  const { ripples, triggerRipple } = useRipple(420);
  const isProvider = order.fulfillment_type === "provider";
  const timeStr = formatTimeOnly(order.created_at);
  const planTitle = order.plan?.name || order.reference;

  return (
    <button
      type="button"
      onClick={onSelect}
      onPointerDown={(e) => triggerRipple(e)}
      className="hover:bg-muted/40 focus-visible:ring-ring relative flex w-full cursor-pointer items-center justify-between gap-3 overflow-hidden rounded-lg px-1.5 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
    >
      <RippleSpans
        ripples={ripples}
        className="korak-nav-ripple bg-charcoal/10 dark:bg-primary/20 pointer-events-none absolute z-0 rounded-full"
      />
      <div className="relative z-10 flex min-w-0 items-center gap-3">
        <div className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
          {isProvider ? (
            <Mail
              className="size-4.5"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          ) : (
            <KeyRound
              className="size-4.5"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          )}
        </div>

        <div className="min-w-0">
          <p className="text-foreground truncate text-xs font-semibold sm:text-sm">
            {planTitle}
          </p>
          <p className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
            {timeStr && <span>{timeStr}</span>}
            {timeStr && <span aria-hidden="true">·</span>}
            <span
              className={cn(
                "inline-flex items-center rounded border px-1.5 py-0.2 text-[10px] font-semibold capitalize",
                getVpnStatusBadgeClass(order.status)
              )}
            >
              {order.status}
            </span>
          </p>
        </div>
      </div>

      <div className="relative z-10 shrink-0 text-right">
        <p className="text-foreground font-mono text-xs font-semibold tabular-nums sm:text-sm">
          {formatCurrency(order.amount_kobo, order.currency || "NGN")}
        </p>
        {order.has_deliverables && (
          <span className="text-primary-text mt-0.5 block text-[10px] font-semibold">
            {order.is_revealed ? "View details" : "Tap to reveal"}
          </span>
        )}
      </div>
    </button>
  );
}
