"use client";

import * as React from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { ErrorState, EmailVerificationBanner } from "@/components/shared";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { useOptionalAuthUser } from "@/components/layout/DashboardShell";
import { resolveRealName } from "@/features/auth/api";
import { customerApi } from "@/lib/api/customer";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { WalletSummaryCard } from "./WalletSummaryCard";
import { QuickServiceShortcuts } from "./QuickServiceShortcuts";
import { RecentTransactionsCard } from "./RecentTransactionsCard";
import { InfoPromoSwiper } from "./InfoPromoSwiper";
import { OverviewSkeleton } from "./OverviewSkeleton";
import { getOverviewData, type OverviewData, MOCK_OVERVIEW_DATA } from "./api";
import { isMockModeEnabled } from "@/lib/api/mock-mode";
import { useOptionalWallet } from "@/features/wallet";
import { useNotificationCount } from "@/features/notifications";

export interface OverviewViewProps {
  /** Optional pre-fetched data from Server Component */
  initialData?: OverviewData | null;
  /** Whether to fallback to mock fixture on 404 / endpoint pending implementation */
  enableFallbackMock?: boolean;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  if (parts[0]?.length >= 2) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return parts[0]?.toUpperCase() || "KD";
}

/**
 * OverviewView (F12).
 * 5-section mobile-first application dashboard:
 * 1. Greeting and notification bar (avatar, greeting, subtitle, notification bell — no logo)
 * 2. Stand-alone Wallet balance card (charcoal surface, yellow accents, no Need Help card beside it)
 * 3. Quick Actions (Airtime, Data, Virtual Numbers, Gift Cards + See all services)
 * 4. Recent Activity (View all + clean activity rows)
 * 5. Information and promotional swiper
 */
export function OverviewView({
  initialData,
  enableFallbackMock = false,
}: OverviewViewProps) {
  const [data, setData] = React.useState<OverviewData | null>(
    initialData ?? null
  );
  const [isLoading, setIsLoading] = React.useState<boolean>(!initialData);
  const [error, setError] = React.useState<unknown | null>(null);
  const [isRetrying, setIsRetrying] = React.useState<boolean>(false);
  const walletContext = useOptionalWallet();
  const { unreadCount } = useNotificationCount();

  const currentUser = useOptionalAuthUser();
  const currentUsername = currentUser?.username?.trim() || "";
  const resolvedContextName = currentUser ? resolveRealName(currentUser) : "";
  const initialCustomerName =
    resolvedContextName &&
    (!currentUsername ||
      resolvedContextName.toLowerCase() !== currentUsername.toLowerCase())
      ? resolvedContextName
      : "";

  const [customerName, setCustomerName] = React.useState<string>(() => {
    if (initialCustomerName) return initialCustomerName;
    if (initialData?.user) {
      const resolved = resolveRealName(initialData.user);
      if (
        resolved &&
        (!initialData.user.username ||
          resolved.toLowerCase() !== initialData.user.username.toLowerCase())
      ) {
        return resolved;
      }
    }
    return "";
  });

  const greeting = getGreeting();

  // 1. Fetch overview aggregated data
  React.useEffect(() => {
    let ignore = false;

    if (!initialData) {
      getOverviewData()
        .then((response) => {
          if (!ignore && response) {
            setData(response);
            if (!response.walletFailed && response.wallet && walletContext?.setWallet) {
              walletContext.setWallet({
                id: "w_overview",
                currency: (response.wallet.currency as "NGN") || "NGN",
                balance: response.wallet.balance,
                balance_formatted: (response.wallet.balance / 100).toFixed(2),
                created_at: response.wallet.updated_at,
                updated_at: response.wallet.updated_at,
              });
            }
            if (response.user) {
              const resolved = resolveRealName(response.user);
              if (
                resolved &&
                (!response.user.username ||
                  resolved.toLowerCase() !== response.user.username.toLowerCase())
              ) {
                setCustomerName(resolved);
              }
            }
            setIsLoading(false);
          }
        })
        .catch((err: unknown) => {
          if (!ignore) {
            if (enableFallbackMock && isMockModeEnabled()) {
              setData(MOCK_OVERVIEW_DATA);
            } else {
              setError(err);
            }
            setIsLoading(false);
          }
        });
    }

    return () => {
      ignore = true;
    };
  }, [initialData, enableFallbackMock]);

  // 2. Dynamically fetch profile if real customer name is not yet resolved
  React.useEffect(() => {
    let ignore = false;

    if (
      !initialCustomerName ||
      (currentUsername &&
        initialCustomerName.toLowerCase() === currentUsername.toLowerCase())
    ) {
      customerApi
        .getProfile()
        .then((profile) => {
          if (!ignore && profile) {
            const resolved = resolveRealName(profile);
            if (
              resolved &&
              (!profile.username ||
                resolved.toLowerCase() !== profile.username.toLowerCase())
            ) {
              setCustomerName(resolved);
            }
          }
        })
        .catch(() => {
          // Non-blocking: fail gracefully if offline or unauthenticated
        });
    }

    return () => {
      ignore = true;
    };
  }, [initialCustomerName, currentUsername]);

  const handleRetry = () => {
    setIsRetrying(true);
    if (!data) {
      setIsLoading(true);
    }
    setError(null);

    getOverviewData()
      .then((response) => {
        setData(response);
        if (!response.walletFailed && response.wallet && walletContext?.setWallet) {
          walletContext.setWallet({
            id: "w_overview",
            currency: (response.wallet.currency as "NGN") || "NGN",
            balance: response.wallet.balance,
            balance_formatted: (response.wallet.balance / 100).toFixed(2),
            created_at: response.wallet.updated_at,
            updated_at: response.wallet.updated_at,
          });
        }
      })
      .catch((err: unknown) => {
        if (enableFallbackMock && isMockModeEnabled()) {
          setData(MOCK_OVERVIEW_DATA);
        } else if (!data) {
          setError(err);
        }
      })
      .finally(() => {
        setIsLoading(false);
        setIsRetrying(false);
      });
  };

  if (isLoading) {
    return <OverviewSkeleton />;
  }

  if (error && !data) {
    return (
      <ErrorState
        title="Unable to load account overview"
        message={getSafeErrorMessage(
          error,
          "Failed to load your wallet balance and recent activity. Please try again."
        )}
        onRetry={handleRetry}
        isRetrying={isRetrying}
        className="my-8"
      />
    );
  }

  if (!data) {
    return null;
  }

  const fullDisplayName = customerName.trim() || "there";
  const firstName = fullDisplayName.split(/\s+/)[0] || "there";
  const initials = getInitials(fullDisplayName);

  return (
    <div
      className="mx-auto max-w-[960px] space-y-6 sm:space-y-7"
      data-testid="overview-view"
    >
      {/* Section 1 — Greeting and notification bar (no corporate logo) */}
      <header className="mt-1 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            aria-hidden="true"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-charcoal text-sm font-bold text-primary ring-2 ring-primary/25 select-none dark:bg-card"
          >
            {initials}
          </div>
          <div className="min-w-0">
            <h1 className="text-foreground truncate text-lg font-bold tracking-tight sm:text-2xl">
              {greeting}, {firstName}
            </h1>
            <p className="text-muted-foreground truncate text-xs sm:text-sm">
              Your digital services, all in one place.
            </p>
          </div>
        </div>

        <Link
          href={ROUTES.NOTIFICATIONS}
          aria-label={
            unreadCount > 0
              ? `Notifications (${unreadCount} unread)`
              : "Notifications"
          }
          className="relative flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <Bell className="size-5" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-4 text-primary-foreground">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Link>
      </header>

      {/* Persistent Email Verification Alert Banner */}
      <EmailVerificationBanner />

      {/* Section 2 — Stand-alone Wallet balance card */}
      <WalletSummaryCard
        wallet={data.wallet}
        isError={Boolean(data.walletFailed)}
        onRetry={handleRetry}
        isRetrying={isRetrying}
      />

      {/* Section 3 — Quick Actions */}
      <QuickServiceShortcuts />

      {/* Section 4 — Recent Activity */}
      <RecentTransactionsCard
        transactions={data.recent_transactions}
        isError={Boolean(data.transactionsFailed)}
        onRetry={handleRetry}
        isRetrying={isRetrying}
      />

      {/* Section 5 — Information and promotional swiper */}
      <InfoPromoSwiper />
    </div>
  );
}
