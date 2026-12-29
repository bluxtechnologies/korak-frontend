"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ScrollReveal } from "@/components/landing/MotionEffects";
import { SERVICE_ICONS } from "@/components/landing/service-icons";
import { RippleSpans, useRipple } from "@/components/ui/ripple";
import { GUEST_CONTENT, type ServiceItem } from "@/config/guest-content";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { cn } from "@/lib/utils";

const SERVICE_ILLUSTRATIONS: Record<string, { src: string; alt: string }> = {
  "airtime-data": {
    src: "/illustrations/service-airtime-data.svg",
    alt: "Mobile airtime and data purchase illustration",
  },
  "numbers-activation": {
    src: "/illustrations/service-virtual-numbers.svg",
    alt: "Virtual phone number SMS verification illustration",
  },
  "gift-card-trading": {
    src: "/illustrations/service-gift-cards.svg",
    alt: "Digital gift card trading illustration",
  },
  vpn: {
    src: "/illustrations/service-vpn.svg",
    alt: "VPN privacy and security subscription illustration",
  },
  "temp-mail": {
    src: "/illustrations/service-temp-mail.svg",
    alt: "Temporary disposable email inbox illustration",
  },
  "telegram-verification": {
    src: "/illustrations/service-telegram-verification.svg",
    alt: "Telegram account verification illustration",
  },
};

function ServiceFeatureCard({
  item,
  index,
}: {
  item: ServiceItem;
  index: number;
}) {
  const Icon = SERVICE_ICONS[item.iconName];
  const illustration = SERVICE_ILLUSTRATIONS[item.id];
  const { ripples, triggerRipple } = useRipple(420);

  return (
    <ScrollReveal delay={index * 0.05} className="h-full">
      <article className="group border-border bg-card hover:border-primary/60 flex h-full flex-col overflow-hidden rounded-2xl border shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(0,0,0,0.07)]">
        {/* unDraw Illustration Stage — visible on mobile and desktop with dark-mode-safe contrast */}
        {illustration && (
          <div className="border-border/70 bg-muted/55 relative flex h-40 items-center justify-center overflow-hidden border-b px-5 py-4 sm:h-44 dark:bg-[#F5F4F0]">
            <Image
              src={illustration.src}
              alt={illustration.alt}
              width={260}
              height={170}
              unoptimized
              className="h-28 w-auto max-w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.03] sm:h-32"
            />
          </div>
        )}

        {/* Service Details */}
        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="flex items-center gap-3">
              <div className="bg-butter text-charcoal dark:bg-primary/15 dark:text-primary flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105">
                <Icon
                  className="size-5"
                  strokeWidth={NAV_ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </div>
              <h3 className="text-foreground text-lg font-bold tracking-tight sm:text-xl">
                {item.title}
              </h3>
            </div>

            <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
              {item.description}
            </p>
          </div>

          <div className="mt-5 pt-1">
            <Link
              href={item.href}
              onPointerDown={(e) => triggerRipple(e)}
              className="border-border bg-muted/50 text-foreground hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:ring-ring relative inline-flex w-fit items-center gap-2 overflow-hidden rounded-lg border px-4 py-2 text-xs font-semibold transition-colors duration-200 focus-visible:ring-2 focus-visible:outline-none sm:text-sm"
            >
              <RippleSpans
                ripples={ripples}
                className="korak-nav-ripple bg-charcoal/15 pointer-events-none absolute z-0 rounded-full"
              />
              <span className="relative z-10">{item.ctaLabel}</span>
              <ArrowRight
                className="relative z-10 size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={NAV_ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span className="sr-only">: {item.title}</span>
            </Link>
          </div>
        </div>
      </article>
    </ScrollReveal>
  );
}

export function ServicesBentoSection({ className }: { className?: string }) {
  const { sectionTitle, sectionDescription, items } = GUEST_CONTENT.services;

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className={cn(
        "border-border bg-muted/35 relative scroll-mt-20 border-b py-16 sm:py-20 lg:py-24",
        className
      )}
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        {/* Centered Section Header */}
        <ScrollReveal className="mx-auto max-w-2xl text-center">
          <p className="text-primary-text dark:text-primary text-xs font-semibold tracking-wider uppercase">
            Services Portfolio
          </p>
          <h2
            id="services-heading"
            className="text-foreground mt-2 text-3xl font-bold tracking-tight text-balance sm:text-4xl"
          >
            {sectionTitle}
          </h2>
          <p className="text-muted-foreground mt-3 text-base leading-relaxed sm:text-lg">
            {sectionDescription}
          </p>
        </ScrollReveal>

        {/* 3x2 Symmetrical Grid: 3 in top row, 3 directly underneath on desktop */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
          {items.map((item, idx) => (
            <ServiceFeatureCard key={item.id} item={item} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
