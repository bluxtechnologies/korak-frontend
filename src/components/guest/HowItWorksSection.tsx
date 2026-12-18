import * as React from "react";
import { GUEST_CONTENT } from "@/config/guest-content";
import { cn } from "@/lib/utils";

export function HowItWorksSection({ className }: { className?: string }) {
  const howItWorks = GUEST_CONTENT.howItWorks;

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className={cn(
        "scroll-mt-20 border-b border-border bg-muted-surface py-14 sm:py-18 lg:py-24",
        className
      )}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold tracking-wider text-primary-text uppercase">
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
        </div>

        <ol className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {howItWorks.steps.map((step) => (
            <li
              key={step.step}
              className="flex flex-col rounded-[16px] border border-border bg-card p-6 shadow-xs sm:p-7"
            >
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
                0{step.step}
              </div>
              <h3 className="mt-5 text-lg font-bold text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
