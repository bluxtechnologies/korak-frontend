"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  ScrollReveal,
  TiltCard3D,
} from "@/components/landing/MotionEffects";
import { SERVICE_ICONS } from "@/components/landing/service-icons";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { GUEST_CONTENT } from "@/config/guest-content";
import { cn } from "@/lib/utils";

export function ServicesBentoSection({ className }: { className?: string }) {
  const { sectionTitle, sectionDescription, items } = GUEST_CONTENT.services;

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className={cn(
        "relative scroll-mt-20 border-b border-border/70 bg-muted/25 py-16 sm:py-20 lg:py-24",
        className
      )}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        <ScrollReveal className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-[11px] font-semibold tracking-wider text-primary-text uppercase dark:text-primary">
            Services Portfolio
          </p>
          <h2
            id="services-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-foreground text-balance sm:text-4xl"
          >
            {sectionTitle}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {sectionDescription}
          </p>
        </ScrollReveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {items.map((item, idx) => {
            const Icon = SERVICE_ICONS[item.iconName];
            return (
              <ScrollReveal key={item.id} delay={idx * 0.06}>
                <TiltCard3D className="group flex h-full flex-col justify-between rounded-[20px] border border-border/80 bg-card/90 p-7 shadow-xs backdrop-blur-md transition-[border-color,box-shadow] duration-200 hover:border-primary/45 hover:shadow-[0_12px_36px_rgba(0,0,0,0.06)] sm:p-8">
                  <article className="flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex size-12 items-center justify-center rounded-[14px] bg-butter text-charcoal shadow-2xs transition-transform duration-200 group-hover:scale-105 dark:bg-primary/15 dark:text-primary">
                          <Icon
                            className="size-6"
                            strokeWidth={NAV_ICON_STROKE_WIDTH}
                            aria-hidden="true"
                          />
                        </div>
                        <span className="rounded-full border border-border/80 bg-muted/50 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                          Instant
                        </span>
                      </div>
                      <h3 className="mt-5 text-[22px] font-bold tracking-tight text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {item.description}
                      </p>
                    </div>

                    <Link
                      href={item.href}
                      className="mt-7 inline-flex w-fit items-center gap-1.5 rounded-full border border-border/80 bg-background/80 px-4 py-2 text-xs font-semibold text-foreground transition-all hover:border-primary/50 hover:bg-primary/10 hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:text-primary"
                    >
                      <span>{item.ctaLabel}</span>
                      <ArrowRight
                        className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        strokeWidth={NAV_ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                      <span className="sr-only">: {item.title}</span>
                    </Link>
                  </article>
                </TiltCard3D>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
