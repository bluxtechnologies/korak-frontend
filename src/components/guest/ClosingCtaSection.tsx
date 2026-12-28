"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ScrollReveal } from "@/components/landing/MotionEffects";
import { Button } from "@/components/ui/button";
import { GUEST_CONTENT } from "@/config/guest-content";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { cn } from "@/lib/utils";

export function ClosingCtaSection({ className }: { className?: string }) {
  const closing = GUEST_CONTENT.closingCta;

  return (
    <section
      aria-labelledby="cta-heading"
      className={cn("bg-background py-16 sm:py-20 lg:py-24", className)}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        <ScrollReveal>
          <div className="bg-charcoal relative overflow-hidden rounded-2xl border border-white/10 p-8 text-center text-white shadow-[0_10px_30px_rgba(0,0,0,0.10)] sm:p-12 lg:p-16">
            {/* Subtle top golden hairline & restrained ambient accent */}
            <div
              aria-hidden="true"
              className="via-primary/60 pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent"
            />
            <div
              aria-hidden="true"
              className="bg-primary/12 pointer-events-none absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-full blur-3xl"
            />

            <div className="relative z-10 mx-auto max-w-2xl space-y-5">
              <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                Get Started with KORAK
              </p>

              <h2
                id="cta-heading"
                className="text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl"
              >
                {closing.title}
              </h2>

              <p className="text-base leading-relaxed text-white/75 sm:text-lg">
                {closing.description}
              </p>

              <div className="flex flex-col items-center justify-center gap-3 pt-3 sm:flex-row">
                <Button
                  size="lg"
                  asChild
                  className="bg-primary text-primary-foreground hover:bg-primary-hover h-12 w-full rounded-xl px-7 text-sm font-semibold sm:w-auto sm:text-base"
                >
                  <Link href="/register">
                    <span>{closing.ctaPrimary}</span>
                    <ArrowRight
                      className="size-4"
                      strokeWidth={NAV_ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </Link>
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  asChild
                  className="h-12 w-full rounded-xl border-white/20 bg-white/5 px-7 text-sm font-semibold text-white hover:bg-white/15 hover:text-white sm:w-auto sm:text-base"
                >
                  <Link href="/login">{closing.ctaSecondary}</Link>
                </Button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
