"use client";

import * as React from "react";
import { IosInstallGuideModal } from "./IosInstallGuideModal";

const DISMISS_STORAGE_KEY = "korak_pwa_install_dismissed_until";
const SNOOZE_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export interface PwaInstallContextValue {
  /** True when the app is already running in standalone/installed mode */
  isInstalled: boolean;
  /** True on iOS / iPadOS devices where Safari manual Add to Home Screen is used */
  isIOS: boolean;
  /** True when the native Chromium beforeinstallprompt event is ready */
  canInstallPrompt: boolean;
  /** True whenever we can offer either native install or the iOS guide */
  canOfferInstall: boolean;
  /** True when the user snoozed the dashboard prompt banner within the 7-day window */
  isBannerDismissed: boolean;
  /** Whether the iOS step-by-step guide modal is currently open */
  isIosGuideOpen: boolean;
  /** Triggers native browser install prompt or opens the iOS guide modal */
  promptInstall: () => Promise<"accepted" | "dismissed" | "ios-guide" | "unavailable">;
  /** Dismisses the dashboard prompt banner for 7 days */
  dismissBanner: () => void;
  openIosGuide: () => void;
  closeIosGuide: () => void;
}

const PwaInstallContext = React.createContext<PwaInstallContextValue | null>(null);

function detectIsStandalone(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const standaloneMedia =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(display-mode: standalone)").matches;
    const iosStandalone = Boolean(
      (window.navigator as Navigator & { standalone?: boolean }).standalone
    );
    return standaloneMedia || iosStandalone;
  } catch {
    return false;
  }
}

function detectIsIOS(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const ua = window.navigator.userAgent || "";
    const isClassicIOS =
      /iPad|iPhone|iPod/.test(ua) &&
      !("MSStream" in window);
    const isIPadOSDesktopMode =
      window.navigator.platform === "MacIntel" &&
      (window.navigator.maxTouchPoints ?? 0) > 1;
    return isClassicIOS || isIPadOSDesktopMode;
  } catch {
    return false;
  }
}

function readIsDismissed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = window.localStorage.getItem(DISMISS_STORAGE_KEY);
    if (!raw) return false;
    const until = Number(raw);
    if (Number.isNaN(until)) return false;
    return Date.now() < until;
  } catch {
    return false;
  }
}

export function PwaInstallProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [deferredPrompt, setDeferredPrompt] =
    React.useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = React.useState<boolean>(false);
  const [isIOS, setIsIOS] = React.useState<boolean>(false);
  const [isBannerDismissed, setIsBannerDismissed] = React.useState<boolean>(true);
  const [isIosGuideOpen, setIsIosGuideOpen] = React.useState<boolean>(false);

  // Initialize environment detection & register minimal service worker
  React.useEffect(() => {
    queueMicrotask(() => {
      setIsInstalled(detectIsStandalone());
      setIsIOS(detectIsIOS());
      setIsBannerDismissed(readIsDismissed());
    });

    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      (window.location.protocol === "https:" ||
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1")
    ) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {
          // Non-blocking: SW registration is progressive enhancement
        });
    }
  }, []);

  // Listen for native beforeinstallprompt & appinstalled events
  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setIsIosGuideOpen(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const dismissBanner = React.useCallback(() => {
    setIsBannerDismissed(true);
    try {
      const snoozeUntil = Date.now() + SNOOZE_DURATION_MS;
      window.localStorage.setItem(DISMISS_STORAGE_KEY, String(snoozeUntil));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, []);

  const openIosGuide = React.useCallback(() => {
    setIsIosGuideOpen(true);
  }, []);

  const closeIosGuide = React.useCallback(() => {
    setIsIosGuideOpen(false);
  }, []);

  const promptInstall = React.useCallback(async () => {
    if (isInstalled) {
      return "unavailable" as const;
    }

    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          setIsInstalled(true);
          setDeferredPrompt(null);
          return "accepted" as const;
        }
        setDeferredPrompt(null);
        return "dismissed" as const;
      } catch {
        setDeferredPrompt(null);
        return "unavailable" as const;
      }
    }

    if (isIOS) {
      setIsIosGuideOpen(true);
      return "ios-guide" as const;
    }

    return "unavailable" as const;
  }, [deferredPrompt, isIOS, isInstalled]);

  const canInstallPrompt = Boolean(deferredPrompt) && !isInstalled;
  const canOfferInstall = !isInstalled && (canInstallPrompt || isIOS);

  const value = React.useMemo<PwaInstallContextValue>(
    () => ({
      isInstalled,
      isIOS,
      canInstallPrompt,
      canOfferInstall,
      isBannerDismissed,
      isIosGuideOpen,
      promptInstall,
      dismissBanner,
      openIosGuide,
      closeIosGuide,
    }),
    [
      isInstalled,
      isIOS,
      canInstallPrompt,
      canOfferInstall,
      isBannerDismissed,
      isIosGuideOpen,
      promptInstall,
      dismissBanner,
      openIosGuide,
      closeIosGuide,
    ]
  );

  return (
    <PwaInstallContext.Provider value={value}>
      {children}
      <IosInstallGuideModal
        open={isIosGuideOpen}
        onOpenChange={setIsIosGuideOpen}
      />
    </PwaInstallContext.Provider>
  );
}

export function usePwaInstall(): PwaInstallContextValue {
  const ctx = React.useContext(PwaInstallContext);
  if (!ctx) {
    throw new Error("usePwaInstall must be used within a PwaInstallProvider");
  }
  return ctx;
}

export function useOptionalPwaInstall(): PwaInstallContextValue | null {
  return React.useContext(PwaInstallContext);
}
