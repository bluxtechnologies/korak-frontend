"use client";

import * as React from "react";
import { Mail } from "lucide-react";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { useOptionalAuthUser } from "@/components/layout/DashboardShell";
import type { AuthUser } from "@/features/auth/api";
import { cn } from "@/lib/utils";

export interface EmailVerificationBannerProps {
  /** Optional user override */
  user?: AuthUser | null;
  /** Optional email override */
  email?: string | null;
  /** Custom additional CSS classes */
  className?: string;
}

/**
 * EmailVerificationBanner.
 * Displays a calm, compact notice reminding the customer to verify their email address.
 * Automatically hides when the user's email is verified (email_verified_at is set).
 */
export function EmailVerificationBanner({
  user: propUser,
  email: propEmail,
  className,
}: EmailVerificationBannerProps) {
  const contextUser = useOptionalAuthUser();
  const effectiveUser = propUser !== undefined ? propUser : contextUser;

  const isVerified = effectiveUser
    ? Boolean(effectiveUser.email_verified_at)
    : propEmail
      ? false
      : true;
  const userEmail = propEmail || effectiveUser?.email || "";

  if (isVerified) {
    return null;
  }

  return (
    <div
      role="alert"
      data-testid="email-verification-banner"
      className={cn(
        "border-warning-border/80 bg-warning-surface/70 text-foreground flex items-start gap-3 rounded-xl border px-4 py-3",
        className
      )}
    >
      <Mail
        className="text-warning mt-0.5 size-4 shrink-0"
        strokeWidth={NAV_ICON_STROKE_WIDTH}
        aria-hidden="true"
      />

      <div className="min-w-0 space-y-0.5">
        <p className="text-foreground text-xs font-semibold sm:text-sm">
          Please verify your email address
        </p>
        <p className="text-muted-foreground text-xs leading-relaxed">
          {userEmail ? (
            <>
              Check your inbox at{" "}
              <span className="text-foreground font-medium">{userEmail}</span>{" "}
              to verify your account.
            </>
          ) : (
            "Check your inbox to verify your account."
          )}
        </p>
      </div>
    </div>
  );
}
