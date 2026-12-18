"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Headphones,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { NAV_ICON_STROKE_WIDTH, ROUTES } from "@/config/navigation";
import { FINTECH_EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface InfoPromoSlide {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
  icon: LucideIcon;
  tone: "charcoal" | "butter";
}

const DEFAULT_SLIDES: InfoPromoSlide[] = [
  {
    id: "security",
    eyebrow: "Security Matters",
    title: "Your Security Matters",
    description:
      "Enable device verification in Settings for an extra layer of account protection.",
    ctaLabel: "Review Security",
    href: ROUTES.SETTINGS,
    icon: ShieldCheck,
    tone: "charcoal",
  },
  {
    id: "support",
    eyebrow: "Customer Support",
    title: "Need assistance?",
    description:
      "Questions about a transaction or wallet deposit? Our support team is ready to help.",
    ctaLabel: "Contact Support",
    href: ROUTES.SUPPORT,
    icon: Headphones,
    tone: "butter",
  },
  {
    id: "services",
    eyebrow: "All Digital Services",
    title: "Explore all KORAK services",
    description:
      "Access Airtime & Data, Virtual Numbers, Gift Card Trading, and VPN Subscriptions.",
    ctaLabel: "Explore Services",
    href: ROUTES.SERVICES,
    icon: Sparkles,
    tone: "charcoal",
  },
];

export interface InfoPromoSwiperProps {
  slides?: InfoPromoSlide[];
  className?: string;
}

/**
 * Section 5 — Information and Promotional Swiper.
 * Compact, touch-swipeable horizontal carousel placed after Recent Activity.
 */
export function InfoPromoSwiper({
  slides = DEFAULT_SLIDES,
  className,
}: InfoPromoSwiperProps) {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const touchStartX = React.useRef<number | null>(null);

  if (slides.length === 0) return null;

  const safeIndex = activeIndex % slides.length;
  const activeSlide = slides[safeIndex];
  const Icon = activeSlide.icon;
  const isCharcoal = activeSlide.tone === "charcoal";

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;

    if (delta > 40) {
      goPrev();
    } else if (delta < -40) {
      goNext();
    }
  };

  return (
    <section
      aria-label="Information and highlights"
      data-testid="info-promo-swiper"
      className={cn("space-y-3", className)}
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={cn(
          "relative overflow-hidden rounded-2xl border p-5 transition-colors duration-300 sm:p-6",
          isCharcoal
            ? "border-white/10 bg-charcoal text-white"
            : "border-primary/30 bg-butter/60 text-charcoal dark:border-primary/25 dark:bg-card dark:text-foreground"
        )}
      >
        <div className="flex items-center justify-between gap-4">
          {/* Previous control (sm+) */}
          {slides.length > 1 && (
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous highlight"
              className={cn(
                "hidden size-8 shrink-0 items-center justify-center rounded-lg border transition-colors sm:inline-flex",
                isCharcoal
                  ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
                  : "border-border bg-white/80 text-charcoal hover:bg-white dark:bg-muted dark:text-foreground"
              )}
            >
              <ChevronLeft className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
            </button>
          )}

          {/* Slide Content */}
          <div className="min-w-0 flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.22, ease: FINTECH_EASE }}
                className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3.5 sm:items-center">
                  <div
                    className={cn(
                      "flex size-11 shrink-0 items-center justify-center rounded-xl",
                      isCharcoal
                        ? "bg-primary text-primary-foreground"
                        : "bg-charcoal text-primary dark:bg-primary/15"
                    )}
                  >
                    <Icon className="size-5" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold tracking-tight sm:text-base">
                      {activeSlide.title}
                    </h3>
                    <p
                      className={cn(
                        "mt-0.5 text-xs leading-relaxed sm:text-sm",
                        isCharcoal
                          ? "text-[#B5B5B5]"
                          : "text-charcoal/80 dark:text-muted-foreground"
                      )}
                    >
                      {activeSlide.description}
                    </p>
                  </div>
                </div>

                <Link
                  href={activeSlide.href}
                  className={cn(
                    "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm",
                    isCharcoal
                      ? "bg-primary text-primary-foreground hover:bg-primary-hover"
                      : "bg-charcoal text-white hover:bg-charcoal/90 dark:bg-primary dark:text-primary-foreground"
                  )}
                >
                  <span>{activeSlide.ctaLabel}</span>
                  <ArrowRight className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Next control (sm+) */}
          {slides.length > 1 && (
            <button
              type="button"
              onClick={goNext}
              aria-label="Next highlight"
              className={cn(
                "hidden size-8 shrink-0 items-center justify-center rounded-lg border transition-colors sm:inline-flex",
                isCharcoal
                  ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
                  : "border-border bg-white/80 text-charcoal hover:bg-white dark:bg-muted dark:text-foreground"
              )}
            >
              <ChevronRight className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Pagination Dots */}
        {slides.length > 1 && (
          <div
            className="mt-4 flex items-center justify-center gap-1.5"
            role="tablist"
            aria-label="Highlight slides"
          >
            {slides.map((slide, index) => {
              const selected = index === safeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={slide.title}
                  onClick={() => setActiveIndex(index)}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-200",
                    selected
                      ? isCharcoal
                        ? "w-5 bg-primary"
                        : "w-5 bg-charcoal dark:bg-primary"
                      : isCharcoal
                        ? "w-1.5 bg-white/30 hover:bg-white/60"
                        : "w-1.5 bg-charcoal/25 hover:bg-charcoal/50 dark:bg-white/30"
                  )}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
