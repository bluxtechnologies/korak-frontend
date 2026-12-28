"use client";

import * as React from "react";
import Image from "next/image";
import { ScrollReveal } from "@/components/landing/MotionEffects";
import { GUEST_CONTENT } from "@/config/guest-content";
import { cn } from "@/lib/utils";

export function HowItWorksSection({ className }: { className?: string }) {
  const howItWorks = GUEST_CONTENT.howItWorks;

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className={cn(
        "border-border bg-background relative scroll-mt-20 border-b py-16 sm:py-20 lg:py-24",
        className
      )}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Heading + unDraw Visual Anchor */}
          <ScrollReveal className="space-y-6 lg:col-span-5">
            <div className="space-y-3">
              <p className="text-primary-text dark:text-primary text-xs font-semibold tracking-wider uppercase">
                Simplicity Through Technology
              </p>
              <h2
                id="how-it-works-heading"
                className="text-foreground text-3xl font-bold tracking-tight sm:text-4xl"
              >
                {howItWorks.sectionTitle}
              </h2>
              <p className="text-muted-foreground text-base leading-relaxed sm:text-lg">
                {howItWorks.sectionDescription}
              </p>
            </div>

            <div className="border-border bg-muted/50 flex items-center justify-center rounded-2xl border p-6 sm:p-8 dark:bg-[#F5F4F0]">
              <Image
                src="/illustrations/how-it-works.svg"
                alt="Illustration showing how to create an account, fund your wallet, and order services"
                width={260}
                height={300}
                unoptimized
                className="h-44 w-auto max-w-full object-contain sm:h-56"
              />
            </div>
          </ScrollReveal>

          {/* Right Column: Clean Editorial Numbered Timeline (breaks visual repetition) */}
          <div className="lg:col-span-7">
            <ol className="relative space-y-6 sm:space-y-8">
              {/* Vertical connector rail */}
              <div
                aria-hidden="true"
                className="bg-border pointer-events-none absolute top-6 bottom-6 left-5.5 w-px sm:left-6"
              />

              {howItWorks.steps.map((step, idx) => (
                <ScrollReveal key={step.step} delay={idx * 0.08}>
                  <li className="relative flex items-start gap-4 sm:gap-6">
                    <div className="bg-primary text-primary-foreground ring-background relative z-10 flex size-11 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold tabular-nums ring-4 sm:size-12 sm:text-base">
                      0{step.step}
                    </div>

                    <div className="border-border bg-card flex-1 rounded-2xl border p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-colors duration-200 hover:border-primary/50 sm:p-6">
                      <p className="text-muted-foreground font-mono text-[11px] font-medium uppercase tracking-wider">
                        Step {step.step} of {howItWorks.steps.length}
                      </p>
                      <h3 className="text-foreground mt-1.5 text-lg font-bold tracking-tight sm:text-xl">
                        {step.title}
                      </h3>
                      <p className="text-muted-foreground mt-2 text-sm leading-relaxed sm:text-base">
                        {step.description}
                      </p>
                    </div>
                  </li>
                </ScrollReveal>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
