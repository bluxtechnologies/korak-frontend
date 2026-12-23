"use client";

import * as React from "react";
import { ScrollReveal, TiltCard3D } from "@/components/landing/MotionEffects";
import { GUEST_CONTENT } from "@/config/guest-content";
import { cn } from "@/lib/utils";

export function HowItWorksSection({ className }: { className?: string }) {
  const howItWorks = GUEST_CONTENT.howItWorks;

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className={cn(
        "relative scroll-mt-20 border-b border-border/70 bg-background py-16 sm:py-20 lg:py-24",
        className
      )}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        <ScrollReveal className="max-w-2xl space-y-3">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-[11px] font-semibold tracking-wider text-primary-text uppercase dark:text-primary">
            Simplicity Through Technology
          </p>
          <h2
            id="how-it-works-heading"
            className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            {howItWorks.sectionTitle}
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            {howItWorks.sectionDescription}
          </p>
        </ScrollReveal>

        <ol className="relative mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Glowing horizontal connector line on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute top-11 left-[16%] right-[16%] h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent"
          />

          {howItWorks.steps.map((step, idx) => (
            <ScrollReveal key={step.step} delay={idx * 0.08}>
              <TiltCard3D className="h-full rounded-[20px] border border-border/80 bg-card/85 p-6 shadow-xs backdrop-blur-md transition-[border-color,box-shadow] duration-200 hover:border-primary/45 hover:shadow-[0_12px_32px_rgba(0,0,0,0.06)] sm:p-7">
                <li className="flex flex-col">
                  <div className="flex items-center justify-between">
                    <div className="flex size-11 items-center justify-center rounded-[12px] bg-primary text-sm font-bold text-primary-foreground shadow-[0_0_20px_rgba(245,196,0,0.3)]">
                      0{step.step}
                    </div>
                    <span className="text-[11px] font-mono font-medium text-muted-foreground">
                      Step {step.step} of {howItWorks.steps.length}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {step.description}
                  </p>
                </li>
              </TiltCard3D>
            </ScrollReveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
