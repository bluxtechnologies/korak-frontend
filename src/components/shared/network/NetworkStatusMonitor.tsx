"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Loader2, WifiOff, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { showToast } from "@/components/ui/sonner";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { checkBackendHealth } from "@/lib/api/client";
import {
  emitNetworkRecovered,
  onConnectionLost,
  onNetworkRecovered,
  onNetworkSlow,
} from "@/lib/api/events";

interface NetworkInformationLike extends EventTarget {
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
}

function getNetworkConnection(): NetworkInformationLike | null {
  if (typeof navigator === "undefined") return null;
  const nav = navigator as Navigator & {
    connection?: NetworkInformationLike;
    mozConnection?: NetworkInformationLike;
    webkitConnection?: NetworkInformationLike;
  };
  return nav.connection || nav.mozConnection || nav.webkitConnection || null;
}

export function isConnectionReportedSlow(
  conn: NetworkInformationLike | null
): boolean {
  if (!conn) return false;
  if (conn.effectiveType === "slow-2g") {
    return true;
  }
  if (typeof conn.rtt === "number" && conn.rtt > 3500) {
    return true;
  }
  return false;
}

const RESTORED_TOAST_ID = "korak-network-restored";

/**
 * Global NetworkStatusMonitor.
 * Preserves the user's current page, route, and form state during network interruptions:
 * - Connection interrupted / Reconnecting: non-dismissible blocking overlay with a dimmed
 *   backdrop and horizontal alert (`[Icon] Title + message [Retry]`).
 * - Slow connection: non-blocking floating horizontal alert banner.
 * - Connection restored: subtle success feedback and automatic return to normal interaction.
 */
export function NetworkStatusMonitor() {
  const pathname = usePathname();
  const isOnConnectionLostPage = pathname === ROUTES.CONNECTION_LOST;

  const [isInterrupted, setIsInterrupted] = React.useState(false);
  const [interruptedReason, setInterruptedReason] = React.useState<
    "offline" | "slow"
  >("offline");
  const [isRetrying, setIsRetrying] = React.useState(false);
  const [retryFeedback, setRetryFeedback] = React.useState<string | null>(null);

  const [isSlow, setIsSlow] = React.useState(false);
  const [isSlowDismissed, setIsSlowDismissed] = React.useState(false);

  const isRetryingRef = React.useRef(false);
  const isInterruptedRef = React.useRef(false);
  const isSlowRef = React.useRef(false);
  const retryButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    isInterruptedRef.current = isInterrupted;
  }, [isInterrupted]);

  React.useEffect(() => {
    isSlowRef.current = isSlow;
  }, [isSlow]);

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

  const verifyConnection = React.useCallback(
    async (silent = false) => {
      if (isRetryingRef.current) return;
      isRetryingRef.current = true;
      setIsRetrying(true);
      if (!silent) {
        setRetryFeedback(null);
      }

      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        if (!silent) {
          setRetryFeedback(
            "Your device is still offline. Check your internet connection and try again."
          );
        }
        isRetryingRef.current = false;
        setIsRetrying(false);
        return;
      }

      try {
        let reachable = false;
        try {
          await checkBackendHealth({
            timeoutMs: 8000,
            skipNetworkMonitor: true,
          });
          reachable = true;
        } catch {
          reachable = await probeSameOriginInternet();
        }

        if (
          !reachable ||
          (typeof navigator !== "undefined" && navigator.onLine === false)
        ) {
          throw new Error("unreachable");
        }

        const wasDisrupted = isInterruptedRef.current || isSlowRef.current;

        isInterruptedRef.current = false;
        isSlowRef.current = false;
        setIsInterrupted(false);
        setRetryFeedback(null);
        setIsSlow(false);
        setIsSlowDismissed(false);
        emitNetworkRecovered();

        const isTabVisible =
          typeof document === "undefined" ||
          document.visibilityState !== "hidden";

        if (wasDisrupted && isTabVisible) {
          showToast.success(
            "Connection restored",
            "You're back online. You can continue where you left off.",
            { id: RESTORED_TOAST_ID, duration: 3500 }
          );
        }
      } catch {
        if (!silent) {
          setRetryFeedback(
            interruptedReason === "slow"
              ? "The connection is still too slow to reach the server. Please try again."
              : "Still unable to connect. Check your internet connection and try again."
          );
        }
      } finally {
        isRetryingRef.current = false;
        setIsRetrying(false);
      }
    },
    [interruptedReason, probeSameOriginInternet]
  );

  // 1. Browser Network Information API + online/offline listeners
  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const conn = getNetworkConnection();
    if (isConnectionReportedSlow(conn)) {
      queueMicrotask(() => {
        setIsSlow(true);
      });
    }

    const handleConnectionChange = () => {
      if (isConnectionReportedSlow(conn)) {
        setIsSlow(true);
      } else {
        setIsSlow(false);
        setIsSlowDismissed(false);
      }
    };

    const handleOffline = () => {
      showToast.dismiss(RESTORED_TOAST_ID);
      isInterruptedRef.current = true;
      setInterruptedReason("offline");
      setRetryFeedback(null);
      setIsInterrupted(true);
    };

    const handleOnline = () => {
      if (!isConnectionReportedSlow(conn)) {
        isSlowRef.current = false;
        setIsSlow(false);
        setIsSlowDismissed(false);
      }
      if (isInterruptedRef.current) {
        void verifyConnection(true);
      }
    };

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        isInterruptedRef.current &&
        (typeof navigator === "undefined" || navigator.onLine !== false)
      ) {
        void verifyConnection(true);
      }
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    conn?.addEventListener?.("change", handleConnectionChange);

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      queueMicrotask(() => {
        showToast.dismiss(RESTORED_TOAST_ID);
        isInterruptedRef.current = true;
        setInterruptedReason("offline");
        setIsInterrupted(true);
      });
    }

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      conn?.removeEventListener?.("change", handleConnectionChange);
    };
  }, [verifyConnection]);

  // 2. Real apiClient latency & connection failure telemetry
  React.useEffect(() => {
    const unsubSlow = onNetworkSlow(() => {
      setIsSlow(true);
    });

    const unsubRecovered = onNetworkRecovered(() => {
      const conn = getNetworkConnection();
      if (!isConnectionReportedSlow(conn)) {
        setIsSlow(false);
        setIsSlowDismissed(false);
      }
    });

    const unsubLost = onConnectionLost((payload) => {
      showToast.dismiss(RESTORED_TOAST_ID);
      isInterruptedRef.current = true;
      setInterruptedReason(payload.reason);
      setRetryFeedback(null);
      setIsInterrupted(true);
    });

    return () => {
      unsubSlow();
      unsubRecovered();
      unsubLost();
    };
  }, []);

  // 3. Focus management & Escape prevention while blocking overlay is active
  React.useEffect(() => {
    if (!isInterrupted || isOnConnectionLostPage) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const focusTimer = window.setTimeout(() => {
      retryButtonRef.current?.focus();
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      if (e.key === "Tab") {
        e.preventDefault();
        retryButtonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown, true);
      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [isInterrupted, isOnConnectionLostPage]);

  if (isOnConnectionLostPage) {
    return null;
  }

  // A. Blocking overlay for Connection Interrupted / Reconnecting
  if (isInterrupted) {
    const title = isRetrying
      ? "Reconnecting…"
      : interruptedReason === "slow"
        ? "Connection timed out"
        : "Connection interrupted";

    const message =
      retryFeedback ??
      (isRetrying
        ? "Checking your connection to Korak Digitals."
        : "Check your internet connection and try again.");

    return (
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="korak-network-alert-title"
        aria-describedby="korak-network-alert-desc"
        data-testid="network-interrupted-overlay"
        className="bg-charcoal/45 fixed inset-0 z-[70] flex items-start justify-center px-4 pt-6 backdrop-blur-[2px] sm:pt-10 dark:bg-black/65"
        onClick={(e) => e.stopPropagation()}
      >
        <NetworkAlertCard
          tone="destructive"
          icon={
            isRetrying ? (
              <Loader2
                className="size-5 animate-spin"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
              />
            ) : (
              <WifiOff
                className="size-5"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
              />
            )
          }
          title={title}
          message={message}
          titleId="korak-network-alert-title"
          descId="korak-network-alert-desc"
          action={
            <Button
              ref={retryButtonRef}
              type="button"
              size="sm"
              disabled={isRetrying}
              isLoading={isRetrying}
              onClick={() => void verifyConnection(false)}
              aria-label={isRetrying ? "Reconnecting" : "Retry connection"}
              className="h-10 shrink-0 rounded-lg px-4 text-xs font-semibold sm:text-sm"
            >
              {isRetrying ? "Retrying" : "Retry"}
            </Button>
          }
        />
      </div>
    );
  }

  // B. Non-blocking floating horizontal alert for Slow Connection (matches Connection Interrupted card design)
  if (!isSlow || isSlowDismissed) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="slow-internet-bar"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex justify-center px-4 pt-6 sm:pt-10"
    >
      <NetworkAlertCard
        tone="warning"
        icon={
          isRetrying ? (
            <Loader2
              className="size-5 animate-spin"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
            />
          ) : (
            <WifiOff
              className="size-5"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
            />
          )
        }
        title="Slow connection detected"
        message={retryFeedback ?? "Requests may take longer than usual."}
        className="pointer-events-auto"
        action={
          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              size="sm"
              disabled={isRetrying}
              isLoading={isRetrying}
              onClick={() => void verifyConnection(false)}
              className="h-10 shrink-0 rounded-lg px-4 text-xs font-semibold sm:text-sm"
            >
              {isRetrying ? "Checking" : "Check"}
            </Button>
            <button
              type="button"
              onClick={() => setIsSlowDismissed(true)}
              aria-label="Dismiss slow internet notice"
              className="text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-ring flex size-9 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <X
                className="size-4"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </button>
          </div>
        }
      />
    </div>
  );
}

function NetworkAlertCard({
  tone,
  icon,
  title,
  message,
  action,
  titleId,
  descId,
  className,
}: {
  tone: "destructive" | "warning";
  icon: React.ReactNode;
  title: string;
  message: string;
  action: React.ReactNode;
  titleId?: string;
  descId?: string;
  className?: string;
}) {
  return (
    <div
      className={`border-border bg-card text-foreground shadow-floating w-full max-w-[540px] rounded-2xl border p-4 sm:p-5 ${className ?? ""}`}
    >
      <div className="flex items-center justify-between gap-3 sm:gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <div
            aria-hidden="true"
            className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
              tone === "destructive"
                ? "bg-destructive-surface text-destructive"
                : "bg-warning-surface text-warning"
            }`}
          >
            {icon}
          </div>

          <div className="min-w-0 space-y-0.5">
            <h2
              id={titleId}
              className="text-foreground text-sm font-semibold tracking-tight sm:text-base"
            >
              {title}
            </h2>
            <p
              id={descId}
              className="text-muted-foreground text-xs leading-relaxed sm:text-[13px]"
            >
              {message}
            </p>
          </div>
        </div>

        {action}
      </div>
    </div>
  );
}
