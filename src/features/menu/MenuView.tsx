"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { showToast } from "@/components/ui/sonner";
import {
  AlertCircle,
  Bell,
  ChevronRight,
  Download,
  HelpCircle,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageSquareText,
  Package,
  ReceiptText,
  RefreshCw,
  Settings,
  ShieldCheck,
  Smartphone,
  UserRound,
  Wallet,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { Button } from "@/components/ui/button";
import { RippleSpans, useRipple } from "@/components/ui/ripple";
import { PageContainer } from "@/components/layout/PageContainer";
import { PageHeader } from "@/components/layout/PageHeader";
import { useAuthUser } from "@/components/layout/DashboardShell";
import { ThemeModeSwitcher } from "@/components/shared/ThemeModeSwitcher";
import { useOptionalPwaInstall } from "@/components/shared/pwa";
import { logout } from "@/features/auth/api";
import { fetchAllServicesStatus } from "@/features/services";
import { useOptionalWallet } from "@/features/wallet";
import { cn } from "@/lib/utils";

function getUserInitials(name?: string): string {
  if (!name || !name.trim()) return "";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 1).toUpperCase();
  }
  return `${parts[0].slice(0, 1)}${parts[parts.length - 1].slice(0, 1)}`.toUpperCase();
}

export interface MenuViewProps {
  walletBalance?: string;
  className?: string;
}

/**
 * MenuView Component (F5.5).
 * Native-app-style full menu page providing mobile-first navigation across all
 * services and account actions. Replaces modal drawers / bottom sheets on small screens.
 *
 * Design system rules (Doc 05):
 * - 10px radius (rounded-md), no pill shapes.
 * - 1px neutral borders (border-border).
 * - Lucide icons with locked 1.75 stroke width.
 * - No status dots or heavy shadows.
 */
export function MenuView({
  walletBalance,
  className,
}: MenuViewProps) {
  const user = useAuthUser();
  const walletCtx = useOptionalWallet();
  const router = useRouter();
  const pwa = useOptionalPwaInstall();
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const [inactiveCodes, setInactiveCodes] = React.useState<Record<string, boolean>>({});
  const isWalletLoading = !walletBalance && Boolean(walletCtx?.isLoading && !walletCtx.wallet);
  const isWalletError = !walletBalance && Boolean(walletCtx?.hasError && !walletCtx.wallet);
  const resolvedWalletBalance = walletBalance ?? walletCtx?.balanceFormatted ?? "₦0.00";

  React.useEffect(() => {
    let ignore = false;
    fetchAllServicesStatus()
      .then((list) => {
        if (ignore) return;
        const map: Record<string, boolean> = {};
        for (const srv of list) {
          if (srv.is_active === false) {
            map[srv.code] = true;
          }
        }
        setInactiveCodes(map);
      })
      .catch(() => {
        // Non-blocking: keep menu usable if /api/v1/services is unreachable
      });
    return () => {
      ignore = true;
    };
  }, []);

  const initials = getUserInitials(user?.name || user?.username);
  const displayName = user?.name || user?.username || "Account";
  const displaySecondary =
    user?.email || (user?.username ? `@${user.username}` : undefined);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      showToast.success(
        "Signed Out",
        "You have been successfully signed out of your account."
      );
    } catch {
      showToast.error(
        "Session Ended",
        "Your session has ended. Please sign in again to continue."
      );
    } finally {
      router.push(ROUTES.LOGIN);
    }
  };

  const services: Array<{
    label: string;
    description: string;
    href: string;
    icon: typeof LayoutDashboard;
    serviceCode?: string;
  }> = [
    {
      label: "Dashboard",
      description: "Overview and quick shortcuts",
      href: ROUTES.DASHBOARD,
      icon: LayoutDashboard,
    },
    {
      label: "Airtime",
      description: "Recharge any network",
      href: ROUTES.AIRTIME,
      icon: Smartphone,
      serviceCode: "airtime",
    },
    {
      label: "Mobile Data",
      description: "Data bundles and subscriptions",
      href: ROUTES.DATA,
      icon: Wifi,
      serviceCode: "data",
    },
    {
      label: "Numbers Activation",
      description: "Virtual numbers for verification",
      href: ROUTES.NUMBERS,
      icon: MessageSquareText,
      serviceCode: "sms",
    },
    {
      label: "Orders",
      description: "Track and review past orders",
      href: ROUTES.ORDERS,
      icon: Package,
    },
    {
      label: "Transactions",
      description: "History and payment receipts",
      href: ROUTES.TRANSACTIONS,
      icon: ReceiptText,
    },
    {
      label: "VPN Service",
      description: "Secure WireGuard configs",
      href: ROUTES.VPN,
      icon: ShieldCheck,
    },
  ];

  const accountLinks = [
    {
      label: "Profile",
      description: "Personal info and security credentials",
      href: ROUTES.PROFILE,
      icon: UserRound,
    },
    {
      label: "Settings",
      description: "App preferences and password",
      href: ROUTES.SETTINGS,
      icon: Settings,
    },
    {
      label: "Notifications",
      description: "System alerts and receipts",
      href: ROUTES.NOTIFICATIONS,
      icon: Bell,
    },
    {
      label: "Support",
      description: "Help center and FAQs",
      href: ROUTES.SUPPORT,
      icon: HelpCircle,
    },
  ];

  return (
    <PageContainer maxWidth="narrow" className={cn("space-y-6 pb-24", className)}>
      <PageHeader
        title="Menu"
        description="All digital services and account navigation."
        bordered={false}
      />

      {/* Customer Identity Card */}
      <div className="border-border bg-card flex items-center justify-between gap-4 rounded-md border p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div
            aria-hidden="true"
            className="bg-primary text-primary-foreground flex size-12 shrink-0 items-center justify-center rounded-[5px] text-sm font-semibold"
          >
            {initials || (
              <UserRound
                className="size-6 text-white"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
              />
            )}
          </div>
          <div className="min-w-0 space-y-0.5">
            <h2 className="text-foreground truncate text-base font-semibold">
              {displayName}
            </h2>
            {displaySecondary && (
              <p className="text-muted-foreground truncate text-xs">
                {displaySecondary}
              </p>
            )}
          </div>
        </div>

        <Button asChild variant="outline" size="sm" className="shrink-0 rounded-md">
          <Link href={ROUTES.PROFILE}>View Profile</Link>
        </Button>
      </div>

      {/* Wallet Balance Card */}
      <div className="border-border bg-muted/40 flex items-center justify-between gap-3 rounded-md border p-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-md border",
              isWalletError
                ? "border-destructive-border bg-destructive-surface text-destructive"
                : "border-border bg-card text-muted-foreground"
            )}
          >
            {isWalletError ? (
              <AlertCircle
                className="size-4.5"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            ) : (
              <Wallet
                className="size-4.5"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-muted-foreground text-xs font-normal">Wallet Balance</p>
            {isWalletLoading ? (
              <span
                aria-label="Loading wallet balance"
                className="bg-muted mt-0.5 inline-block h-4 w-20 animate-pulse rounded"
              />
            ) : isWalletError ? (
              <p
                role="alert"
                className="text-destructive truncate text-xs font-semibold sm:text-sm"
              >
                Failed to load balance
              </p>
            ) : (
              <p className="text-foreground text-sm font-semibold tabular-nums">
                {resolvedWalletBalance}
              </p>
            )}
          </div>
        </div>
        {isWalletError && walletCtx ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void walletCtx.refreshWallet()}
            className="text-destructive hover:text-destructive shrink-0 gap-1 text-xs font-medium"
          >
            <RefreshCw className="size-3.5" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
            <span>Retry</span>
          </Button>
        ) : (
          <Button asChild variant="ghost" size="sm" className="text-primary hover:text-primary shrink-0 gap-1 text-xs font-medium">
            <Link href={ROUTES.WALLET}>
              <span>View Wallet</span>
              <ChevronRight className="size-3.5" strokeWidth={NAV_ICON_STROKE_WIDTH} />
            </Link>
          </Button>
        )}
      </div>

      {/* Digital Services Section */}
      <div className="space-y-2">
        <h3 className="text-muted-foreground px-1 text-xs font-semibold uppercase tracking-wider">
          Services
        </h3>
        <div className="border-border bg-card divide-border divide-y overflow-hidden rounded-xl border">
          {services.map((item) => (
            <MenuLinkRow
              key={item.label}
              href={item.href}
              icon={item.icon}
              label={item.label}
              description={item.description}
              badge={
                item.serviceCode && inactiveCodes[item.serviceCode]
                  ? "Maintenance"
                  : undefined
              }
            />
          ))}
        </div>
      </div>

      {/* Account & Settings Section */}
      <div className="space-y-2">
        <h3 className="text-muted-foreground px-1 text-xs font-semibold uppercase tracking-wider">
          Account & Preferences
        </h3>
        <div className="border-border bg-card divide-border divide-y overflow-hidden rounded-xl border">
          {accountLinks.map((item) => (
            <MenuLinkRow
              key={item.label}
              href={item.href}
              icon={item.icon}
              label={item.label}
              description={item.description}
            />
          ))}

          {/* Add to Home Screen persistent action (hidden once installed) */}
          {pwa?.canOfferInstall && !pwa.isInstalled && (
            <button
              type="button"
              onClick={() => void pwa.promptInstall()}
              className="hover:bg-muted/50 focus-visible:ring-ring flex w-full items-center justify-between gap-3 p-3.5 text-left transition-colors focus-visible:ring-1 focus-visible:outline-none cursor-pointer"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="border-primary/30 bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex size-9 shrink-0 items-center justify-center rounded-lg border">
                  <Download
                    className="size-4.5 shrink-0"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-foreground truncate text-sm font-medium">
                    Add to Home Screen
                  </p>
                  <p className="text-muted-foreground truncate text-xs">
                    Install Korak Digitals for quick app-like access
                  </p>
                </div>
              </div>
              <ChevronRight
                className="text-muted-foreground size-4 shrink-0"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </button>
          )}

          {/* Appearance Selector (Light / Dark / System) */}
          <div className="space-y-2.5 p-3.5">
            <div>
              <p className="text-foreground text-sm font-medium">Appearance</p>
              <p className="text-muted-foreground text-xs">
                Choose light, dark, or match your device setting
              </p>
            </div>
            <ThemeModeSwitcher />
          </div>
        </div>
      </div>

      {/* Sign Out Action */}
      <div className="pt-2">
        <Button
          type="button"
          variant="outline"
          disabled={isLoggingOut}
          onClick={handleLogout}
          className="border-border hover:border-destructive/30 hover:bg-destructive-surface text-destructive hover:text-destructive h-11 w-full justify-center gap-2 rounded-lg font-medium"
        >
          {isLoggingOut ? (
            <Loader2
              className="size-4 animate-spin"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          ) : (
            <LogOut
              className="size-4"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          )}
          <span>{isLoggingOut ? "Signing out..." : "Log out"}</span>
        </Button>
      </div>
    </PageContainer>
  );
}

function MenuLinkRow({
  href,
  icon: Icon,
  label,
  description,
  badge,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  description: string;
  badge?: string;
}) {
  const { ripples, triggerRipple } = useRipple(420);

  return (
    <Link
      href={href}
      onPointerDown={(e) => triggerRipple(e)}
      className="hover:bg-muted/50 focus-visible:ring-ring relative flex items-center justify-between gap-3 overflow-hidden p-3.5 transition-colors active:opacity-90 focus-visible:ring-1 focus-visible:outline-none"
    >
      <RippleSpans
        ripples={ripples}
        className="korak-nav-ripple bg-charcoal/10 dark:bg-primary/20 pointer-events-none absolute z-0 rounded-full"
      />
      <div className="relative z-10 flex min-w-0 items-center gap-3">
        <div className="border-border bg-muted/50 flex size-9 shrink-0 items-center justify-center rounded-lg border">
          <Icon
            className="text-foreground size-4.5 shrink-0"
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-foreground truncate text-sm font-medium">
              {label}
            </p>
            {badge && (
              <span className="border-warning-border bg-warning-surface text-warning rounded border px-1.5 py-0.5 text-[10px] font-semibold leading-none">
                {badge}
              </span>
            )}
          </div>
          <p className="text-muted-foreground truncate text-xs">
            {description}
          </p>
        </div>
      </div>
      <ChevronRight
        className="text-muted-foreground relative z-10 size-4 shrink-0"
        strokeWidth={NAV_ICON_STROKE_WIDTH}
        aria-hidden="true"
      />
    </Link>
  );
}
