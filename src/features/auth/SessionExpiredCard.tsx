"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Clock } from "lucide-react";
import { PulseRippleBadge } from "@/components/landing/MotionEffects";
import { Button } from "@/components/ui/button";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { getSafeRedirectPath } from "./LoginForm";

export interface SessionExpiredCardProps {
  initialIntended?: string | null;
}

export function SessionExpiredCard({
  initialIntended,
}: SessionExpiredCardProps) {
  const prefersReduced = useReducedMotion();
  const searchParams = useSearchParams();
  const rawIntended = initialIntended ?? searchParams?.get("intended") ?? null;
  const safeIntended = getSafeRedirectPath(rawIntended);
  const hasIntended = safeIntended !== ROUTES.OVERVIEW;

  const loginHref = hasIntended
    ? `${ROUTES.LOGIN}?intended=${encodeURIComponent(safeIntended)}`
    : ROUTES.LOGIN;

  return (
    <div
      className="space-y-6 text-center"
      role="region"
      aria-label="Session expired notification"
    >
      <div className="flex justify-center">
        <PulseRippleBadge>Session Timeout</PulseRippleBadge>
      </div>

      {/* Focal Charcoal & Gold Medallion with Subtle Expanding Ripple Rings */}
      <div className="relative mx-auto flex size-24 items-center justify-center">
        <div
          aria-hidden="true"
          className="bg-primary/25 pointer-events-none absolute inset-1 rounded-full blur-xl"
        />
        <motion.span
          aria-hidden="true"
          animate={
            prefersReduced
              ? undefined
              : { scale: [0.85, 1.38], opacity: [0.45, 0] }
          }
          transition={{
            duration: 3.2,
            repeat: Infinity,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="border-primary/45 pointer-events-none absolute inset-2 rounded-full border"
        />
        <motion.span
          aria-hidden="true"
          animate={
            prefersReduced
              ? undefined
              : { scale: [0.85, 1.38], opacity: [0.35, 0] }
          }
          transition={{
            duration: 3.2,
            delay: 1.6,
            repeat: Infinity,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="border-primary/35 pointer-events-none absolute inset-2 rounded-full border"
        />
        <div className="bg-charcoal text-primary ring-primary/20 relative z-10 flex size-16 items-center justify-center rounded-2xl border border-white/10 shadow-[0_10px_28px_rgba(245,196,0,0.2)] ring-4">
          <Clock
            className="size-7"
            strokeWidth={NAV_ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="space-y-2">
        <h1 className="text-foreground text-2xl font-extrabold tracking-tight sm:text-[28px]">
          Session expired
        </h1>
        <p className="text-muted-foreground mx-auto max-w-sm text-sm leading-relaxed text-pretty">
          Your session has timed out due to inactivity, or you were signed out.
          Please sign in again to continue your work.
        </p>
      </div>

      {hasIntended && (
        <p className="border-border bg-muted/60 text-muted-foreground rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed">
          We&apos;ll return you to your previous page (
          <code className="text-foreground font-mono font-semibold">
            {safeIntended}
          </code>
          ) after you sign in.
        </p>
      )}

      <div className="space-y-2.5 pt-1">
        <Button asChild size="lg" className="h-12 w-full rounded-xl text-sm">
          <Link href={loginHref}>
            <span>Sign in again</span>
            <ArrowRight
              className="size-4"
              strokeWidth={NAV_ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          </Link>
        </Button>

        <Button
          asChild
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-foreground h-10 w-full rounded-xl text-xs font-semibold"
        >
          <Link href="/">Return to home</Link>
        </Button>
      </div>
    </div>
  );
}
