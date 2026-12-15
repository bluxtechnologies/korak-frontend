"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { WifiLow, X } from "lucide-react";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import {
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
  if (conn.effectiveType === "slow-2g" || conn.effectiveType === "2g") {
    return true;
  }
  if (typeof conn.rtt === "number" && conn.rtt > 1500) {
    return true;
  }
  if (typeof conn.downlink === "number" && conn.downlink > 0 && conn.downlink < 0.5) {
    return true;
  }
  return false;
}

function getSafeReturnPath(rawPath?: string | null): string {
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
 * Global NetworkStatusMonitor.
 * Hybrid detection using Browser Network Information API, online/offline events,
 * and real apiClient latency/failure telemetry (zero background polling):
 * - Mild slowness (still connected): displays a compact, dismissible top amber bar
 *   so users are never abruptly kicked off a form mid-typing.
 * - Offline / connection dropped / API request timed out: navigates cleanly to the
 *   dedicated /connection-lost?reason=offline|slow&from=... page with Retry flow.
 */
export function NetworkStatusMonitor() {
  const router = useRouter();
  const pathname = usePathname();
  const [isSlow, setIsSlow] = React.useState(false);
  const [isDismissed, setIsDismissed] = React.useState(false);
  const isRedirectingRef = React.useRef(false);

  const isOnConnectionLostPage = pathname === ROUTES.CONNECTION_LOST;

  // Reset redirect lock whenever route changes
  React.useEffect(() => {
    isRedirectingRef.current = false;
  }, [pathname]);

  const navigateToConnectionLost = React.useCallback(
    (reason: "offline" | "slow", explicitFrom?: string) => {
      if (isOnConnectionLostPage || isRedirectingRef.current) {
        return;
      }

      isRedirectingRef.current = true;
      const currentFull =
        explicitFrom ||
        (typeof window !== "undefined"
          ? `${window.location.pathname}${window.location.search}`
          : pathname);
      const safeFrom = getSafeReturnPath(currentFull);
      const query = new URLSearchParams({
        reason,
        from: safeFrom,
      });

      router.push(`${ROUTES.CONNECTION_LOST}?${query.toString()}`);
    },
    [isOnConnectionLostPage, pathname, router]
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
        setIsDismissed(false);
      }
    };

    const handleOffline = () => {
      navigateToConnectionLost("offline");
    };

    const handleOnline = () => {
      if (!isConnectionReportedSlow(conn)) {
        setIsSlow(false);
        setIsDismissed(false);
      }
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    conn?.addEventListener?.("change", handleConnectionChange);

    // If the app boots already offline, route directly to /connection-lost
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      navigateToConnectionLost("offline");
    }

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      conn?.removeEventListener?.("change", handleConnectionChange);
    };
  }, [navigateToConnectionLost]);

  // 2. Real apiClient latency & connection failure telemetry
  React.useEffect(() => {
    const unsubSlow = onNetworkSlow(() => {
      setIsSlow(true);
    });

    const unsubRecovered = onNetworkRecovered(() => {
      const conn = getNetworkConnection();
      if (!isConnectionReportedSlow(conn)) {
        setIsSlow(false);
        setIsDismissed(false);
      }
    });

    const unsubLost = onConnectionLost((payload) => {
      navigateToConnectionLost(payload.reason, payload.fromPath);
    });

    return () => {
      unsubSlow();
      unsubRecovered();
      unsubLost();
    };
  }, [navigateToConnectionLost]);

  if (!isSlow || isDismissed || isOnConnectionLostPage) {
    return null;
  }

  const checkHref = `${ROUTES.CONNECTION_LOST}?${new URLSearchParams({
    reason: "slow",
    from: getSafeReturnPath(pathname),
  }).toString()}`;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="slow-internet-bar"
      className="sticky top-0 z-50 border-b border-amber-500/30 bg-amber-50 px-4 py-2 text-amber-950 dark:bg-amber-950/90 dark:text-amber-100"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 text-xs">
        <div className="flex min-w-0 items-center gap-2">
          <WifiLow
            className="size-4 shrink-0 text-amber-700 dark:text-amber-400"
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
          <p className="truncate font-medium">
            Slow internet detected — some actions may take longer than usual.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            href={checkHref}
            className="font-semibold underline underline-offset-2 hover:opacity-80 focus-visible:ring-ring rounded-xs focus-visible:ring-1 focus-visible:outline-none"
          >
            Check connection
          </Link>
          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            aria-label="Dismiss slow internet notice"
            className="hover:bg-amber-500/20 focus-visible:ring-ring flex size-6 items-center justify-center rounded-md transition-colors focus-visible:ring-1 focus-visible:outline-none cursor-pointer"
          >
            <X
              className="size-3.5"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  );
}
