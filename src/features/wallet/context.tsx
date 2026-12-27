"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { customerApi } from "@/lib/api/customer";
import { formatCurrency } from "@/lib/formatters";
import type { Wallet } from "@/lib/api/types";

export interface WalletContextValue {
  wallet: Wallet | null;
  balance: number; // in minor units / kobo (e.g. 10000 = ₦100.00)
  balanceFormatted: string; // e.g. "₦100.00"
  currency: string;
  isLoading: boolean;
  hasError: boolean;
  refreshWallet: () => Promise<void>;
  setWallet: React.Dispatch<React.SetStateAction<Wallet | null>>;
}

const WalletContext = React.createContext<WalletContextValue | null>(null);

export const WALLET_UPDATED_EVENT = "wallet:updated";

/**
 * Dispatches a global event instructing the WalletProvider to refresh
 * the wallet balance from the backend (e.g. after funding or purchase).
 */
export function notifyWalletUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(WALLET_UPDATED_EVENT));
  }
}

export interface WalletProviderProps {
  children: React.ReactNode;
  initialWallet?: Wallet | null;
}

/**
 * WalletProvider (Doc 14 & Doc 25 §2).
 * Provides centralized, live wallet state to the Topbar and dashboard views.
 *
 * Synchronizes automatically:
 * 1. On mount (hydrates from server initialWallet or live API).
 * 2. On navigation (re-fetches when pathname changes).
 * 3. On focus (re-fetches when customer switches back to the tab, e.g. after bank transfer).
 * 4. On global event "wallet:updated" (when an order completes or funding is initiated).
 */
export function WalletProvider({
  children,
  initialWallet = null,
}: WalletProviderProps) {
  const [clientWallet, setClientWallet] = React.useState<{
    base: Wallet | null;
    value: Wallet | null;
  } | null>(null);
  const wallet =
    clientWallet && clientWallet.base === initialWallet
      ? clientWallet.value
      : initialWallet;
  const setWallet = React.useCallback(
    (updater: React.SetStateAction<Wallet | null>) => {
      setClientWallet((prev) => {
        const current =
          prev && prev.base === initialWallet ? prev.value : initialWallet;
        const next =
          typeof updater === "function"
            ? (updater as (p: Wallet | null) => Wallet | null)(current)
            : updater;
        return { base: initialWallet, value: next };
      });
    },
    [initialWallet]
  );
  const [isLoading, setIsLoading] = React.useState<boolean>(!initialWallet);
  const [hasError, setHasError] = React.useState<boolean>(false);
  const pathname = usePathname();
  const prevPathnameRef = React.useRef<string | null>(null);
  const lastFetchedAtRef = React.useRef<number>(0);
  const inFlightRefreshRef = React.useRef<Promise<void> | null>(null);

  const AUTO_REFRESH_COOLDOWN_MS = 20_000;

  const setWalletWithReset = React.useCallback(
    (updater: React.SetStateAction<Wallet | null>) => {
      setWallet((prev) => {
        const next =
          typeof updater === "function"
            ? (updater as (p: Wallet | null) => Wallet | null)(prev)
            : updater;
        if (next) {
          setHasError(false);
        }
        return next;
      });
    },
    [setWallet]
  );

  const refreshWallet = React.useCallback(async () => {
    if (inFlightRefreshRef.current) {
      return inFlightRefreshRef.current;
    }

    const request = (async () => {
      try {
        setIsLoading(true);
        const data = await customerApi.getWallet();
        if (data && typeof data.balance === "number") {
          setWallet(data);
          setHasError(false);
          lastFetchedAtRef.current = Date.now();
        } else {
          setHasError(true);
        }
      } catch {
        // Non-blocking: flag error state so consumers never fall back to a misleading ₦0.00
        setHasError(true);
      } finally {
        setIsLoading(false);
        inFlightRefreshRef.current = null;
      }
    })();

    inFlightRefreshRef.current = request;
    return request;
  }, [setWallet]);

  const refreshWalletIfStale = React.useCallback(() => {
    if (Date.now() - lastFetchedAtRef.current < AUTO_REFRESH_COOLDOWN_MS) {
      return;
    }
    void refreshWallet();
  }, [refreshWallet]);

  // Fetch on mount if no initial wallet; otherwise stamp cooldown window
  React.useEffect(() => {
    if (initialWallet) {
      lastFetchedAtRef.current = Date.now();
      return;
    }
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) {
        return refreshWallet();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [initialWallet, refreshWallet]);

  // Re-fetch on subsequent navigations only when cooldown has elapsed
  React.useEffect(() => {
    const shouldRefresh =
      prevPathnameRef.current !== null && prevPathnameRef.current !== pathname;
    prevPathnameRef.current = pathname;
    if (!shouldRefresh) return;
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) {
        refreshWalletIfStale();
      }
    });
    return () => {
      cancelled = true;
    };
  }, [pathname, refreshWalletIfStale]);

  // Listen to explicit wallet updates (immediate) and window focus (throttled)
  React.useEffect(() => {
    const handleExplicitUpdate = () => {
      void refreshWallet();
    };
    const handleFocus = () => {
      if (
        typeof document !== "undefined" &&
        document.visibilityState === "hidden"
      ) {
        return;
      }
      refreshWalletIfStale();
    };

    window.addEventListener(WALLET_UPDATED_EVENT, handleExplicitUpdate);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener(WALLET_UPDATED_EVENT, handleExplicitUpdate);
      window.removeEventListener("focus", handleFocus);
    };
  }, [refreshWallet, refreshWalletIfStale]);

  const balance = wallet?.balance ?? 0;
  const currency = wallet?.currency ?? "NGN";
  const balanceFormatted = React.useMemo(
    () => formatCurrency(balance, currency),
    [balance, currency]
  );

  const value = React.useMemo<WalletContextValue>(
    () => ({
      wallet,
      balance,
      balanceFormatted,
      currency,
      isLoading,
      hasError: hasError && !wallet,
      refreshWallet,
      setWallet: setWalletWithReset,
    }),
    [
      wallet,
      balance,
      balanceFormatted,
      currency,
      isLoading,
      hasError,
      refreshWallet,
      setWalletWithReset,
    ]
  );

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

/**
 * Accesses the live wallet context. Throws if rendered outside WalletProvider.
 */
export function useWallet(): WalletContextValue {
  const context = React.useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within a WalletProvider");
  }
  return context;
}

/**
 * Safe accessor for components that may be rendered outside WalletProvider.
 */
export function useOptionalWallet(): WalletContextValue | null {
  return React.useContext(WalletContext);
}
