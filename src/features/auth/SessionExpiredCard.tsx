"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ROUTES } from "@/config/navigation";
import { SessionExpiredIllustration } from "@/components/shared/KorakIllustrations";
import { Button } from "@/components/ui/button";
import { getSafeRedirectPath } from "./LoginForm";

export interface SessionExpiredCardProps {
  initialIntended?: string | null;
}

export function SessionExpiredCard({ initialIntended }: SessionExpiredCardProps) {
  const searchParams = useSearchParams();
  const rawIntended = initialIntended ?? searchParams?.get("intended") ?? null;
  const safeIntended = getSafeRedirectPath(rawIntended);
  const hasIntended = safeIntended !== ROUTES.OVERVIEW;

  const loginHref = hasIntended
    ? `${ROUTES.LOGIN}?intended=${encodeURIComponent(safeIntended)}`
    : ROUTES.LOGIN;

  return (
    <div className="space-y-6 text-center" role="region" aria-label="Session expired notification">
      {/* Custom SVG illustration */}
      <div className="relative mx-auto flex w-fit items-center justify-center">
        <div
          aria-hidden="true"
          className="korak-glow-breathe absolute inset-2 rounded-full bg-primary/20 blur-xl"
        />
        <SessionExpiredIllustration className="korak-float relative w-32" />
      </div>

      <div className="space-y-2">
        <h1 className="text-foreground text-xl font-semibold tracking-tight">
          Session expired
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Your session has timed out due to inactivity, or you were signed out.
          Please sign in again to continue your work.
        </p>
      </div>

      {hasIntended && (
        <p className="text-muted-foreground bg-muted/50 rounded-md border border-border/50 px-3 py-2 text-xs">
          We&apos;ll return you to your previous page (
          <code className="text-foreground font-mono">{safeIntended}</code>
          ) after you sign in.
        </p>
      )}

      <div className="space-y-3 pt-2">
        <Button asChild className="w-full">
          <Link href={loginHref}>Sign in again</Link>
        </Button>

        <Link
          href="/"
          className="text-muted-foreground hover:text-foreground focus-visible:ring-ring block text-center text-xs transition-colors focus-visible:ring-1 focus-visible:outline-none"
        >
          Return to home
        </Link>
      </div>
    </div>
  );
}
