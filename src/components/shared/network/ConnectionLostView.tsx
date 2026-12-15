"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RefreshCw,
  WifiLow,
  WifiOff,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Button } from "@/components/ui/button";
import { showToast } from "@/components/ui/sonner";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { checkBackendHealth } from "@/lib/api/client";

export type ConnectionIssueReason = "offline" | "slow";

export interface ConnectionLostViewProps {
  initialReason?: ConnectionIssueReason;
  initialFrom?: string | null;
}

function getSafeFromPath(rawPath?: string | null): string {
  if (
    rawPath &&
    rawPath.startsWith("/") &&
    !rawPath.startsWith("//") &&
    !rawPath.startsWith("/\\") &&
    !rawPath.includes(":") &&
    !rawPath.startsWith(ROUTES.CONNECTION_LOST)
  ) {
    return rawPath;
  }
  return ROUTES.OVERVIEW;
}

/**
 * Dedicated Connection Lost & Slow Internet recovery screen (/connection-lost).
 * Also precached by public/sw.js as the branded offline fallback page for the PWA.
 * Matches Korak's clean fintech design system (Doc 05).
 */
export function ConnectionLostView({
  initialReason,
  initialFrom,
}: ConnectionLostViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawReason = initialReason ?? searchParams?.get("reason") ?? "offline";
  const reason: ConnectionIssueReason = rawReason === "slow" ? "slow" : "offline";
  const safeFrom = getSafeFromPath(initialFrom ?? searchParams?.get("from"));

  const [isOnline, setIsOnline] = React.useState<boolean>(() =>
    typeof navigator === "undefined" ? true : navigator.onLine !== false
  );
  const [isRetrying, setIsRetrying] = React.useState(false);
  const [retryFeedback, setRetryFeedback] = React.useState<string | null>(null);
  const [isRestored, setIsRestored] = React.useState(false);
  const isRetryingRef = React.useRef(false);

  const probeSameOriginInternet = React.useCallback(async (): Promise<boolean> => {
    if (typeof window === "undefined" || typeof fetch !== "function") {
      return false;
    }
    const controller =
      typeof AbortController !== "undefined" ? new AbortController() : undefined;
    const timer = controller
      ? setTimeout(() => controller.abort(), 3500)
      : undefined;
    try {
      const origin = window.location.origin;
      if (!origin || origin === "null") return false;
      const res = await fetch(`${origin}/manifest.webmanifest`, {
        method: "HEAD",
        cache: "no-store",
        signal: controller?.signal,
      });
      return res.ok;
    } catch {
      return false;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }, []);

  const verifyAndRestore = React.useCallback(
    async (silent = false) => {
      if (isRetryingRef.current) return;
      isRetryingRef.current = true;
      setIsRetrying(true);
      if (!silent) {
        setRetryFeedback(null);
      }

      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        setIsOnline(false);
        if (!silent) {
          setRetryFeedback(
            "Your device is still offline. Turn on mobile data or Wi-Fi and try again."
          );
        }
        isRetryingRef.current = false;
        setIsRetrying(false);
        return;
      }

      try {
        let reachable = false;
        try {
          await checkBackendHealth({ timeoutMs: 8000, skipNetworkMonitor: true });
          reachable = true;
        } catch {
          // If backend health probe failed (e.g. CORS/upstream restart) while device is online,
          // check real same-origin internet reachability so we never trap an online user.
          reachable = await probeSameOriginInternet();
        }

        if (!reachable) {
          throw new Error("unreachable");
        }

        setIsOnline(true);
        setIsRestored(true);
        showToast.success(
          "Connection Restored",
          "Your connection is back. Returning you to Korak Digitals."
        );
        router.replace(safeFrom);
      } catch {
        if (!silent) {
          setRetryFeedback(
            reason === "slow"
              ? "The connection is still too slow to reach Korak Digitals. Please switch networks or try again shortly."
              : "Still unable to reach Korak Digitals. Please check your internet connection and try again."
          );
        }
      } finally {
        isRetryingRef.current = false;
        setIsRetrying(false);
      }
    },
    [probeSameOriginInternet, reason, router, safeFrom]
  );

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const handleOnline = () => {
      setIsOnline(true);
      setRetryFeedback(null);
      // Automatically verify and return the user to their previous page as soon as internet returns
      void verifyAndRestore(true);
    };
    const handleOffline = () => {
      setIsOnline(false);
      setIsRestored(false);
    };

    queueMicrotask(() => {
      setIsOnline(navigator.onLine !== false);
    });
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [verifyAndRestore]);

  const handleRetry = async () => {
    await verifyAndRestore(false);
  };

  const isSlowContext = reason === "slow";
  const statusLabel = isRestored
    ? "Connection restored"
    : !isOnline
      ? "Offline"
      : isSlowContext
        ? "Slow connection"
        : "Connection interrupted";

  return (
    <div
      className="bg-background text-foreground relative flex min-h-screen flex-col justify-between p-6 sm:p-10"
      data-testid="connection-lost-view"
    >
      {/* Top header with Brand Logo & Theme Toggle */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <BrandLogo href={ROUTES.HOME} variant="full" size="sm" />
        <ThemeToggle className="border-border/70 bg-background hover:bg-muted/70 size-9 rounded-[10px] border" />
      </header>

      {/* Main Centered Recovery Card */}
      <main className="mx-auto my-auto w-full max-w-md py-10">
        <div className="border-border bg-card space-y-6 rounded-[10px] border p-6 text-center sm:p-8">
          {/* Status Icon + Text-only Badge (Doc 05: no dots inside badges) */}
          <div className="flex flex-col items-center gap-3">
            <div
              className={
                isRestored
                  ? "flex size-12 items-center justify-center rounded-[10px] border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : isSlowContext
                    ? "flex size-12 items-center justify-center rounded-[10px] border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                    : "bg-destructive/10 text-destructive border-destructive/20 flex size-12 items-center justify-center rounded-[10px] border"
              }
            >
              {isRestored ? (
                <CheckCircle2
                  className="size-6"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              ) : isSlowContext ? (
                <WifiLow
                  className="size-6"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              ) : (
                <WifiOff
                  className="size-6"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              )}
            </div>

            <span
              data-testid="connection-status-badge"
              className={
                isRestored
                  ? "rounded-[10px] border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
                  : isSlowContext
                    ? "rounded-[10px] border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-300"
                    : "border-destructive/30 bg-destructive/10 text-destructive rounded-[10px] border px-2.5 py-0.5 text-xs font-semibold"
              }
            >
              {statusLabel}
            </span>
          </div>

          {/* Context Heading & Explanation */}
          <div className="space-y-2">
            <h1 className="text-foreground text-2xl font-bold tracking-tight">
              {isSlowContext ? "Slow internet detected" : "Connection lost"}
            </h1>
            <p className="text-muted-foreground text-sm leading-relaxed text-pretty">
              {isSlowContext
                ? "Your connection is taking too long to reach Korak Digitals. To keep your wallet and payments safe, we paused this request until your connection improves."
                : "You appear to be offline or disconnected from the internet. Check your mobile data or Wi-Fi connection and try again."}
            </p>
          </div>

          {/* Retry failure inline alert */}
          {retryFeedback && (
            <div
              role="alert"
              data-testid="connection-retry-alert"
              className="border-destructive/30 bg-destructive/10 text-destructive flex items-start gap-2.5 rounded-[10px] border p-3 text-left text-xs leading-relaxed"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span>{retryFeedback}</span>
            </div>
          )}

          {/* Quick Troubleshooting Context */}
          <div className="border-border bg-muted/40 space-y-2 rounded-[10px] border p-4 text-left">
            <p className="text-foreground text-xs font-semibold">
              Things to check
            </p>
            <ul className="text-muted-foreground space-y-1.5 text-xs leading-relaxed">
              <li>• Confirm mobile data or Wi-Fi is turned on and has signal.</li>
              <li>• Try switching between Wi-Fi and mobile data if congested.</li>
              <li>• Pause any unstable VPN or proxy and tap Try again.</li>
            </ul>
          </div>

          {/* Recovery Actions */}
          <div className="space-y-2.5 pt-1">
            <Button
              type="button"
              onClick={() => void handleRetry()}
              disabled={isRetrying}
              className="bg-primary text-primary-foreground hover:bg-primary/90 h-11 w-full rounded-[10px] text-sm font-semibold"
            >
              {isRetrying ? (
                <>
                  <Loader2
                    className="mr-1.5 size-4 animate-spin"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span>Checking connection...</span>
                </>
              ) : (
                <>
                  <RefreshCw
                    className="mr-1.5 size-4"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span>Try again</span>
                </>
              )}
            </Button>

            {isOnline && (
              <Button
                asChild
                variant="outline"
                className="border-border hover:bg-muted/60 h-10 w-full rounded-[10px] text-sm font-medium"
              >
                <Link href={safeFrom}>
                  <span>{isSlowContext ? "Continue anyway" : "Return to previous page"}</span>
                  <ArrowRight
                    className="ml-1.5 size-4"
                    strokeWidth={NAV_ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                </Link>
              </Button>
            )}

            <Link
              href={ROUTES.HOME}
              className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-block pt-1 text-xs font-medium transition-colors focus-visible:ring-1 focus-visible:outline-none"
            >
              Return to home
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-muted-foreground text-center text-xs">
        &copy; 2026 Korak Digitals. All rights reserved.
      </footer>
    </div>
  );
}
