"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  Eye,
  EyeOff,
  History,
  Plus,
  RefreshCw,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { TiltCard3D } from "@/components/landing/MotionEffects";
import { Button } from "@/components/ui/button";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { formatCurrency, maskCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { MOTION_VARIANTS } from "@/lib/motion";
import type { WalletSummary } from "./api";

export interface WalletSummaryCardProps {
  wallet: WalletSummary;
  /** Optional callback when user clicks Top Up */
  onTopUpClick?: () => void;
  /** Displays a loading placeholder inside the card instead of falling back to ₦0.00 */
  isLoading?: boolean;
  /** Displays a red alert icon and "Failed to load balance" inside the card */
  isError?: boolean;
  /** Optional retry callback displayed inside the card when isError is true */
  onRetry?: () => void;
  /** Disables and animates the retry button while refetching */
  isRetrying?: boolean;
  className?: string;
}

/**
 * WalletSummaryCard.
 * Clean, fintech-style KORAK charcoal balance card with white typography,
 * balance visibility toggle, last updated timestamp, golden-yellow Fund Wallet and History actions.
 *
 * Design system rules (Doc 05):
 * - 10px radius (rounded-md), no pill shapes.
 * - Primary burgundy token (bg-primary).
 * - Lucide icons with locked 1.75 stroke width.
 * - Near-zero shadows.
 */
export function WalletSummaryCard({
  wallet,
  onTopUpClick,
  isLoading = false,
  isError = false,
  onRetry,
  isRetrying = false,
  className,
}: WalletSummaryCardProps) {
  const [isMasked, setIsMasked] = React.useState(false);

  const toggleMask = () => {
    setIsMasked((prev) => !prev);
  };

  const displayBalance = isMasked
    ? maskCurrency(wallet.currency)
    : formatCurrency(wallet.balance, wallet.currency);

  const updatedTimeLabel = React.useMemo(() => {
    if (isMasked) return "••••";
    if (!wallet.updated_at) return null;
    try {
      const d = new Date(wallet.updated_at);
      if (isNaN(d.getTime())) return null;

      const timeStr = d.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });

      const now = new Date();
      const startOfToday = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      );
      const startOfTarget = new Date(
        d.getFullYear(),
        d.getMonth(),
        d.getDate()
      );
      const diffDays = Math.round(
        (startOfToday.getTime() - startOfTarget.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (diffDays === 0) {
        return `today at ${timeStr}`;
      }
      if (diffDays === 1) {
        return `yesterday at ${timeStr}`;
      }

      const dateStr = d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        ...(d.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {}),
      });

      return `on ${dateStr} at ${timeStr}`;
    } catch {
      return null;
    }
  }, [wallet.updated_at, isMasked]);

  return (
    <TiltCard3D
      enableRipple={false}
      className={cn(
        "bg-charcoal text-white relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-[22px] border border-white/15 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.16)] sm:p-7",
        className
      )}
    >
      <div
        className="relative flex flex-1 flex-col justify-between"
        data-testid="wallet-summary-card"
      >
        {/* Subtle ambient gold glow orb */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-16 size-56 rounded-full bg-primary/15 blur-3xl"
        />
        {/* Decorative refined concentric circular watermark */}
        <svg
        className="pointer-events-none absolute -right-10 -bottom-14 h-64 w-64 select-none text-white sm:h-72 sm:w-72"
        viewBox="0 0 300 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <radialGradient
            id="wallet-card-radial"
            cx="150"
            cy="150"
            r="150"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="white" stopOpacity="0.08" />
            <stop offset="60%" stopColor="white" stopOpacity="0.03" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient radial glow */}
        <circle cx="150" cy="150" r="140" fill="url(#wallet-card-radial)" />

        {/* Delicate concentric precision rings */}
        <circle
          cx="150"
          cy="150"
          r="30"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeOpacity="0.16"
        />
        <circle
          cx="150"
          cy="150"
          r="60"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeOpacity="0.13"
        />
        <circle
          cx="150"
          cy="150"
          r="90"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeOpacity="0.10"
        />
        <circle
          cx="150"
          cy="150"
          r="120"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeOpacity="0.07"
        />
        <circle
          cx="150"
          cy="150"
          r="150"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeOpacity="0.05"
        />
        <circle
          cx="150"
          cy="150"
          r="180"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeOpacity="0.03"
        />
      </svg>

      {/* Top Header Row */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        {/* Left: Icon & Label */}
        <div className="flex items-center gap-2">
          <Wallet
            className="size-4 shrink-0 text-primary"
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
          <span className="text-xs font-semibold tracking-wider text-white/90 uppercase select-none">
            Available Balance
          </span>
          <span className="sr-only">Wallet Balance</span>
        </div>

        {/* Right: NGN Currency Badge + Visibility Toggle */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-[5px] border border-white/20 bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-white select-none backdrop-blur-xs">
            {wallet.currency || "NGN"}
          </span>

          {!isError && !isLoading && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleMask}
              aria-label={isMasked ? "Show balance" : "Hide balance"}
              className="h-8 w-8 rounded-[5px] text-white/80 hover:bg-white/15 hover:text-white transition-colors"
            >
              {isMasked ? (
                <EyeOff
                  className="size-4"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              ) : (
                <Eye
                  className="size-4"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Middle: Current Wallet Balance & Metadata */}
      <div className="relative z-10 my-4 sm:my-5">
        {isLoading ? (
          <div className="space-y-2.5" data-testid="wallet-balance-loading">
            <div className="h-9 w-44 animate-pulse rounded-lg bg-white/15 sm:h-10 sm:w-52" />
            <div className="h-3.5 w-32 animate-pulse rounded bg-white/10" />
          </div>
        ) : isError ? (
          <div
            role="alert"
            data-testid="wallet-balance-error"
            className="flex items-start justify-between gap-3 rounded-xl border border-destructive/35 bg-destructive/15 px-3.5 py-3"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-destructive/20 text-destructive"
              >
                <AlertCircle
                  className="size-4.5"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white sm:text-base">
                  Failed to load balance
                </p>
                <p className="text-xs text-white/70">
                  Connection is slow or unavailable.
                </p>
              </div>
            </div>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                disabled={isRetrying}
                aria-label="Retry loading balance"
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  className={cn("size-3.5", isRetrying && "animate-spin")}
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>{isRetrying ? "Retrying..." : "Retry"}</span>
              </button>
            )}
          </div>
        ) : (
          <>
            <motion.div
              key={isMasked ? "masked" : "unmasked"}
              variants={MOTION_VARIANTS.balanceMask}
              initial="initial"
              animate="animate"
              className="font-sans text-3xl font-extrabold tracking-tight text-white leading-none tabular-nums sm:text-4xl"
              data-testid="wallet-balance-amount"
            >
              {displayBalance}
            </motion.div>

            {/* Timestamp */}
            {updatedTimeLabel && (
              <div className="mt-2 text-xs text-white/70">
                <span>Last updated {updatedTimeLabel}</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Action Buttons: Fund Wallet & History */}
      <div className="relative z-10 flex flex-wrap items-center gap-3">
        {onTopUpClick ? (
          <Button
            type="button"
            onClick={onTopUpClick}
            aria-label="Top up wallet"
            className="h-9 gap-1.5 rounded-lg bg-primary px-5 text-xs font-semibold leading-none text-primary-foreground shadow-none transition-colors hover:bg-primary-hover sm:text-sm"
          >
            <Plus
              className="size-4"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
            <span>Fund Wallet</span>
          </Button>
        ) : (
          <Button
            asChild
            aria-label="Top up wallet"
            className="h-9 gap-1.5 rounded-lg bg-primary px-5 text-xs font-semibold leading-none text-primary-foreground shadow-none transition-colors hover:bg-primary-hover sm:text-sm"
          >
            <Link href={ROUTES.WALLET}>
              <Plus
                className="size-4"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span>Fund Wallet</span>
            </Link>
          </Button>
        )}

        <Button
          asChild
          variant="ghost"
          aria-label="View transaction history"
          className="h-9 gap-1.5 rounded-lg border border-white/20 bg-white/10 px-4 text-xs font-medium leading-none text-white hover:bg-white/20 hover:text-white sm:text-sm"
        >
          <Link href={ROUTES.TRANSACTIONS}>
            <History
              className="size-3.5 text-white/80"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
            <span>History</span>
          </Link>
        </Button>
      </div>
      </div>
    </TiltCard3D>
  );
}
