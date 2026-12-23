"use client";

import * as React from "react";
import { ShieldCheck, KeyRound, EyeOff, type LucideIcon } from "lucide-react";
import { ScrollReveal, TiltCard3D } from "@/components/landing/MotionEffects";
import { SecurityShieldIllustration } from "@/components/shared/KorakIllustrations";
import { GUEST_CONTENT } from "@/config/guest-content";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { cn } from "@/lib/utils";

const SECURITY_ICON_MAP: Record<string, LucideIcon> = {
  ShieldCheck,
  KeyRound,
  EyeOff,
};

export function SecurityTrustSection({ className }: { className?: string }) {
  const security = GUEST_CONTENT.security;

  return (
    <section
      id="security"
      aria-labelledby="security-heading"
      className={cn(
        "relative scroll-mt-20 border-b border-border/70 bg-muted/25 py-16 sm:py-20 lg:py-24",
        className
      )}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        <ScrollReveal className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-[11px] font-semibold tracking-wider text-primary-text uppercase dark:text-primary">
              Account Protection
            </p>
            <h2
              id="security-heading"
              className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              {security.sectionTitle}
            </h2>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              {security.sectionDescription}
            </p>
          </div>
          <div className="hidden shrink-0 lg:block">
            <div className="rounded-[20px] border border-border/80 bg-card/80 p-4 shadow-xs backdrop-blur-md">
              <SecurityShieldIllustration className="w-24" />
            </div>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {security.items.map((item, idx) => {
            const Icon = SECURITY_ICON_MAP[item.iconName] ?? ShieldCheck;
            return (
              <ScrollReveal key={item.id} delay={idx * 0.08}>
                <TiltCard3D className="h-full rounded-[20px] border border-border/80 bg-card/90 p-6 shadow-xs backdrop-blur-md transition-[border-color,box-shadow] duration-200 hover:border-primary/45 sm:p-7">
                  <div className="space-y-3">
                    <div className="flex size-11 items-center justify-center rounded-[12px] bg-butter text-charcoal shadow-2xs dark:bg-primary/15 dark:text-primary">
                      <Icon
                        className="size-5"
                        strokeWidth={NAV_ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="text-lg font-bold text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {item.description}
                    </p>
                  </div>
                </TiltCard3D>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
