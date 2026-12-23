"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  AnimatedMeshBackdrop,
  ScrollReveal,
  useClickRipple,
} from "@/components/landing/MotionEffects";
import { Button } from "@/components/ui/button";
import { GUEST_CONTENT } from "@/config/guest-content";
import { cn } from "@/lib/utils";

export function ClosingCtaSection({ className }: { className?: string }) {
  const closing = GUEST_CONTENT.closingCta;
  const primaryRipple = useClickRipple();
  const secondaryRipple = useClickRipple();

  return (
    <section
      aria-labelledby="cta-heading"
      className={cn("bg-background py-16 sm:py-20 lg:py-24", className)}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        <ScrollReveal>
          <div className="relative overflow-hidden rounded-[24px] border border-primary/25 bg-card/90 p-8 text-center shadow-[0_20px_60px_rgba(0,0,0,0.06)] backdrop-blur-xl sm:p-12 lg:p-16 dark:shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
            <AnimatedMeshBackdrop intensity="bold" />

            <div className="relative z-10 mx-auto max-w-2xl space-y-5">
              <h2
                id="cta-heading"
                className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
              >
                {closing.title}
              </h2>

              <p className="text-base leading-relaxed text-muted-foreground">
                {closing.description}
              </p>

              <div className="flex flex-col items-center justify-center gap-3 pt-3 sm:flex-row">
                <Button
                  size="lg"
                  asChild
                  className="relative overflow-hidden h-12 w-full rounded-full px-8 shadow-[0_0_28px_rgba(245,196,0,0.34)] hover:shadow-[0_0_40px_rgba(245,196,0,0.52)] active:scale-[0.98] transition-all sm:w-auto"
                >
                  <Link href="/register" onClick={primaryRipple.triggerRipple}>
                    {primaryRipple.rippleElements}
                    <span className="relative z-10">{closing.ctaPrimary}</span>
                    <ArrowRight className="relative z-10 ml-1 size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  asChild
                  className="relative overflow-hidden h-12 w-full rounded-full border-border bg-background/80 px-8 text-foreground hover:bg-muted/80 backdrop-blur-md active:scale-[0.98] transition-all sm:w-auto"
                >
                  <Link href="/login" onClick={secondaryRipple.triggerRipple}>
                    {secondaryRipple.rippleElements}
                    <span className="relative z-10">{closing.ctaSecondary}</span>
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
