"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useClickRipple } from "@/components/landing/MotionEffects";
import { cn } from "@/lib/utils";

export interface HeroActionsProps {
  className?: string;
  primaryText?: string;
  primaryHref?: string;
  secondaryText?: string;
  secondaryHref?: string;
}

/**
 * HeroActions
 * Primary and secondary hero CTAs with tactile click ripples and ambient gold glow.
 */
export function HeroActions({
  className,
  primaryText = "Get Started",
  primaryHref = "/register",
  secondaryText = "Explore Services",
  secondaryHref = "#services",
}: HeroActionsProps) {
  const primaryRipple = useClickRipple();
  const secondaryRipple = useClickRipple();

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-center justify-start gap-3.5 sm:gap-4 w-full sm:w-auto",
        className
      )}
    >
      {/* Primary CTA */}
      <Button
        asChild
        size="lg"
        className="relative overflow-hidden h-12 w-full sm:w-auto px-7 text-sm sm:text-base font-semibold rounded-full shadow-[0_0_28px_rgba(245,196,0,0.34)] hover:shadow-[0_0_40px_rgba(245,196,0,0.52)] active:scale-[0.98] transition-all"
      >
        <Link href={primaryHref} onClick={primaryRipple.triggerRipple}>
          {primaryRipple.rippleElements}
          <span className="relative z-10">{primaryText}</span>
          <ArrowRight className="relative z-10 ml-1 size-4" aria-hidden="true" />
        </Link>
      </Button>

      {/* Secondary CTA */}
      <Button
        asChild
        variant="outline"
        size="lg"
        className="relative overflow-hidden h-12 w-full sm:w-auto px-7 text-sm sm:text-base font-semibold rounded-full border-border bg-card/85 text-foreground hover:bg-muted/80 backdrop-blur-md active:scale-[0.98] transition-all"
      >
        <Link href={secondaryHref} onClick={secondaryRipple.triggerRipple}>
          {secondaryRipple.rippleElements}
          <span className="relative z-10">{secondaryText}</span>
        </Link>
      </Button>
    </div>
  );
}
