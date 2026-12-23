"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { showToast } from "@/components/ui/sonner";
import { BrandPageLoader } from "@/components/shared/BrandPageLoader";
import { ErrorStateIllustration } from "@/components/shared/KorakIllustrations";
import { ROUTES } from "@/config/navigation";
import { AppShell, type AppShellProps } from "./AppShell";
import type { AuthUser } from "@/features/auth/api";
import { getMe, logout } from "@/features/auth/api";
import { ApiClientError } from "@/lib/api/client";
import { onSessionExpired } from "@/lib/api/events";
import { getSafeErrorMessage } from "@/lib/api/errors";
import { NotificationBellDropdown } from "@/features/notifications";
import { WalletProvider, useWallet } from "@/features/wallet/context";
import { PwaInstallBanner } from "@/components/shared/pwa";
import type { Wallet } from "@/lib/api/types";

export { useWallet } from "@/features/wallet/context";

// ---------------------------------------------------------------------------
// Short-lived verified session cache (prevents transient HTTP 429 during
// route transitions from blocking an already-authenticated user)
// ---------------------------------------------------------------------------
const SESSION_CACHE_KEY = "korak:verified_session_user";
const SESSION_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

let cachedSessionEntry: { user: AuthUser; timestamp: number } | null = null;
let inFlightGetMe: Promise<AuthUser> | null = null;

function readCachedVerifiedUser(): AuthUser | null {
  const now = Date.now();
  if (
    cachedSessionEntry &&
    now - cachedSessionEntry.timestamp < SESSION_CACHE_TTL_MS
  ) {
    return cachedSessionEntry.user;
  }

  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { user?: AuthUser; timestamp?: number };
    if (
      parsed?.user?.id &&
      typeof parsed.timestamp === "number" &&
      now - parsed.timestamp < SESSION_CACHE_TTL_MS
    ) {
      cachedSessionEntry = { user: parsed.user, timestamp: parsed.timestamp };
      return parsed.user;
    }
    window.sessionStorage.removeItem(SESSION_CACHE_KEY);
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function writeCachedVerifiedUser(user: AuthUser): void {
  const entry = { user, timestamp: Date.now() };
  cachedSessionEntry = entry;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage write errors
  }
}

export function clearCachedVerifiedUser(): void {
  cachedSessionEntry = null;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(SESSION_CACHE_KEY);
  } catch {
    // Ignore storage remove errors
  }
}

function fetchCoalescedMe(): Promise<AuthUser> {
  if (!inFlightGetMe) {
    inFlightGetMe = getMe().finally(() => {
      inFlightGetMe = null;
    });
  }
  return inFlightGetMe;
}

// ---------------------------------------------------------------------------
// AuthUser Context
// ---------------------------------------------------------------------------
export const AuthUserContext = React.createContext<AuthUser | null>(null);

export function AuthUserProvider({
  user,
  children,
}: {
  user: AuthUser | null;
  children: React.ReactNode;
}) {
  return <AuthUserContext.Provider value={user}>{children}</AuthUserContext.Provider>;
}

/**
 * Hook to access the currently authenticated user in dashboard components.
 */
export function useAuthUser(): AuthUser {
  const user = React.useContext(AuthUserContext);
  if (!user) {
    throw new Error("useAuthUser must be used within a DashboardShell");
  }
  return user;
}

/**
 * Hook to access the currently authenticated user in dashboard components if available.
 */
export function useOptionalAuthUser(): AuthUser | null {
  return React.useContext(AuthUserContext);
}

export interface DashboardShellProps
  extends Omit<AppShellProps, "onLogout" | "isLoggingOut" | "user"> {
  user: AuthUser | null;
  initialWallet?: Wallet | null;
}

/**
 * Dashboard Shell (F11.2 & F11.3).
 * Wraps AppShell with authenticated customer context, live wallet context, and wired logout flow.
 * When SSR session verification was deferred due to an upstream network/rate-limit/WAF block
 * (`user === null`), reuses a recently verified session while silently revalidating, or gates
 * `{children}` until client-side `GET /api/v1/auth/me` verifies the session.
 */
export function DashboardShell({
  children,
  user: initialUser,
  initialWallet,
  ...props
}: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [clientUser, setClientUser] = React.useState<AuthUser | null>(() =>
    initialUser ? null : readCachedVerifiedUser()
  );
  const [verifyError, setVerifyError] = React.useState<string | null>(null);
  const [isVerifying, setIsVerifying] = React.useState<boolean>(
    () => !initialUser && !readCachedVerifiedUser()
  );

  const activeUser = initialUser ?? clientUser;
  const activeUserRef = React.useRef<AuthUser | null>(activeUser);
  const pathnameRef = React.useRef(pathname);

  React.useEffect(() => {
    activeUserRef.current = activeUser;
  }, [activeUser]);

  React.useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  // Persist SSR-verified user into the short-lived session cache
  React.useEffect(() => {
    if (initialUser?.id) {
      writeCachedVerifiedUser(initialUser);
    }
  }, [initialUser]);

  // Immediately clear cached user if any request reports 401 session expired
  React.useEffect(() => {
    return onSessionExpired(() => {
      clearCachedVerifiedUser();
      setClientUser(null);
    });
  }, []);

  const verifyClientSession = React.useCallback(
    async (silent = false) => {
      if (!silent) {
        setVerifyError(null);
        setIsVerifying(true);
      }

      const maxAttempts = silent ? 1 : 3;

      for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        try {
          const verified = await fetchCoalescedMe();
          if (!verified || !verified.id) {
            throw new ApiClientError(
              "Unable to verify your session.",
              502,
              "invalid_api_response"
            );
          }
          writeCachedVerifiedUser(verified);
          setClientUser(verified);
          setVerifyError(null);
          setIsVerifying(false);
          return;
        } catch (err: unknown) {
          if (err instanceof ApiClientError) {
            if (err.status === 401) {
              clearCachedVerifiedUser();
              setClientUser(null);
              const intended = encodeURIComponent(
                pathnameRef.current || ROUTES.OVERVIEW
              );
              router.replace(`${ROUTES.SESSION_EXPIRED}?intended=${intended}`);
              return;
            }
            if (err.status === 423) {
              clearCachedVerifiedUser();
              setClientUser(null);
              router.replace(ROUTES.LOGIN);
              return;
            }
            if (err.status === 429) {
              // If user is already verified in cache, never crash the workspace on a rate-limit blip
              if (silent && activeUserRef.current) {
                return;
              }
              if (attempt < maxAttempts - 1) {
                const baseWait = err.retryAfter ?? (attempt === 0 ? 2 : 4);
                const waitSec = Math.min(Math.max(baseWait, 1.5), 8);
                await new Promise((resolve) =>
                  setTimeout(resolve, waitSec * 1000)
                );
                continue;
              }
            }
          }

          if (silent && activeUserRef.current) {
            return;
          }

          setVerifyError(
            getSafeErrorMessage(
              err,
              "Unable to verify your session right now. Please check your connection and try again."
            )
          );
          setIsVerifying(false);
          return;
        }
      }
    },
    [router]
  );

  const hasVerifiedOnMountRef = React.useRef(false);
  React.useEffect(() => {
    if (initialUser) return;
    if (hasVerifiedOnMountRef.current) return;
    hasVerifiedOnMountRef.current = true;

    const hasCached = Boolean(activeUserRef.current);
    queueMicrotask(() => {
      void verifyClientSession(hasCached);
    });
  }, [initialUser, verifyClientSession]);

  if (!activeUser) {
    if (verifyError && !isVerifying) {
      return (
        <div
          className="bg-muted-surface relative flex min-h-screen flex-col items-center justify-center overflow-hidden p-6 text-center"
          data-testid="session-verify-error"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="animate-auth-orb-pulse absolute -top-28 right-1/4 size-80 rounded-full bg-primary/15 blur-3xl dark:bg-primary/10" />
            <div className="animate-auth-orb-drift absolute -bottom-28 left-1/4 size-80 rounded-full bg-butter/70 blur-3xl dark:bg-primary/10" />
          </div>

          <div className="hero-animate-headline relative z-10 w-full max-w-md rounded-[20px] border border-border bg-card p-6 shadow-lg sm:p-8">
            <div className="relative mx-auto mb-5 flex w-fit items-center justify-center">
              <div
                aria-hidden="true"
                className="korak-glow-breathe absolute inset-2 rounded-full bg-primary/20 blur-xl"
              />
              <ErrorStateIllustration className="korak-float relative w-32" />
            </div>

            <h1 className="text-foreground text-xl font-bold tracking-tight sm:text-2xl">
              Unable to load your workspace
            </h1>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
              {verifyError}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button
                type="button"
                onClick={() => void verifyClientSession(false)}
                className="inline-flex items-center gap-2"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                <span>Try Again</span>
              </Button>
              <Button asChild variant="outline">
                <Link href={ROUTES.LOGIN}>Back to Sign In</Link>
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <BrandPageLoader
        size="fullscreen"
        message="Verifying your workspace…"
      />
    );
  }

  return (
    <AuthUserContext.Provider value={activeUser}>
      <WalletProvider initialWallet={initialWallet}>
        <DashboardShellInner user={activeUser} {...props}>
          {children}
        </DashboardShellInner>
      </WalletProvider>
    </AuthUserContext.Provider>
  );
}

interface ResolvedDashboardShellProps
  extends Omit<AppShellProps, "onLogout" | "isLoggingOut" | "user"> {
  user: AuthUser;
  initialWallet?: Wallet | null;
}

function DashboardShellInner({
  children,
  user,
  ...props
}: ResolvedDashboardShellProps) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const { balanceFormatted } = useWallet();

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    clearCachedVerifiedUser();
    try {
      await logout();
      showToast.success(
        "Signed Out",
        "You have been successfully signed out of your account."
      );
    } catch {
      // Per Doc 04 §4: even if API fails, ensure client logout completes
      showToast.error(
        "Session Ended",
        "Your session has ended. Please sign in again to continue."
      );
    } finally {
      router.push(ROUTES.LOGIN);
    }
  };

  return (
    <AppShell
      user={user}
      onLogout={handleLogout}
      isLoggingOut={isLoggingOut}
      walletBalance={props.walletBalance ?? balanceFormatted}
      notificationsSlot={props.notificationsSlot ?? <NotificationBellDropdown />}
      {...props}
    >
      <div className="mx-auto w-full max-w-[960px] px-4 pt-3 empty:hidden sm:px-6 lg:px-8">
        <PwaInstallBanner />
      </div>
      {children}
    </AppShell>
  );
}
