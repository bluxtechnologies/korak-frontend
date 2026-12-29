"use client";

import * as React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { HeroActions } from "@/components/landing/HeroActions";
import {
  AnimatedMeshBackdrop,
  PulseRippleBadge,
} from "@/components/landing/MotionEffects";
import { SERVICE_ICONS } from "@/components/landing/service-icons";
import { NAV_ICON_STROKE_WIDTH } from "@/config/navigation";
import { GUEST_CONTENT } from "@/config/guest-content";
import { cn } from "@/lib/utils";

export interface HeroSectionProps {
  className?: string;
  headline?: string;
  support?: string;
  primaryCtaText?: string;
  primaryCtaHref?: string;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
}

export function HeroSection({
  className,
  headline = GUEST_CONTENT.hero.h1,
  support = GUEST_CONTENT.hero.support,
  primaryCtaText = "Get Started",
  primaryCtaHref = "/register",
  secondaryCtaText = "Explore Our Services",
  secondaryCtaHref = "#services",
}: HeroSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      aria-labelledby="hero-heading"
      className={cn(
        "relative overflow-hidden border-b border-border/70 bg-background text-foreground py-14 sm:py-20 lg:py-24",
        className
      )}
    >
      {/* Continuous Animated Gradient Mesh & Ambient Gold Glows */}
      <AnimatedMeshBackdrop intensity="bold" />

      <div className="relative mx-auto max-w-[1200px] px-5 sm:px-7 lg:px-10">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Editorial Headline + CTAs */}
          <div className="lg:col-span-7">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <PulseRippleBadge>KORAK by Korak Digitals</PulseRippleBadge>
            </motion.div>

            <motion.h1
              id="hero-heading"
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-2xl text-4xl font-extrabold leading-[1.05] tracking-tight text-foreground text-balance sm:text-5xl lg:text-[62px]"
            >
              {headline.split("\n").map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </motion.h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg"
            >
              {support}
            </motion.p>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8"
            >
              <HeroActions
                primaryText={primaryCtaText}
                primaryHref={primaryCtaHref}
                secondaryText={secondaryCtaText}
                secondaryHref={secondaryCtaHref}
              />
            </motion.div>
          </div>

          {/* Right Column: KORAK unDraw Digital Wallet Illustration */}
          <div className="lg:col-span-5">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="relative mx-auto w-full max-w-[460px]"
            >
              {/* Soft golden halo behind illustration */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-3xl bg-primary/12 blur-2xl dark:bg-primary/10"
              />

              <div className="relative flex items-center justify-center rounded-2xl p-2 sm:p-4 dark:border dark:border-white/10 dark:bg-[#F5F4F0] dark:p-6">
                <Image
                  src="/illustrations/hero-digital-wallet.svg"
                  alt="Digital wallet and online payments illustration"
                  width={460}
                  height={300}
                  priority
                  unoptimized
                  className="h-auto w-full max-w-[360px] object-contain sm:max-w-[440px]"
                />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom 4-Service Glass Strip */}
        <ul
          aria-label="Korak services"
          className="mt-14 grid gap-3.5 border-t border-border/70 pt-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          {GUEST_CONTENT.services.items.map((item) => {
            const Icon = SERVICE_ICONS[item.iconName];
            return (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-[14px] border border-border/70 bg-card/70 px-4 py-3 text-sm font-medium text-foreground backdrop-blur-md transition-all hover:border-primary/40 hover:shadow-xs"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-butter text-charcoal dark:bg-primary/15 dark:text-primary">
                  <Icon className="size-4" strokeWidth={NAV_ICON_STROKE_WIDTH} aria-hidden="true" />
                </span>
                <span>{item.title}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
