"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Loader2, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { PulseRippleBadge } from "@/components/landing/MotionEffects";
import { Button } from "@/components/ui/button";
import { showToast } from "@/components/ui/sonner";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { logout, resolveRealName, type AuthUser } from "./api";

export interface AlreadyAuthenticatedCardProps {
  user: AuthUser;
  initialIntended?: string | null;
  onSignedOut?: () => void;
}

function getInitials(name?: string, email?: string): string {
  if (name && name.trim()) {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  }
  if (email) {
    return email.slice(0, 2).toUpperCase();
  }
  return "";
}

/**
 * AlreadyAuthenticatedCard.
 * Displayed on guest-only auth routes (/login, /register, /forgot-password) when
 * a verified active session is detected, preventing redundant sign-ins and
 * cookie redirect loops while allowing clean account switching.
 */
export function AlreadyAuthenticatedCard({
  user,
  onSignedOut,
}: AlreadyAuthenticatedCardProps) {
  const prefersReduced = useReducedMotion();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = React.useState(false);

  const displayName =
    resolveRealName(user) || user.name || user.username || "Korak Customer";
  const displayEmail = user.email || (user.username ? `@${user.username}` : "");
  const initials = getInitials(displayName, user.email);

  const handleSwitchAccount = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      await logout();
      showToast.success(
        "Signed Out",
        "You can now sign in with a different account."
      );
    } catch {
      showToast.info(
        "Session Cleared",
        "You can now sign in with a different account."
      );
    } finally {
      setIsSigningOut(false);
      onSignedOut?.();
      router.refresh();
    }
  };

  return (
    <div
      className="space-y-6 text-center"
      role="region"
      aria-label="Already authenticated notification"
      data-testid="already-authenticated-card"
    >
      <div className="flex justify-center">
        <PulseRippleBadge>Active Session</PulseRippleBadge>
      </div>

      {/* Focal Medallion with Subtle Golden Ripple */}
      <div className="relative mx-auto flex size-20 items-center justify-center">
        <div
          aria-hidden="true"
          className="bg-primary/20 pointer-events-none absolute inset-1 rounded-full blur-lg"
        />
        <motion.span
          aria-hidden="true"
          animate={
            prefersReduced
              ? undefined
              : { scale: [0.85, 1.35], opacity: [0.4, 0] }
          }
          transition={{
            duration: 3.4,
            repeat: Infinity,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="border-primary/40 pointer-events-none absolute inset-1.5 rounded-full border"
        />
        <div className="bg-charcoal text-primary ring-primary/20 relative z-10 flex size-14 items-center justify-center rounded-2xl border border-white/10 shadow-[0_8px_24px_rgba(245,196,0,0.18)] ring-4">
          <ShieldCheck
            className="size-6"
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Heading */}
      <div className="space-y-1.5">
        <h1 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-[28px]">
          You are already authenticated
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed text-pretty">
          Your session is currently active. Continue to your dashboard or sign
          out to switch to another account.
        </p>
      </div>

      {/* Active Account Identity Summary */}
      <div className="border-border bg-muted/40 flex items-center gap-3 rounded-[10px] border p-3.5 text-left">
        <div
          aria-hidden="true"
          className="bg-primary text-primary-foreground flex size-10 shrink-0 items-center justify-center rounded-[10px] text-xs font-bold select-none"
        >
          {initials || (
            <UserRound
              className="size-5"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
            />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-foreground truncate text-sm font-semibold">
            {displayName}
          </p>
          {displayEmail && (
            <p className="text-muted-foreground truncate text-xs">
              {displayEmail}
            </p>
          )}
        </div>
        <span className="border-border bg-background text-foreground shrink-0 rounded-[10px] border px-2 py-0.5 text-[11px] font-medium">
          Signed in
        </span>
      </div>

      {/* Actions */}
      <div className="space-y-2.5 pt-1">
        <Button
          asChild
          className="bg-primary text-primary-foreground hover:bg-primary/90 h-11 w-full rounded-[10px] text-sm font-semibold"
        >
          <Link href={ROUTES.OVERVIEW}>
            <span>Go to Dashboard</span>
            <ArrowRight
              className="ml-1.5 size-4"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          </Link>
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={isSigningOut}
          onClick={handleSwitchAccount}
          className="border-border hover:bg-muted/60 h-11 w-full rounded-[10px] text-sm font-medium"
        >
          {isSigningOut ? (
            <>
              <Loader2
                className="mr-1.5 size-4 animate-spin"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span>Signing out...</span>
            </>
          ) : (
            <>
              <LogOut
                className="mr-1.5 size-4"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span>Sign out to switch account</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
