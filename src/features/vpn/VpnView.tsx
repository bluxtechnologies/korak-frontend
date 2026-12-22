"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Mail,
  RefreshCw,
  Shield,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { RippleSpans, useRipple } from "@/components/ui/ripple";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { ServiceUnavailable } from "@/components/shared/ServiceUnavailable";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { formatCurrency } from "@/lib/formatters";
import type { PaginationMeta } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { useServiceAvailability } from "@/features/services";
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
 * Clean, classic, app-like VPN catalog & orders directory.
 * Tapping a plan opens its dedicated details & checkout route (`/vpn/[slug]`).
 */
export function VpnView({
  initialTab = "plans",
  initialPlans,
  initialOrders,
  initialOrdersMeta,
  className,
}: VpnViewProps) {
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

  // Order detail modal state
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

  const groupedPlans = React.useMemo(() => {
    const groups: { brandKey: string; label: string; items: VpnPlan[] }[] = [];
    const map = new Map<string, VpnPlan[]>();

    for (const plan of filteredPlans) {
      const key = plan.brand.trim().toLowerCase() || "other";
      const existing = map.get(key);
      if (existing) {
        existing.push(plan);
      } else {
        const list = [plan];
        map.set(key, list);
        groups.push({
          brandKey: key,
          label: formatVpnBrand(plan.brand),
          items: list,
        });
      }
    }
    return groups;
  }, [filteredPlans]);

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
  const totalOrdersCount = ordersMeta?.total ?? orders.length;

  return (
    <div className={cn("space-y-5", className)} data-testid="vpn-view">
      {/* 1. Clean Subpage Header */}
      <SubpageHeader
        title="VPN Subscriptions"
        fallbackHref={ROUTES.SERVICES}
        backLabel="Back to Services"
        rightAction={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleRefresh}
            disabled={isRefreshing}
            aria-label="Refresh VPN data"
            className="text-muted-foreground hover:text-foreground size-10 rounded-full"
          >
            <RefreshCw
              className={cn("size-4.5", isRefreshing && "animate-spin")}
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
          {/* 2. Classic Underline Navigation Tabs */}
          <div
            role="tablist"
            aria-label="VPN view switcher"
            className="border-border grid grid-cols-2 border-b"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "plans"}
              onClick={() => setActiveTab("plans")}
              className={cn(
                "relative flex cursor-pointer items-center justify-center gap-1.5 py-3 text-sm font-semibold transition-colors",
                activeTab === "plans"
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>Plans</span>
              {activeTab === "plans" && (
                <span
                  aria-hidden="true"
                  className="bg-primary absolute inset-x-8 bottom-0 h-[3px] rounded-t-full"
                />
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "orders"}
              onClick={() => setActiveTab("orders")}
              className={cn(
                "relative flex cursor-pointer items-center justify-center gap-1.5 py-3 text-sm font-semibold transition-colors",
                activeTab === "orders"
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>My Orders</span>
              {totalOrdersCount > 0 && (
                <span className="bg-butter text-charcoal dark:bg-primary/20 dark:text-primary inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums">
                  {totalOrdersCount}
                </span>
              )}
              {activeTab === "orders" && (
                <span
                  aria-hidden="true"
                  className="bg-primary absolute inset-x-8 bottom-0 h-[3px] rounded-t-full"
                />
              )}
            </button>
          </div>

          {/* 3. Tab Panel: VPN Plans */}
          {activeTab === "plans" ? (
            <section className="space-y-4" data-testid="vpn-plans-section">
              {/* Minimal Single-Row Brand Filter */}
              {brands.length > 1 && (
                <div
                  role="group"
                  aria-label="Filter VPN plans by brand"
                  className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedBrand("all")}
                    className={cn(
                      "shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                      selectedBrand === "all"
                        ? "bg-primary text-primary-foreground shadow-2xs"
                        : "border-border/80 bg-card text-muted-foreground hover:text-foreground border"
                    )}
                  >
                    All
                  </button>
                  {brands.map((brand) => {
                    const isSelected = selectedBrand === brand;
                    return (
                      <button
                        key={brand}
                        type="button"
                        onClick={() => setSelectedBrand(brand)}
                        className={cn(
                          "shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                          isSelected
                            ? "bg-primary text-primary-foreground shadow-2xs"
                            : "border-border/80 bg-card text-muted-foreground hover:text-foreground border"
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
                <div className="divide-border/60 divide-y" aria-busy="true">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-3 py-3.5"
                    >
                      <div className="flex items-center gap-3">
                        <Skeleton className="size-10 rounded-xl" />
                        <div className="space-y-1.5">
                          <Skeleton className="h-3.5 w-36" />
                          <Skeleton className="h-3 w-28" />
                        </div>
                      </div>
                      <Skeleton className="h-4 w-20" />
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
                <div className="space-y-5" data-testid="vpn-plans-list">
                  {groupedPlans.map((group) => (
                    <div key={group.brandKey} className="space-y-1">
                      {selectedBrand === "all" && groupedPlans.length > 1 && (
                        <div className="flex items-center justify-between px-1 py-1">
                          <h2 className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
                            {group.label}
                          </h2>
                          <span className="text-muted-foreground text-[11px] tabular-nums">
                            {group.items.length}{" "}
                            {group.items.length === 1 ? "plan" : "plans"}
                          </span>
                        </div>
                      )}

                      <div className="divide-border/60 divide-y">
                        {group.items.map((plan) => (
                          <VpnPlanRow key={plan.id} plan={plan} />
                        ))}
                      </div>
                    </div>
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
                <div className="divide-border/60 divide-y" aria-busy="true">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between py-3.5"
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
                    <div key={group.label} className="space-y-1">
                      <div className="flex items-center justify-between px-1 py-1">
                        <h2 className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
                          {group.label}
                        </h2>
                        <span className="text-muted-foreground text-[11px] tabular-nums">
                          {group.items.length}{" "}
                          {group.items.length === 1 ? "order" : "orders"}
                        </span>
                      </div>

                      <div className="divide-border/60 divide-y">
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

function VpnPlanRow({ plan }: { plan: VpnPlan }) {
  const { ripples, triggerRipple } = useRipple();
  const isProvider = plan.fulfillment_type === "provider";
  const isOutOfStock = !plan.in_stock;
  const href = `${ROUTES.VPN}/${encodeURIComponent(plan.slug)}`;

  return (
    <Link
      href={href}
      onPointerDown={triggerRipple}
      data-testid={`vpn-plan-row-${plan.slug}`}
      className={cn(
        "hover:bg-muted/45 active:bg-muted/65 focus-visible:ring-ring relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-xl px-2 py-3.5 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none sm:px-3",
        isOutOfStock && "opacity-65"
      )}
    >
      <RippleSpans ripples={ripples} />

      <div className="relative z-10 flex min-w-0 flex-1 items-center gap-3">
        <div
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            isOutOfStock
              ? "bg-muted text-muted-foreground"
              : "bg-butter text-charcoal dark:bg-primary/15 dark:text-primary"
          )}
        >
          {isProvider ? (
            <Shield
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

        <div className="min-w-0 flex-1">
          <p className="text-foreground truncate text-sm font-semibold">
            {plan.name}
          </p>
          <p className="text-muted-foreground mt-0.5 truncate text-xs">
            {plan.duration_label} ·{" "}
            {isOutOfStock
              ? "Out of stock"
              : isProvider
                ? "Email delivery"
                : "Instant credentials"}
          </p>
        </div>
      </div>

      <div className="relative z-10 flex shrink-0 items-center gap-2">
        <span
          className={cn(
            "text-sm font-bold tracking-tight tabular-nums",
            isOutOfStock ? "text-muted-foreground" : "text-foreground"
          )}
        >
          {formatCurrency(plan.price_kobo, "NGN")}
        </span>
        <ChevronRight
          className="text-muted-foreground size-4 shrink-0"
          strokeWidth={NAV_ICON_STROKE_WIDTH}
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}

function VpnOrderRow({
  order,
  onSelect,
}: {
  order: VpnOrder;
  onSelect: () => void;
}) {
  const { ripples, triggerRipple } = useRipple();
  const isProvider = order.fulfillment_type === "provider";
  const planTitle = order.plan?.name || "VPN Subscription";

  return (
    <button
      type="button"
      onClick={onSelect}
      onPointerDown={triggerRipple}
      data-testid={`vpn-order-row-${order.reference}`}
      className="hover:bg-muted/45 active:bg-muted/65 focus-visible:ring-ring relative flex w-full cursor-pointer items-center justify-between gap-3 overflow-hidden rounded-xl px-2 py-3.5 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none sm:px-3"
    >
      <RippleSpans ripples={ripples} />

      <div className="relative z-10 flex min-w-0 flex-1 items-center gap-3">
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

        <div className="min-w-0 flex-1">
          <p className="text-foreground truncate text-sm font-semibold">
            {planTitle}
          </p>
          <p className="text-muted-foreground mt-0.5 truncate text-xs">
            <span>{formatTimeOnly(order.created_at)}</span>
            <span aria-hidden="true"> · </span>
            {order.has_deliverables ? (
              <span
                className={
                  order.is_revealed
                    ? undefined
                    : "text-foreground/80 font-medium"
                }
              >
                {order.is_revealed ? "Viewed" : "Tap to reveal"}
              </span>
            ) : (
              <span className="font-mono">{order.reference}</span>
            )}
          </p>
        </div>
      </div>

      <div className="relative z-10 flex shrink-0 flex-col items-end gap-1">
        <span className="text-foreground text-sm font-bold tracking-tight tabular-nums">
          {formatCurrency(order.amount_kobo, order.currency || "NGN")}
        </span>
        <span
          className={cn(
            "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize",
            getVpnStatusBadgeClass(order.status)
          )}
        >
          {order.status}
        </span>
      </div>
    </button>
  );
}
